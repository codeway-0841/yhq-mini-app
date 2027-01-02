import { config } from '../config'
import type {
  DarslikAnswerFeedback,
  DarslikAnswerValue,
  DarslikAnswers,
  DarslikCheckResult,
  DarslikPublicCheck,
} from '../../../shared/darslik-mastery'
import { getInitData, requestFreshInitData } from '../../platform/telegram'
import { getSessionToken, setSessionToken, clearSessionToken, notifySessionExpired } from '../lib/session'
import {
  FullProfileSchema, AuthSessionSchema, AuthResponseSchema, LinkResponseSchema,
} from '../../../shared/contracts/profile'
import type {
  AiTestAnswers, AiTestGrading, AiTestPublicPayload,
} from '../../../shared/ai-daily-test'
import type {
  AiCourseAnswers,
  AiCourseCreateInput,
  AiCourseGrading,
  AiCourseKnowledgeCard,
  AiCourseLessonPublic,
  AiCoursePayload,
  AiCoursePayloadPublic,
} from '../../../shared/ai-courses'
import type {
  GoldenCourseRequest,
  GoldenCourseRun,
  GoldenCourseStepId,
} from '../../../shared/golden-course'
import type {
  CreateTestSessionInput,
  SessionPositionProofInput,
  SubmitTestAnswerInput,
  TestAnswerResponse,
  TestSessionResponse,
  TestSessionState,
} from '../../../shared/test-session'

const TIMEOUT_MS = 8000

/**
 * Typed API error — caller'lar status bo'yicha qaror qabul qiladi
 * (outbox: 4xx fatal / 429+5xx retryable; UI: 401/403 holatlari).
 */
export class ApiError extends Error {
  /** HTTP status kodi (0 — server javobi formati buzilgan, -1 — tarmoq/timeout) */
  status: number
  /** Server qaytargan xato kodi (masalan 'premium_required') */
  code?: string
  /** Vaqtincha: qayta urinish mantiqan befoyda emas (429, 5xx, network) */
  retryable: boolean

  constructor(status: number, message: string, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.retryable = status <= 0 || status === 408 || status === 429 || status >= 500
  }
}

/**
 * Timeout signal compatible with older Telegram WebViews
 * (AbortSignal.timeout is not available everywhere).
 */
function createTimeoutController(timeoutMs: number) {
  const controller = new AbortController()
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs)
  return {
    signal: controller.signal,
    clear: () => globalThis.clearTimeout(timer),
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  timeoutMs = TIMEOUT_MS,
  extraHeaders?: Record<string, string>,
  retriedWithInitData = false,
): Promise<T> {
  const headers: Record<string, string> = { ...extraHeaders }
  if (body) headers['Content-Type'] = 'application/json'
  // Auth credential TANLOVI (v2 initData→Bearer exchange): Bearer sessiya
  // USTUVOR — initData faqat BOOTSTRAP credential (POST /init 30-kunlik sessiya
  // chiqaradi). Bearer bo'lmasa initData yuboriladi. Account switch xavfsizligi:
  // ensureAccountOwner yangi TG akkauntida 'yhq-session'ni boot'dan OLDIN
  // tozalaydi — begona token hech qachon yuborilmaydi.
  let sentBearer = false
  let sentInitData = false
  const token = getSessionToken()
  const initData = getInitData()
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
    sentBearer = true
  } else if (initData) {
    headers['x-telegram-init-data'] = initData
    sentInitData = true
  }

  const timeout = createTimeoutController(timeoutMs)
  let res: Response
  try {
    res = await fetch(`${config.apiBaseUrl}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: timeout.signal,
    })
  } catch (err: any) {
    if (timeout.signal.aborted) {
      throw new ApiError(
        408,
        `So'rov vaqti tugadi (${Math.round(timeoutMs / 1000)} soniya). Iltimos, qayta urinib ko'ring.`,
        'timeout'
      )
    }
    throw err
  } finally {
    timeout.clear()
  }
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    // Server { error: '<code>' } JSON qaytarsa — typed code sifatida chiqaramiz
    let code: string | undefined
    try { code = (JSON.parse(text) as { error?: unknown }).error as string | undefined } catch { /* text javob */ }
    // 401 FAQAT auth middleware'ining 'invalid_session' kodida sessiyani o'chiradi.
    // BIZNES-logika 401'lari (invalid_credentials / invalid_otp /
    // invalid_current_password — server/modules/auth/*) joriy sessiyani BUZMAYDI:
    // aks holda Profil'da bitta xato parol/OTP yozish = TO'LIQ LOGOUT bo'lardi.
    // (server/middleware/auth.ts 401 kodlari: 'invalid_session' = Bearer sessiya
    // yaroqsiz; 'Invalid Telegram initData signature' = initData eskirgan/soxta).
    // Bearer bilan yuborilgan so'rov → token eskirgan/revoke:
    //  - TG muhitida (initData bor): LOGOUT EMAS — token jim o'chiriladi va
    //    so'rov initData bilan BIR MARTA qayta yuboriladi (keyingi /init yangi
    //    Bearer chiqaradi). 401 = so'rov serverda BAJARILMAGAN — qayta yuborish
    //    xavfsiz (mutatsiyalar clientToken bilan idempotent).
    //  - initData'siz muhitda (brauzer/APK): App login holatiga o'tadi
    //    ('yhq:session-expired').
    if (sentBearer && res.status === 401 && code === 'invalid_session') {
      if (initData && !retriedWithInitData) {
        clearSessionToken()
        return request<T>(method, path, body, timeoutMs, extraHeaders, true)
      }
      notifySessionExpired()
    }
    // initData bilan yuborilgan so'rov 401 → auth_date eskirgan (server replay
    // oynasi qisqartirildi). Mini App'ni BIR marta qayta yuklab Telegram'dan
    // yangi initData olamiz (loop guard — P1-4 klient recovery).
    if (sentInitData && res.status === 401 && code === 'Invalid Telegram initData signature') requestFreshInitData()
    throw new ApiError(res.status, `${method} ${path} → ${res.status}: ${text}`, typeof code === 'string' ? code : undefined)
  }
  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}

/**
 * PUBLIC kontent GET'lari (/questions, /topics, /ticket-catalog) — auth header
 * ATAYLAB yuborilmaydi.
 *
 * EGRESS TEJASH (2026-09-21 Neon overage: 6.38GB / 5GB limit): Vercel edge
 * cache Authorization header'li GET'larni serve QILMAYDI — login bo'lgan
 * userlarning har full-bank fetch'i (5-13MB) origin → Neon'ga borardi.
 * Headersiz GET esa CDN'dan keladi (questions.router CONTENT_CACHE s-maxage=3600)
 * → Neon faqat CDN-miss'da ishlaydi. Qo'shimcha bonus: APK'da CORS preflight
 * ham yo'q (simple request). 401-retry mantiq'i shart emas — endpoint'lar public.
 * DIQQAT: bu funksiyani user'ga bog'liq endpoint'ga ISHLATMAng (explanation
 * post-answer gate'li — unga credential KERAK).
 */
async function requestPublic<T>(path: string, timeoutMs = TIMEOUT_MS): Promise<T> {
  const timeout = createTimeoutController(timeoutMs)
  let res: Response
  try {
    res = await fetch(`${config.apiBaseUrl}${path}`, { signal: timeout.signal })
  } catch (err) {
    if (timeout.signal.aborted) {
      throw new ApiError(
        408,
        `So'rov vaqti tugadi (${Math.round(timeoutMs / 1000)} soniya). Iltimos, qayta urinib ko'ring.`,
        'timeout'
      )
    }
    throw err
  } finally {
    timeout.clear()
  }
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    let code: string | undefined
    try { code = (JSON.parse(text) as { error?: unknown }).error as string | undefined } catch { /* text javob */ }
    throw new ApiError(res.status, `GET ${path} → ${res.status}: ${text}`, typeof code === 'string' ? code : undefined)
  }
  return res.json() as Promise<T>
}

function uid(userId: string) {
  return encodeURIComponent(userId)
}

/**
 * Global avatar src'ini hosil qiladi:
 *  - server-relative yo'l ('/api/avatar/...', duel WS payload'dan) → API base'ga ulash
 *  - hasCustomAvatar → GET /api/avatar/:id (keshlanadi, CDN)
 *  - aks holda TG photo_url (absolyut http) yoki null (harf fallback)
 */
export function avatarSrcFor(
  user: { id?: string; userId?: string; photoUrl?: string | null; hasCustomAvatar?: boolean | null } | null | undefined,
): string | null {
  if (!user) return null
  if (user.hasCustomAvatar) {
    const id = user.id ?? user.userId
    if (id) return `${config.apiBaseUrl}/avatar/${uid(id)}`
  }
  const p = user.photoUrl ?? ''
  return p || null
}

/** Duel WS payload'dan kelgan tayyor yo'l ('/api/avatar/...' yoki absolyut http). */
export function resolveAvatarPath(path: string | null | undefined): string | null {
  if (!path) return null
  return path.startsWith('/') ? `${config.apiBaseUrl}${path}` : path
}

/** /init va /profile javobini shared contract bilan tekshiradi (drift himoyasi). */
function parseProfile(raw: unknown): FullProfile {
  const parsed = FullProfileSchema.safeParse(raw)
  if (!parsed.success) {
    throw new ApiError(0, `profile contract buzilgan: ${parsed.error.issues[0]?.message ?? 'unknown'}`, 'bad_response')
  }
  return parsed.data as FullProfile
}

/** Auth javoblarini tekshirishda umumiy yordamchi (contract drift himoyasi). */
function parseWith<T>(schema: { safeParse: (raw: unknown) => { success: boolean; data?: unknown; error?: { issues: { message: string }[] } } }, label: string) {
  return (raw: unknown): T => {
    const parsed = schema.safeParse(raw)
    if (!parsed.success) {
      throw new ApiError(0, `${label} contract buzilgan: ${parsed.error?.issues[0]?.message ?? 'unknown'}`, 'bad_response')
    }
    return parsed.data as T
  }
}

const parseAuthSession  = parseWith<AuthSession>(AuthSessionSchema,  'auth session')
const parseAuthResponse = parseWith<AuthResponse>(AuthResponseSchema, 'auth response')
const parseLinkResponse = parseWith<LinkResponse>(LinkResponseSchema, 'link response')

export interface ApiUser {
  id: string
  firstName: string
  lastName: string | undefined
  username: string | undefined
  photoUrl: string | undefined
  /** Qo'lda yuklangan avatar bormi — rasm uchun avatarSrcFor(user) ishlating */
  hasCustomAvatar?: boolean
  phone: string | undefined
  tariff: 'free' | 'premium'
  premiumUntil?: string | null
  /** Admin panel (savol CRUD) huquqi */
  isAdmin?: boolean
  /** Jonli dars ustozi — /live da xona yaratish huquqi */
  isTeacher?: boolean
  /** SMS marketing roziligi (opt-in) — faqat user o'zi yoqadi */
  smsOptIn?: boolean
  /** #40: coin balansi (server SSOT — client faqat ko'rsatadi, o'zi yozmaydi) */
  coins?: number
  /** #40: do'konda sotib olingan buyum id'lari (shared/shop-items) */
  ownedItems?: string[]
  /** #40: joriy avatar ramkasi id (avatar-frames config) yoki null */
  avatarFrame?: string | null
}

export interface ApiProgress {
  totalCorrect: number
  totalWrong: number
  totalAnswered: number
  streak: number
  /** Wrong-answer counts keyed by question id. */
  wrongByTicket: Record<string, number>
  solvedQuestions?: string[]
  /** Umrbod XP — level shundan hisoblanadi (shared/xp.ts). Eski server: undefined */
  xp?: number
  /** Haftalik liga darajasi (server hisobi, cron yuritadi). Eski server: undefined */
  league?: 'bronze' | 'silver' | 'gold' | 'platinum'
}

export interface LearningSummaryAggregate {
  subjectId: string
  answered: number
  mastered: number
  unresolvedMistakes: number
  dueNow: number
}

export interface LearningSummary extends LearningSummaryAggregate {
  totalQuestions: number
  readinessPercent: number
}

export interface ApiSettings {
  autoNextCorrect: boolean
  autoNextWrong: boolean
  noAnimation: boolean
  shuffleOptions: boolean
  fontSize: 'small' | 'medium' | 'large'
  fontStyle: 'default' | 'jakarta' | 'rounded' | 'grotesk' | 'serif' | 'mono'
  language: 'uz' | 'ru'
  theme: 'dark' | 'light' | 'system'
  offlineMode: boolean
  dailyReminder?: boolean
  dailyReminderTime?: string
  swipeToNavigate?: boolean
  shakeToClear?: boolean
  chartStyle?: 'line' | 'bars'
  accentColor?: 'black' | 'blue' | 'green' | 'orange'
  appIcon?: 'default' | 'black' | 'navy' | 'lightBlue' | 'minimal'
  profileGlow?: 'crimson' | 'blue' | 'violet' | 'emerald' | 'gold' | 'amber'
  profileGlowAnim?: 'ripple' | 'breathe' | 'orbit' | 'stars' | 'spiral' | 'wave'
}

export interface FullProfile {
  user: ApiUser
  progress: ApiProgress
  settings: ApiSettings
  /** Composite kalitlar: `${subjectId}:${questionId}` ('yhq:123') — multi-fan identity */
  savedQuestions: string[]
  /** initData→Bearer exchange (v2): FAQAT sessiyasiz init javobida keladi. */
  sessionToken?: string
}

/** GET /auth/me javobi — FullProfile + ulangan login usullari ro'yxati. */
export interface AuthSession extends FullProfile {
  providers: ('telegram' | 'phone')[]
}

/** Login/register javobi — sessiya + to'liq profil (warm hydrate uchun). */
export interface AuthResponse extends AuthSession {
  /** Opaque Bearer token — localStorage'da (shared/lib/session) saqlanadi */
  sessionToken: string
}

/** POST /auth/phone/link javobi — 'adopted' bo'lsa user.id o'zgargan bo'lishi mumkin. */
export interface LinkResponse extends AuthResponse {
  status: 'attached' | 'adopted'
}

/** Telegram Login Widget callback maydonlari (initData'dan FARQLI format). */
export interface TelegramWidgetFields {
  id: number | string
  first_name: string
  last_name?: string
  username?: string
  photo_url?: string
  auth_date: number | string
  hash: string
}

/**
 * Public savol qatori — TO'G'RI JAVOBSIZ (scoring trust boundary).
 * correctAnswer faqat serverda: POST /result javob bergandan keyin
 * post-answer reveal orqali qaytaradi yoki /admin/questions (admin-only).
 */
export interface DbQuestion {
  id: number
  questionUz: string
  questionRu: string
  optionsUz: Record<string, string>
  optionsRu: Record<string, string>
  image: string | null
  topicId: number | null
}

/** Admin CRUD uchun to'liq qator (faqat audit'li detail qaytaradi). */
export interface AdminDbQuestion extends DbQuestion {
  correctAnswer: string
}

/** Admin ro'yxat satri — JAVOB KALITSIZ (paginated list). */
export interface AdminQuestionListItem {
  id: number
  questionUz: string
  questionRu: string
  image: string | null
  topicId: number | null
}

export interface DbTopic {
  id: number
  nameUz: string
  nameRu: string
  slug: string
  /** Public metadata only; never includes question text/options/answers. */
  questionCount?: number
}

export interface Question {
  id: number
  text: string
  image: string | null
  options: { id: string; text: string }[]
  topicId: number | null
}

export function dbToQuestion(q: DbQuestion, lang: 'uz' | 'ru'): Question {
  const text    = lang === 'ru' ? q.questionRu : q.questionUz
  const optMap  = lang === 'ru' ? q.optionsRu  : q.optionsUz
  const options = Object.entries(optMap).map(([id, text]) => ({ id, text }))
  return { id: q.id, text, image: q.image, options, topicId: q.topicId }
}

export const api = {
  getDarslikProgress: () => request<{ passed: string[] }>('GET', '/darslik/progress'),
  getDarslikCheck: (topicId: string, opts?: { skillCheckOnly?: boolean }) =>
    request<DarslikPublicCheck>(
      'POST',
      `/darslik/${encodeURIComponent(topicId)}/check`,
      opts?.skillCheckOnly ? { skillCheckOnly: true } : {},
      55_000,
    ),
  checkDarslikExercise: (topicId: string, exerciseId: string, answer: DarslikAnswerValue, revision?: string) =>
    request<DarslikAnswerFeedback>(
      'POST',
      `/darslik/${encodeURIComponent(topicId)}/answer`,
      revision ? { exerciseId, answer, revision } : { exerciseId, answer },
    ),
  submitDarslikCheck: (
    topicId: string,
    answers: DarslikAnswers,
    revision?: string,
    opts?: { skillCheckOnly?: boolean },
  ) =>
    request<DarslikCheckResult>(
      'POST',
      `/darslik/${encodeURIComponent(topicId)}/submit`,
      {
        answers,
        ...(revision ? { revision } : {}),
        ...(opts?.skillCheckOnly ? { skillCheckOnly: true } : {}),
      },
    ),
  /**
   * Serverless backend'ni "uyg'otish" — fire-and-forget (javob MUHIM EMAS).
   *
   * Vercel funksiyasi + Neon DB idle'dan keyin SUSPEND bo'ladi: birinchi real
   * so'rov (masalan, testdagi 1-javob POST /result) cold start tufayli 5-8s
   * kutadi — 8s client timeout yoki server xatosiga urilib, javob "offline"ga
   * (outbox) tushib qolardi. Test sahifasi ochilganda shu ping yuboriladi:
   * user 1-savolni o'qib javob berguncha backend isib QOLADI. `/ready` DB
   * ping qiladi (`SELECT 1`) — ya'ni funksiya HAM, Neon compute HAM uyg'onadi
   * (`/health` DB'ga tegmaydi, u yetarli emas). Auth'siz public endpoint.
   */
  warmUp: (): void => {
    fetch(`${config.apiBaseUrl}/ready`).catch(() => {})
  },

  /**
   * Test DAVOMIDA backend'ni issiq ushlab turish: Neon compute ~5 daqiqa
   * so'rov kelmasa yana SUSPEND bo'ladi (Vercel fn ham soviydi) — marathon/
   * imtihon'da savolni uzoq o'qib o'tirib, javob bosganda yana cold start
   * (5-8s) yemaslik uchun 4 daqiqada bir `/ready` ping (warmUp).
   * Chaqirganda darhol 1 ping ham yuboradi.
   * RETURN: stop() — sahifa unmount'da chaqirilishi SHART (timer oqmasligi uchun).
   */
  startKeepAlive: (intervalMs = 4 * 60 * 1000): (() => void) => {
    api.warmUp()
    const timer = setInterval(() => api.warmUp(), intervalMs)
    return () => clearInterval(timer)
  },

  // ── Auth — SMS OTP ────────────────────────────────────────────────────────
  requestOTP: (data: { phone: string }) =>
    request<{ sent: boolean }>('POST', '/auth/otp/request', data),

  verifyOTPLogin: (data: { phone: string; code: string }) =>
    request<unknown>('POST', '/auth/otp/verify/login', data).then(parseAuthResponse),

  verifyOTPRegister: (data: { phone: string; code: string; password: string; firstName: string }) =>
    request<unknown>('POST', '/auth/otp/verify/register', data).then(parseAuthResponse),

  // ── Auth — Email ──────────────────────────────────────────────────────────
  registerWithEmail: (data: { email: string; password: string; firstName: string }) =>
    request<unknown>('POST', '/auth/email/register', data).then(parseAuthResponse),

  loginWithEmail: (data: { email: string; password: string }) =>
    request<unknown>('POST', '/auth/email/login', data).then(parseAuthResponse),

  // Server FAQAT GET /auth/verify-email?token= qabul qiladi (auth.router.ts) —
  // email'dagi link brauzerda GET sifatida ochiladi, client ham shu kontraktga mos.
  verifyEmail: (token: string) =>
    request<{ verified: boolean; userId: string }>('GET', `/auth/verify-email?token=${encodeURIComponent(token)}`),

  resendEmailVerification: (email: string) =>
    request<{ ok: true }>('POST', '/auth/resend-verification', { email }),

  requestPasswordReset: (email: string) =>
    request<{ ok: true }>('POST', '/auth/forgot-password', { email }),

  // Server zod schemsi { token, password } kutadi (auth.router.ts ResetPasswordSchema).
  resetPassword: (token: string, newPassword: string) =>
    request<{ ok: true }>('POST', '/auth/reset-password', { token, password: newPassword }),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: true }>('POST', '/auth/change-password', { currentPassword, newPassword }),

  // ── Auth — phone + password (OTP tasdiqlash bilan) ────────────────────────
  /** Register: SMS kod bilan tasdiqlangandan keyin (raqam egasi isboti). */
  registerPhone: (data: { phone: string; password: string; firstName: string; otp: string }) =>
    request<unknown>('POST', '/auth/phone/register', data).then(parseAuthResponse),

  loginPhone: (data: { phone: string; password: string }) =>
    request<unknown>('POST', '/auth/phone/login', data).then(parseAuthResponse),

  loginTelegramWidget: (fields: TelegramWidgetFields) =>
    request<unknown>('POST', '/auth/telegram', fields).then(parseAuthResponse),

  createTelegramLogin: () =>
    request<{ code: string; url: string | null; expiresInSeconds: number }>('POST', '/auth/telegram-login', {}),

  checkTelegramLogin: async (code: string) => {
    // Kod HEADER'da yuboriladi — URL path'da yurmaydi (log'ga/proxy'ga tushmaydi)
    const res = await request<unknown>('GET', '/auth/telegram-login', undefined, undefined, {
      'X-Login-Code': code,
    })
    const r = res as { status: string; sessionToken?: string }
    if (r.status === 'completed' && r.sessionToken) {
      const parsed = parseAuthResponse(res)
      return { ...parsed, status: 'completed' as const, sessionToken: r.sessionToken }
    }
    return { status: r.status as 'pending' | 'expired' }
  },

  /** Bearer sessiya bilan warm start — profile + providers.
   *  Boot-path 20s (uploadAvatar pattern'i): Vercel fn + Neon SUSPEND cold start
   *  5-8s — default 8s timeout'da boot so'rovi yiqilib qayta urinishga tushardi
   *  (ikki sovuq round-trip = ~16s splash, 2026-08-28 "sekin ochilyapti"). */
  getAuthMe: () =>
    request<unknown>('GET', '/auth/me', undefined, 20_000).then(parseAuthSession),

  /** Offline'da ham lokal reset bo'lishi uchun xato yutuvchi. */
  logout: () =>
    request<{ ok: true }>('POST', '/auth/logout', {}).catch(() => ({ ok: true as const })),

  /** In-app account deletion (Google Play User Data talabi). */
  deleteAccount: (userId: string) =>
    request<{ ok: true; mode: 'hard_deleted' | 'anonymized' }>('DELETE', `/users/${uid(userId)}`, { confirm: 'DELETE' }),

  /** Joriy akkauntga telefon raqam ulash (parol = proof of ownership). */
  linkPhone: (data: { phone: string; password: string; firstName?: string; otp?: string }) =>
    request<unknown>('POST', '/auth/phone/link', data).then(parseLinkResponse),

  /** Telefon sessiyasidan Telegram'ga ulash uchun bot deep-link kodi (10 daq). */
  createTelegramLinkCode: () =>
    request<{ code: string; url: string | null; expiresInMinutes: number }>('POST', '/auth/tg-link-code', {}),

  init: (data: {
    id: string
    first_name: string
    last_name?: string
    username?: string
    photo_url?: string
    start_param?: string
  // Warm-start asosiy manbai — contract DRIFT bo'lsa jimgina buzilmasin:
  }): Promise<FullProfile> =>
    // Boot-path 20s — cold start'da 8s timeout + fallback qayta urinish
    // splash'ni ~16s'ga cho'zardi (2026-08-28 "sekin ochilyapti" fix)
    request<unknown>('POST', '/init', data, 20_000).then((raw) => {
      const profile = parseProfile(raw)
      // initData→Bearer exchange (v2): server sessiyasiz (initData'li) init'da
      // 30-kunlik token chiqaradi — saqlab qo'yamiz, keyingi so'rovlar Bearer bilan.
      if (profile.sessionToken) setSessionToken(profile.sessionToken)
      return profile
    }),

  getProfile: (userId: string): Promise<FullProfile> =>
    request<unknown>('GET', `/profile/${uid(userId)}`, undefined, 20_000).then(parseProfile),

  postResult: (userId: string, data: {
    questionId: number
    selectedAnswer: string | null
    subjectId: string
    /** Outbox idempotency kaliti — replay counterlarni qayta yozmaydi */
    clientToken?: string
    /** Savol ko'rsatilgandan javobgacha ketgan vaqt (ms) — statistika uchun */
    elapsedMs?: number
  // Timeout 20s (boot-path pattern'i): backend suspend'dan uyg'onayotgan
  // 1-javob cold start'da 5-8s+ kutadi — default 8s'da timeout bo'lib javob
  // outbox'ga ("offline saqlandi") tushardi; 20s'da cold start yutiladi
  // (2026-08-31 "test boshida sekin + offline saqlandi" fix).
  }) => request<ResultResponse>(
    'POST', `/progress/${uid(userId)}/result`, data, 20_000,
  ),

  // ── Server-authoritative test delivery v2 (dark rollout) ────────────────
  createTestSession: (data: CreateTestSessionInput) =>
    request<TestSessionResponse>('POST', '/test-sessions', data, 20_000),
  resumeTestSession: (sessionId: string) =>
    request<TestSessionResponse>('GET', `/test-sessions/${encodeURIComponent(sessionId)}`, undefined, 20_000),
  submitTestSessionAnswer: (sessionId: string, data: SubmitTestAnswerInput) =>
    request<TestAnswerResponse>(
      'POST', `/test-sessions/${encodeURIComponent(sessionId)}/answers`, data, 20_000,
    ),
  finishTestSession: (sessionId: string, status: 'completed' | 'abandoned' = 'completed') =>
    request<{ session: TestSessionState }>(
      'POST', `/test-sessions/${encodeURIComponent(sessionId)}/finish`, { status }, 20_000,
    ),
  /**
   * Bookmark toggle (pozitsiya-proof — master question ID client'ga
   * chiqmaydi; server session row'dan resolve qiladi).
   */
  toggleSavedQuestion: (sessionId: string, data: SessionPositionProofInput) =>
    request<{ ok: true; saved: boolean }>(
      'POST', `/test-sessions/${encodeURIComponent(sessionId)}/saved`, data,
    ),
  /** Shu sessiyadagi saqlangan pozitsiyalar (bookmark holati). */
  savedQuestionPositions: (sessionId: string) =>
    request<{ savedPositions: number[] }>(
      'GET', `/test-sessions/${encodeURIComponent(sessionId)}/saved`,
    ),
  /**
   * Statik izoh (pozitsiya-proof + post-answer gate — faqat javobdan keyin;
   * master ID javobda YO'Q, faqat matn).
   */
  getSessionExplanation: (sessionId: string, data: SessionPositionProofInput & { language: 'uz' | 'ru' }) =>
    request<{ text: string }>(
      'POST', `/test-sessions/${encodeURIComponent(sessionId)}/explanation`, data,
    ),

  searchQuestions: (subjectId: string, query: string, language: 'uz' | 'ru' = 'uz') =>
    request<{ hits: Array<{ text: string; topicId: number | null; launchToken: string; expiresAt: string }> }>(
      'GET',
      `/questions/search?subjectId=${encodeURIComponent(subjectId)}&query=${encodeURIComponent(query)}&language=${encodeURIComponent(language)}`,
    ),

  getTopMistakes: (subjectId: string, language: 'uz' | 'ru' = 'uz') =>
    request<{
      total: number
      byTopic: Array<{ topicId: number; count: number }>
      top: Array<{ text: string; count: number; topicId: number | null; launchToken: string; expiresAt: string }>
    }>(
      'GET',
      `/progress/mistakes/overview?subjectId=${encodeURIComponent(subjectId)}&language=${encodeURIComponent(language)}`,
    ),

  getLearningSummary: (subjectId: string) =>
    request<LearningSummaryAggregate>(
      'GET',
      `/progress/learning-summary?subjectId=${encodeURIComponent(subjectId)}`,
    ),

  /** Referal statistikasi (Profil kartasi).
   *  Server javobi: getStats + {rewardDays, cap} (users.router.ts) — kontrakt
   *  drift'ini olib tashladik (audit C5). */
  getReferrals: (userId: string): Promise<{
    invited: number
    rewarded: number
    pending: number
    rewardDays: number
    cap: number
  }> => request('GET', `/referrals/${uid(userId)}`),

  patchSettings: (userId: string, patch: Partial<ApiSettings>) => {
    const serverPatch = { ...patch }
    if (serverPatch.fontStyle && serverPatch.fontStyle !== 'serif' && serverPatch.fontStyle !== 'mono') {
      serverPatch.fontStyle = 'default'
    }
    delete serverPatch.swipeToNavigate
    delete serverPatch.shakeToClear
    return request<{ ok: true }>('PATCH', `/settings/${uid(userId)}`, serverPatch)
  },

  addSaved: (userId: string, questionId: number, subjectId: string) =>
    request<{ ok: true }>('POST', `/saved/${uid(userId)}`, { questionId, subjectId }),

  removeSaved: (userId: string, questionId: number, subjectId: string) =>
    request<{ ok: true }>(
      'DELETE',
      `/saved/${uid(userId)}/${encodeURIComponent(questionId)}?subject=${encodeURIComponent(subjectId)}`,
    ),

  resetProgress: (userId: string) =>
    request<{ ok: true }>('DELETE', `/progress/${uid(userId)}`),

  /** H-2 (audit): server endi phone'ni FAQAT SMS OTP isbotidan keyin yozadi.
   *  Oqim: requestOTP({phone}) → SMS kod → updatePhone(userId, phone, otp). */
  updatePhone: (userId: string, phone: string, otp: string) =>
    request<{ ok: true }>('PATCH', `/users/${uid(userId)}/phone`, { phone, otp }),

  /** Telefon-ulash holati — requestContact fast-path polling'i: Telegram bot
   *  chat'iga imzolangan contact xabarini yuboradi, bot users.phone'ni SMS'siz
   *  yozadi (server/api-entry/bot.ts message:contact). Bir necha soniya ichida
   *  ko'rinmasa client SMS OTP fallback'ga tushadi. */
  getLinkedPhone: (userId: string) =>
    request<{ phone: string | null }>('GET', `/users/${uid(userId)}/phone`),

  /** Custom avatar yuklash (Cloudflare R2 pipeline) — server global manba bo'ladi.
   *  Timeout 20s: sekin mobil uplink + cold start'da ishonchli ishlashi uchun. */
  uploadAvatar: (userId: string, image: string) =>
    request<{ ok: true; avatarUrl?: string }>('PUT', `/users/${uid(userId)}/avatar`, { image }, 20_000),

  /** Umumiy rasm yuklash (Cloudflare R2 pipeline) */
  uploadImage: (image: string, type: 'avatar' | 'badge' | 'book_cover' | 'test_image' | 'general' = 'general', filename?: string) =>
    request<{
      ok: true
      image: {
        id: number
        hash: string
        type: string
        key: string
        publicUrl: string
        width: number
        height: number
        sizeBytes: number
        mime: string
        variants: Record<string, { key: string; publicUrl: string; width: number; height: number; sizeBytes: number }>
        isDuplicate: boolean
      }
    }>('POST', '/upload/image', { image, type, filename }, 20_000),

  /** Custom avatarni o'chirish (harf/TG avatar fallback'ga qaytish). */
  removeAvatar: (userId: string) =>
    request<{ ok: true }>('DELETE', `/users/${uid(userId)}/avatar`, undefined, 20_000),

  /** 3 kunlik bepul Premium trial (FAQAT 1 marta — backend tekshiradi) */
  startTrial: (userId: string) =>
    request<{ granted: boolean; reason?: 'already_used'; days: number }>('POST', `/users/${uid(userId)}/trial`, {}),

  /** Telegram bot orqali sertifikat jo'natish (100% ishonchli bot delivery) */
  sendCertificate: (payload: {
    imageBase64: string
    certId: string
    subjectName: string
    score?: number
    total?: number
    percent?: number
  }) => request<{ success: boolean; sentToTelegram: boolean; message?: string }>('POST', '/certificate/send', payload),

  /** Umumiy rasm-natija ulashish (#48): Telegram WebView'da navigator.share/download
   *  ishlamaydi — bot user chatiga yuboradi, user u yerdan forward qiladi. */
  sendShareImage: (payload: { imageBase64: string; caption: string; fileName?: string }) =>
    request<{ ok: boolean; sentToTelegram: boolean; message?: string }>('POST', '/share/image', payload),

  /** Bank kontent versiyasi (~40 bayt, CDN 60s) — persist-kesh bilan solishtirish
   *  uchun (EGRESS "A" bosqich): versiya bir xil bo'lsa bank QAYTA TORTILMAYDI.
   *  `r2v` (faqat R2-yoqilgan fanlarda, fizika) = oxirgi TEKSHIRILGAN R2 nashri —
   *  yo'q bo'lsa client legacy yo'lda qoladi (server-side kill switch).
   *  requestPublic — auth header'siz, CDN serve qiladi. */
  getQuestionsVersion: (subject?: string) => {
    const params = new URLSearchParams()
    if (subject) params.set('subject', subject)
    const qs = params.toString()
    return requestPublic<{ v: string; r2v?: string }>(`/questions/version${qs ? `?${qs}` : ''}`, 8_000)
  },

  /** R2/Worker kontent tokeni (10 daqiqalik) — Worker'ga manifest/chunk/image
   *  so'rovlar uchun. AUTH'li so'rov (request()). `segment` = R2 path segmenti
   *  (client URL qurish uchun — SSOT serverda, client'da mapping YO'Q).
   *  503/404 → R2 yo'li tayyor emas (caller legacy fallback qiladi). */
  getContentToken: (subjectId: string) =>
    request<{ token: string; expiresAt: string; version: string; segment: string }>(
      'POST',
      '/content/token',
      { subjectId },
      8_000,
    ),

  getQuestions: (subject?: string, fresh = false) => {
    const params = new URLSearchParams()
    if (subject) params.set('subject', subject)
    // Admin CRUD'dan keyin: browser (1h) + Vercel CDN (24h) cache'ni chetlab o'tish
    if (fresh) params.set('_t', String(Date.now()))
    const qs = params.toString()
    // Timeout 20s (boot-path pattern): full-bank payload'lar MB'larla o'lchandi
    // (2026-09 prod: adabiyot 13.5MB, onatili 9.3MB, fizika 5.7MB; hatta
    // matematika CDN'dan datacenter'ga 10.6s'da keldi) — mobil Telegram WebView'da
    // default 8s'ga sig'may "Savollarni yuklab bo'lmadi"ga tushardi.
    // requestPublic — auth header'siz: Vercel CDN serve qiladi (EGRESS 2026-09-21).
    return requestPublic<DbQuestion[]>(`/questions${qs ? `?${qs}` : ''}`, 20_000)
  },
  getExplanation: (questionId: number, lang: 'uz' | 'ru' = 'uz') =>
    request<{ questionId: number; text: string }>('GET', `/questions/${encodeURIComponent(questionId)}/explanation?lang=${lang}`),

  getTopics: (subject?: string, fresh = false) => {
    const params = new URLSearchParams()
    if (subject) params.set('subject', subject)
    if (fresh) params.set('_t', String(Date.now()))
    const qs = params.toString()
    // 20s — getQuestions bilan bir Promise.all'da tortiladi; CDN-miss + Vercel/Neon
    // cold start'da 8s'ga sig'may juft so'rovdan bittasi tushsa butun load yiqiladi.
    // requestPublic — auth header'siz: Vercel CDN serve qiladi (EGRESS 2026-09-21).
    return requestPublic<DbTopic[]>(`/topics${qs ? `?${qs}` : ''}`, 20_000)
  },

  /** Bilet katalogi (v2) — faqat sonlar, savol kontenti YO'Q (public CDN).
   *  requestPublic — auth header'siz: CDN serve qiladi (EGRESS 2026-09-21). */
  getTicketCatalog: (subjectId: string, language: 'uz' | 'ru' = 'uz') =>
    requestPublic<{ subjectId: string; ticketSize: number; ticketCount: number; totalQuestions: number }>(
      `/ticket-catalog?subject=${encodeURIComponent(subjectId)}&language=${encodeURIComponent(language)}`,
    ),

  getLeaderboard: (limit: number, userId?: string, mode?: 'daily' | 'monthly' | 'all') =>
    request<LeaderboardEntry[]>(
      'GET',
      `/leaderboard?limit=${limit}${mode && mode !== 'all' ? `&mode=${mode}` : ''}${userId ? `&userId=${uid(userId)}` : ''}`
    ),

  getLeaderboardDaily: (limit: number, userId?: string) =>
    request<LeaderboardEntry[]>(
      'GET',
      `/leaderboard?limit=${limit}&mode=daily${userId ? `&userId=${uid(userId)}` : ''}`
    ),

  getLeaderboardMonthly: (limit: number, userId?: string) =>
    request<LeaderboardEntry[]>(
      'GET',
      `/leaderboard?limit=${limit}&mode=monthly${userId ? `&userId=${uid(userId)}` : ''}`
    ),

  getLeaderboardDuel: (limit: number, userId?: string, timeframe?: 'daily' | 'weekly' | 'monthly' | 'all') =>
    request<DuelLeaderboardEntry[]>(
      'GET',
      `/leaderboard?limit=${limit}&mode=duel${timeframe && timeframe !== 'all' ? `&timeframe=${timeframe}` : ''}${userId ? `&userId=${uid(userId)}` : ''}`
    ),

  getOnlinePlayers: (userId?: string) =>
    request<LeaderboardEntry[]>(
      'GET',
      `/leaderboard?mode=online${userId ? `&userId=${uid(userId)}` : ''}`
    ),

  getLeagueWeekly: (limit: number, userId?: string) =>
    request<LeagueWeekly>(
      'GET',
      `/leaderboard?limit=${limit}&mode=weekly${userId ? `&userId=${uid(userId)}` : ''}`
    ),

  getTournamentWinners: () =>
    request<{
      ok: boolean
      winners: Array<{
        periodKey: string
        rank: number
        userId: string
        name: string
        score: number
        league: string
        prizeDays: number
      }>
    }>('GET', '/leaderboard/tournament-winners'),

  /** Chempionlar tarixi (#47): o'tgan N haftalik turnir g'oliblari (eng yangi birinchi). */
  getTournamentHistory: (limit: number, userId?: string) =>
    request<{ ok: boolean; seasons: TournamentSeason[] }>(
      'GET',
      `/leaderboard/tournament-history?limit=${limit}${userId ? `&userId=${uid(userId)}` : ''}`
    ),

  // ── Daily Challenge ────────────────────────────────────────────────────
  getDaily: (userId: string, date: string, subject: string) =>
    request<DailyState>('GET', `/daily/${uid(userId)}?date=${encodeURIComponent(date)}&subject=${encodeURIComponent(subject)}`),

  getDailyHistory: (userId: string, date: string, subject: string, opts?: { global?: boolean }) =>
    request<DailyHistory>(
      'GET',
      `/daily/${uid(userId)}/history?date=${encodeURIComponent(date)}&subject=${encodeURIComponent(subject)}${opts?.global ? '&scope=global' : ''}`,
    ),

  addDailyFix: (userId: string, data: { subjectId: string }) =>
    request<{ ok: true }>('POST', `/daily/${uid(userId)}/fix`, data),

  getAchievements: (userId: string) =>
    request<{ stats: AchievementStats }>('GET', `/achievements/${uid(userId)}`),

  touchDailyActivity: (userId: string, data: { subjectId: string }) =>
    request<{ ok: true; dailyStreak: number; streakCharges?: number }>('POST', `/daily/${uid(userId)}/activity`, data),

  // ── Spaced Repetition (Adaptive Mode) Cards ────────────────────────────
  getCards: (userId: string, subjectId: string) =>
    request<{ ok: true; cards: Record<number, { questionId: number; ef: number; interval: number; reps: number; dueAt: number }> }>(
      'GET',
      `/progress/${uid(userId)}/cards?subjectId=${encodeURIComponent(subjectId)}`
    ),

  /** SR dashboard: bugun/ertaga/hafta prognozi (#46) */
  getCardsSummary: (userId: string, subjectId: string) =>
    request<{ ok: true; summary: { total: number; dueNow: number; dueNext24h: number; dueNext7d: number; avgEf: number | null } }>(
      'GET',
      `/progress/${uid(userId)}/cards/summary?subjectId=${encodeURIComponent(subjectId)}`
    ),

  reviewCard: (userId: string, data: { subjectId: string; questionId: number; ef: number; interval: number; reps: number; dueAt: number }) =>
    request<{ ok: true }>('POST', `/progress/${uid(userId)}/cards/review`, data),

  /** Mavzu kesimida yechilganlar (v2 TopicsPage progress) — faqat aggregate */
  getTopicProgress: (userId: string, subjectId: string) =>
    request<{ subjectId: string; topics: Array<{ topicId: number; solved: number }> }>(
      'GET',
      `/progress/${uid(userId)}/topic-progress?subjectId=${encodeURIComponent(subjectId)}`
    ),

  // ── Do'kon / Coins (#40) — userId server'da sessiyadan (client yubormaydi) ──
  purchaseItem: (data: { itemId: string; purchaseId: string }) =>
    request<PurchaseResponse>('POST', '/coins/purchase', data),

  equipFrame: (itemId: string | null) =>
    request<{ ok: true; avatarFrame: string | null }>('POST', '/coins/equip', { itemId }),

  getCoinHistory: () =>
    request<{ ok: true; rows: CoinTransactionRow[] }>('GET', '/coins/history'),

  // ── Lucky Spin (kunlik omad g'ildiragi) ──
  getSpinState: () =>
    request<{ ok: true; date: string; spun: boolean; rewardId: string | null }>('GET', '/coins/spin'),

  /** Segment FAQAT server'da tanlanadi (409 SPIN_ALREADY_USED_TODAY) */
  spinWheel: () =>
    request<{
      ok: true
      segment: { id: string; kind: 'coins' | 'premium-days'; amount: number }
      balance: number | null
      premiumUntil: string | null
    }>('POST', '/coins/spin'),

  // ── Boss Battle (haftalik jamoaviy jang) — faqat o'qish ──
  getBossState: () =>
    request<{
      ok: true
      periodKey: string
      bossId: number
      bossKey: string
      hpTotal: number
      hpLeft: number
      status: 'active' | 'defeated' | 'escaped'
      myDamage: number
      totalDamage: number
      top: { userId: string; firstName: string; photoUrl: string | null; hasCustomAvatar: boolean; damage: number }[]
    }>('GET', '/boss/state'),

  // ── AI Kunlik Test (rustili) ─────────────────────────────────────────────
  /** Bugungi variantlar + mening holatim (javob kalitlarisiz meta) */
  getTodayAiTests: (subjectId: string) =>
    request<{ ok: true; date: string; tests: AiTestTodayItem[] }>(
      'GET', `/ai-tests/today?subject=${encodeURIComponent(subjectId)}`,
    ),

  /** To'liq test payload (javoblarisiz; 403 premium_required / 409 already_attempted) */
  getAiTest: (testId: number) =>
    request<{ ok: true; test: AiTestPublicPayload & { id: number; slot: number; date: string } }>(
      'GET', `/ai-tests/${testId}`,
    ),

  /** Javoblarni topshirish — idempotent (clientToken); javob: grading + balance */
  submitAiTest: (testId: number, data: { answers: AiTestAnswers; clientToken: string }) =>
    request<{ ok: true; duplicate: boolean; grading: AiTestGrading; coinsAwarded: number; balance?: number }>(
      'POST', `/ai-tests/${testId}/submit`, data, 90_000, // AI baholash (esse) 60s gacha olishi mumkin
    ),

  /** Mening baholangan urinishim (post-submit reveal; 404 ATTEMPT_NOT_FOUND) */
  getAiTestResult: (testId: number) =>
    request<{
      ok: true
      attempt: {
        testId: number; title: string; grading: AiTestGrading; answers: AiTestAnswers
        scoreCorrect: number; essayScore: number; coinsAwarded: number; createdAt: string
      }
      test: AiTestPublicPayload & { id: number; slot: number; date: string }
    }>('GET', `/ai-tests/${testId}/result`),

  // ── AI Kurslar (user-created courses) ────────────────────────────────────
  /** Kurs yaratish (mock outline; 429 COURSE_LIMIT_REACHED) */
  createAiCourse: (data: AiCourseCreateInput) =>
    request<{
      ok: true
      course: {
        id: number; title: string; topic: string; inputKind: string
        lessonLength: string; language: string; totalLessons: number
        completedLessons: number; createdAt: string
        generator: 'meta' | 'mock'
        limit: { used: number; total: number; premium: boolean }
      }
    }>('POST', '/ai-courses', data, 60_000), // real AI generatsiya 60s gacha (Vercel maxDuration)

  /** Mening kurslarim (progress + oylik limit bilan) */
  getAiCourses: () =>
    request<{
      ok: true
      limit: { used: number; total: number; premium: boolean }
      courses: {
        id: number; title: string; topic: string; inputKind: string
        language: string; totalLessons: number; completedLessons: number
        createdAt: string
      }[]
    }>('GET', '/ai-courses'),

  /** Kurs tafsiloti (public payload + completed ids) */
  getAiCourse: (courseId: number) =>
    request<{
      ok: true
      course: AiCoursePayloadPublic & {
        id: number; title: string; topic: string; inputKind: string
        lessonLength: string; language: string; totalLessons: number
        completedLessons: number; completedLessonIds: string[]; createdAt: string
      }
    }>('GET', `/ai-courses/${courseId}`),

  /** Kursni o'chirish (faqat egasi; 404 COURSE_NOT_FOUND) */
  deleteAiCourse: (courseId: number) =>
    request<{ ok: true }>('DELETE', `/ai-courses/${courseId}`),

  /** Darsni yakunlash — idempotent (clientToken); javob: grading + knowledge cards */
  completeAiCourseLesson: (
    courseId: number, lessonId: string,
    data: { answers: AiCourseAnswers; clientToken: string },
  ) =>
    request<{
      ok: true; duplicate: boolean; grading: AiCourseGrading
      coinsAwarded: number; balance?: number
      knowledgeCards?: AiCourseKnowledgeCard[]; lesson?: AiCourseLessonPublic
    }>('POST', `/ai-courses/${courseId}/lessons/${encodeURIComponent(lessonId)}/complete`, data, 20_000),

  /** Golden Course Pipeline — 7-step autonomous flagship run */
  runGoldenCoursePipeline: (data: GoldenCourseRequest) =>
    request<{ ok: true; run: GoldenCourseRun; payload: AiCoursePayload }>(
      'POST',
      '/ai-courses/golden-run',
      data,
      90_000,
    ),

  /** Golden Course Pipeline — single-step update/regeneration */
  updateGoldenCourseStep: (data: {
    request: GoldenCourseRequest
    run: GoldenCourseRun
    stepId: GoldenCourseStepId
    instruction: string
  }) =>
    request<{ ok: true; run: GoldenCourseRun }>(
      'POST',
      '/ai-courses/golden-update',
      data,
      90_000,
    ),

  /** Golden Course Pipeline — publish run into interactive Kivvi course */
  publishGoldenCourse: (run: GoldenCourseRun) =>
    request<{
      ok: true
      course: {
        id: number
        title: string
        topic: string
        inputKind: string
        createdAt: string
      }
    }>('POST', '/ai-courses/golden-publish', { run }, 30_000),

  // ── Merch (#40 Faza 3) ─────────────────────────────────────────────────
  getMerchCatalog: () =>
    request<{ ok: true; items: MerchCatalogItem[] }>('GET', '/coins/merch'),

  buyMerch: (data: { itemId: string; purchaseId: string; fullName: string; phone: string; note?: string | null }) =>
    request<{ ok: true; duplicate: boolean; orderId: number | null; balance: number }>('POST', '/coins/buy-merch', data),

  getMyMerchOrders: () =>
    request<{ ok: true; rows: MerchOrderRow[] }>('GET', '/coins/merch-orders'),

  // Admin:
  getAdminMerchOrders: (status?: string) =>
    request<{ ok: true; rows: AdminMerchOrderRow[] }>('GET', `/admin/merch-orders${status ? `?status=${status}` : ''}`),

  setMerchOrderStatus: (id: number, status: 'contacted' | 'delivered') =>
    request<{ ok: true; id: number; status: string }>('PATCH', `/admin/merch-orders/${id}/status`, { status }),

  cancelMerchOrder: (id: number) =>
    request<{ ok: true; id: number; status: string }>('POST', `/admin/merch-orders/${id}/cancel`),

  // ── Admin (savollar CRUD) — faqat is_admin=true foydalanuvchilarga ──
  /** Admin ro'yxat SATRI — javob kalitsiz (kalit faqat audit'li detail'da) */
  getAdminQuestions: (subjectId?: string, opts?: { limit?: number; offset?: number; search?: string }) => {
    const params = new URLSearchParams()
    if (subjectId) params.set('subject', subjectId)
    if (opts?.limit !== undefined) params.set('limit', String(opts.limit))
    if (opts?.offset !== undefined) params.set('offset', String(opts.offset))
    if (opts?.search) params.set('search', opts.search)
    const qs = params.toString()
    return request<{ rows: AdminQuestionListItem[]; total: number; limit: number; offset: number }>(
      'GET', `/admin/questions${qs ? `?${qs}` : ''}`,
    )
  },
  /** Bitta savol TO'LIQ (correctAnswer bilan) — server audit yozadi */
  getAdminQuestion: (id: number, subjectId?: string) =>
    request<AdminDbQuestion>('GET', `/admin/questions/${id}${subjectId ? `?subject=${encodeURIComponent(subjectId)}` : ''}`),
  createQuestion: (data: Omit<AdminDbQuestion, 'id'> & { id?: number; subjectId?: string; bankId?: string }) =>
    request<{ id: number; created: true }>('POST', '/admin/questions', data),
  updateQuestion: (id: number, data: Omit<AdminDbQuestion, 'id'>) =>
    request<{ id: number; updated: true }>('PUT', `/admin/questions/${id}`, data),
  deleteQuestion: (id: number) =>
    request<void>('DELETE', `/admin/questions/${id}`),
  getQuestionsMeta: (subjectId?: string) =>
    request<{ total: number; withTopic: number }>('GET', `/admin/questions/meta${subjectId ? `?subject=${encodeURIComponent(subjectId)}` : ''}`),
  getAdminTopics: (subjectId?: string) =>
    request<DbTopic[]>('GET', `/admin/topics${subjectId ? `?subject=${encodeURIComponent(subjectId)}` : ''}`),
  bulkImportQuestions: (data: {
    subjectId?: string
    bankId?: string
    items: Array<{
      questionUz: string
      questionRu: string
      optionsUz: Record<string, string> | Array<{ id: string; text: string }>
      optionsRu: Record<string, string> | Array<{ id: string; text: string }>
      correctAnswer: string
      image?: string | null
      topicId?: number | null
    }>
  }) =>
    request<{ ok?: boolean; success?: boolean; count: number }>('POST', '/admin/questions/bulk-import', data, 90_000),

  // ── Promo codes ───────────────────────────────────────────────────────────
  redeemPromo: (code: string) =>
    request<{
      success: boolean
      type: string
      value: number
      premiumUntil: string | null
      tariff: 'free' | 'premium'
    }>('POST', '/promo/redeem', { code }),

  // ── Admin Promo Codes ─────────────────────────────────────────────────────
  getAdminPromoCodes: () =>
    request<{ codes: AdminPromoCode[] }>('GET', '/admin/promo-codes'),
  createAdminPromoCode: (data: { code: string; type?: string; value: number; maxUses?: number | null; expiresAt?: string | null }) =>
    request<AdminPromoCode>('POST', '/admin/promo-codes', data),
  toggleAdminPromoCode: (id: number, isActive: boolean) =>
    request<{ ok: boolean; id: number; isActive: boolean }>('PATCH', `/admin/promo-codes/${id}/toggle`, { isActive }),
  deleteAdminPromoCode: (id: number) =>
    request<{ ok: boolean; id: number }>('DELETE', `/admin/promo-codes/${id}`),

  // ── SMS marketing (opt-in) ─────────────────────────────────────────────────
  setSmsConsent: (userId: string, optIn: boolean) =>
    request<{ ok: true }>('PATCH', `/users/${uid(userId)}/sms-consent`, { optIn }),

  getSmsAudience: () =>
    request<{ optedIn: number }>('GET', '/admin/sms/audience'),
  createSmsCampaign: (data: { title: string; message: string }) =>
    request<{ ok: true; campaign: AdminSmsCampaign }>('POST', '/admin/sms/campaigns', data),
  getSmsCampaigns: () =>
    request<{ campaigns: AdminSmsCampaign[] }>('GET', '/admin/sms/campaigns'),
  sendSmsCampaignChunk: (id: number) =>
    request<{
      ok: true
      status: AdminSmsCampaign['status']
      batchSent: number
      batchFailed: number
      remaining: number
      campaign: AdminSmsCampaign
    }>('POST', `/admin/sms/campaigns/${id}/send`, {}),

  // ── Admin Stats & Users ───────────────────────────────────────────────────
  getAdminStats: () =>
    request<AdminStats>('GET', '/admin/stats'),
  searchAdminUsers: (query?: string) =>
    request<{ users: AdminUserItem[] }>('GET', `/admin/users${query ? `?query=${encodeURIComponent(query)}` : ''}`),
  grantAdminUserPremium: (userId: string, data: { tariff: 'free' | 'premium'; days?: number | null }) =>
    request<{ ok: boolean; user: { id: string; firstName: string; tariff: 'free' | 'premium'; premiumUntil: string | null } }>(
      'POST',
      `/admin/users/${userId}/grant-premium`,
      data,
    ),
  // ── Admin Broadcast (Ommaviy xabarnoma) ──────────────────────────────────
  getBroadcastPreviewCount: (target: 'all' | 'free' | 'premium' | 'inactive_7d' | 'active_today') =>
    request<{ target: string; count: number }>('POST', '/admin/broadcast/preview-count', { target }),
  sendBroadcast: (data: {
    target: 'all' | 'free' | 'premium' | 'inactive_7d' | 'active_today'
    text: string
    imageUrl?: string | null
    imageData?: string | null
    buttonText?: string | null
    buttonUrl?: string | null
    testTelegramId?: string | number | null
  }) =>
    request<{
      ok: boolean
      total: number
      sent: number
      blocked: number
      failed: number
      durationMs: number
    }>('POST', '/admin/broadcast', data, 90_000),

  // ── Admin TG Broadcast — CHUNKED kampaniya (M-5, resumable) ────────────
  createTgBroadcast: (data: {
    segment: 'all' | 'free' | 'premium' | 'inactive_7d' | 'active_today'
    message: string
    imageUrl?: string | null
    buttonText?: string | null
    buttonUrl?: string | null
  }) =>
    request<{ ok: boolean; broadcast: AdminTgBroadcast }>('POST', '/admin/tg-broadcasts', data),
  getTgBroadcasts: () =>
    request<{ broadcasts: AdminTgBroadcast[] }>('GET', '/admin/tg-broadcasts'),
  sendTgBroadcastChunk: (id: number) =>
    request<{ ok: boolean; status: string; batchSent: number; batchBlocked: number; batchFailed: number; remaining: number; broadcast: AdminTgBroadcast }>(
      'POST', `/admin/tg-broadcasts/${id}/dispatch`, {}, 60_000,
    ),

  generateAiQuestions: (data: {
    mode: 'custom_text' | 'topic'
    subjectId: string
    subjectName?: string
    promptText: string
    count?: number
    difficulty?: 'easy' | 'medium' | 'hard' | 'mixed'
    language?: 'uz' | 'ru' | 'both'
  }) =>
    request<{
      ok: boolean
      count: number
      questions: Array<{
        questionUz: string
        questionRu: string
        optionsUz: Array<{ id: string; text: string }>
        optionsRu: Array<{ id: string; text: string }>
        correctAnswer: string
        explanation?: string
      }>
    }>('POST', '/admin/ai/generate-questions', data, 90_000),
  // ── Payments & Orders (Click.uz / Payme) ─────────────────────────────────
  createPaymentOrder: (data: { plan: string; provider?: 'click' | 'payme'; promoCode?: string; returnUrl?: string }) =>
    request<{
      ok: boolean
      orderId: string
      amountUzs: number
      plan: string
      provider: string
      discountPercent: number
      paymentUrl: string
    }>('POST', '/payments/create-order', data),

  /** Chegirma promokodini tekshirish (to'lov sheet'i) — redeem EMAS. */
  checkPromoDiscount: (code: string) =>
    request<{ ok: boolean; type: string; code: string; discountPercent: number }>(
      'POST', '/promo/check', { code },
    ),

  /** Google Play Billing v8 — server-side purchase token verification & entitlement activation. */
  verifyGooglePlayPurchase: (data: { productId: string; purchaseToken: string; productType?: 'inapp' | 'subs' }) =>
    request<{ ok: true; status: 'activated' | 'duplicate'; plan: string; consume: boolean }>(
      'POST', '/payments/google-play/verify', data, 20_000,
    ),

  checkPaymentOrder: (orderId: string) =>
    request<{
      ok: boolean
      orderId: string
      itemType: 'subscription' | 'course'
      courseId: number | null
      status: 'pending' | 'completed' | 'cancelled' | 'failed'
      plan: string
      amountUzs: number
      provider: string
      updatedAt: string
    }>('GET', `/payments/check-order/${encodeURIComponent(orderId)}`),

  /** To'lovlar tarixi (Profil sheet'i) — joriy user'ning buyurtmalari, 50 tagacha */
  getPaymentHistory: () =>
    request<{ ok: boolean; rows: PaymentHistoryRow[] }>('GET', '/payments/history'),

  /** Yopiq guruhga taklif havolasi (dinamik bot invite link yoki fallback) */
  getClosedGroupInvite: (subjectId: string) =>
    request<{ ok: boolean; inviteLink: string }>('GET', `/payments/closed-group-invite?subjectId=${encodeURIComponent(subjectId)}`),

  // ── Jonli dars (Live) Faza 0 — jadval + xona + chat + davomat ────────
  createLiveRoom: (data: { subjectId: string; title: string; description?: string | null; scheduledAt?: string | null }) =>
    request<{ ok: true; room: import('../../../shared/live').LiveRoomPublic }>(
      'POST', '/live/rooms', data,
    ),
  listLiveRooms: (opts?: { subject?: string; status?: 'scheduled' | 'live' | 'ended'; limit?: number }) => {
    const p = new URLSearchParams()
    if (opts?.subject) p.set('subject', opts.subject)
    if (opts?.status) p.set('status', opts.status)
    if (opts?.limit) p.set('limit', String(opts.limit))
    const qs = p.toString()
    return request<{
      ok: true
      mediaEnabled: boolean
      recordingEnabled: boolean
      rooms: import('../../../shared/live').LiveRoomPublic[]
    }>('GET', `/live/rooms${qs ? `?${qs}` : ''}`)
  },
  getLiveRoom: (id: number) =>
    request<{ ok: true; mediaEnabled: boolean; recordingEnabled: boolean; recordingActive: boolean; recordingStatus: 'starting' | 'started' | 'stopping' | null; room: import('../../../shared/live').LiveRoomPublic }>(
      'GET', `/live/rooms/${id}`,
    ),
  archiveLiveRoom: (id: number) =>
    request<{ ok: true }>('DELETE', `/live/rooms/${id}`, undefined, 20_000),
  joinLiveRoom: (id: number) =>
    request<{
      ok: true; role: 'teacher' | 'student'; canSpeak: boolean
      capabilities: import('../../../shared/live').LiveCapabilities
      roomName: string; token: string
      expiresIn: number; mediaEnabled: boolean; mediaUrl: string | null
      livekitToken: string | null
    }>('POST', `/live/rooms/${id}/join`, {}, 20_000),
  getLiveMe: (id: number) =>
    request<{ ok: true; me: import('../../../shared/live').LiveMeState }>(
      'GET', `/live/rooms/${id}/me`,
    ),
  leaveLiveRoom: (id: number) =>
    request<{ ok: true }>('POST', `/live/rooms/${id}/leave`, {}),
  listLiveParticipants: (id: number) =>
    request<{ ok: true; participants: { userId: string; userName: string | null; role: string; canSpeak: boolean; joinedAt: string }[] }>(
      'GET', `/live/rooms/${id}/participants`,
    ),
  raiseLiveHand: (id: number) =>
    request<{ ok: true; status: 'pending' | 'approved' }>('POST', `/live/rooms/${id}/raise`, {}),
  lowerLiveHand: (id: number) =>
    request<{ ok: true }>('DELETE', `/live/rooms/${id}/raise`),
  listLiveHands: (id: number, pendingOnly = true) =>
    request<{ ok: true; hands: { userId: string; userName: string | null; status: string; createdAt: string }[] }>(
      'GET', `/live/rooms/${id}/hands${pendingOnly ? '' : '?pendingOnly=false'}`,
    ),
  approveLiveHand: (id: number, targetUserId: string) =>
    request<{ ok: true; status: string }>('POST', `/live/rooms/${id}/hands/${encodeURIComponent(targetUserId)}/approve`, {}),
  rejectLiveHand: (id: number, targetUserId: string) =>
    request<{ ok: true; status: string }>('POST', `/live/rooms/${id}/hands/${encodeURIComponent(targetUserId)}/reject`, {}),
  revokeLiveHand: (id: number, targetUserId: string) =>
    request<{ ok: true; status: string }>('POST', `/live/rooms/${id}/participants/${encodeURIComponent(targetUserId)}/revoke`, {}),
  listLiveMessages: (id: number, after = 0, limit = 50) =>
    request<{ ok: true; messages: import('../../../shared/live').LiveMessagePublic[] }>(
      'GET', `/live/rooms/${id}/messages?after=${after}&limit=${limit}`,
    ),
  postLiveMessage: (id: number, body: string) =>
    request<{ ok: true; message: import('../../../shared/live').LiveMessagePublic }>(
      'POST', `/live/rooms/${id}/messages`, { body },
    ),
  startLiveRoom: (id: number) =>
    request<{ ok: true; room: import('../../../shared/live').LiveRoomPublic | null }>(
      'POST', `/live/rooms/${id}/start`, {}, 20_000,
    ),
  endLiveRoom: (id: number) =>
    request<{ ok: true; room: import('../../../shared/live').LiveRoomPublic | null }>(
      'POST', `/live/rooms/${id}/end`, {}, 20_000,
    ),
  startLiveRecording: (id: number) =>
    request<{ ok: true; egressId: string }>('POST', `/live/rooms/${id}/record/start`, {}, 20_000),
  stopLiveRecording: (id: number) =>
    request<{ ok: true; egressId: string }>('POST', `/live/rooms/${id}/record/stop`, {}, 20_000),
  reconcileLiveRecording: (id: number) =>
    request<{ ok: true; status: string | null }>('POST', `/live/rooms/${id}/record/reconcile`, {}, 20_000),
  listLiveRecordings: () =>
    request<{ ok: true; recordings: import('../../../shared/live').LiveRecordingPublic[] }>(
      'GET', '/live/recordings',
    ),
  /** Cloud diagnostika (faqat teacher): xonadagi jonli ishtirokchilar + tracklar */
  getLiveCloudHealth: (id: number) =>
    request<{
      ok: true; roomName: string
      participants: { identity: string; name: string; audioTracks: number; audioMuted: boolean; videoTracks: number; joinedAt: string }[]
    }>('GET', `/live/rooms/${id}/cloud-health`),

  // ── Onboarding Profile (Brilliant 1:1 Welcome) ──────────────────────────
  getOnboardingProfile: (userId: string) =>
    request<OnboardingProfileResponse>('GET', `/users/${encodeURIComponent(userId)}/onboarding`),
  saveOnboardingProfile: (userId: string, data: OnboardingProfileInput) =>
    request<OnboardingProfileSaveResponse>('PUT', `/users/${encodeURIComponent(userId)}/onboarding`, data),

  // ── Reviews ─────────────────────────────────────────────────────────────
  getReviews: (params?: { subjectId?: string; rating?: number; limit?: number; offset?: number }) => {
    const qs = new URLSearchParams()
    if (params?.subjectId) qs.set('subjectId', params.subjectId)
    if (params?.rating) qs.set('rating', String(params.rating))
    if (params?.limit) qs.set('limit', String(params.limit))
    if (params?.offset) qs.set('offset', String(params.offset))
    const qStr = qs.toString()
    return request<ReviewsResponse>('GET', `/reviews${qStr ? `?${qStr}` : ''}`)
  },
  createReview: (data: { subjectId?: string; rating: number; title: string; comment: string }) =>
    request<{ ok: boolean; review: ReviewItem }>('POST', '/reviews', data),
  toggleHelpfulReview: (id: number) =>
    request<{ ok: boolean; liked: boolean }>('POST', `/reviews/${id}/helpful`),

  // ── Courses & Video Lessons (Universal E-Learning) ───────────────────────
  getCourses: (subject?: string) => {
    const qs = subject ? `?subject=${encodeURIComponent(subject)}` : ''
    return requestPublic<CourseSummaryItem[]>(`/courses${qs}`)
  },
  getCourseDetail: (slug: string) =>
    requestPublic<CourseDetailItem>(`/courses/${encodeURIComponent(slug)}`),
  getMyCourses: () =>
    request<MyCoursesResponse>('GET', '/me/courses'),
  getCourseLessonAccess: (slug: string, lessonId: number) =>
    request<CourseLessonAccessResponse>('GET', `/me/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/access`),
  saveCourseLessonProgress: (lessonId: number, data: { watchedSec: number; completed?: boolean }) =>
    request<CourseLessonProgressItem>('PUT', `/me/courses/lessons/${lessonId}/progress`, data),
  getInteractiveLesson: (slug: string, lessonId: number) =>
    request<{
      lessonId: number
      lesson: AiCourseLessonPublic
      grading: AiCourseGrading | null
    }>('GET', `/me/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/interactive`),
  completeInteractiveLesson: (slug: string, lessonId: number, data: {
    answers: AiCourseAnswers
    clientToken: string
  }) =>
    request<{
      ok: true
      duplicate: boolean
      grading: AiCourseGrading
      coinsAwarded: number
      balance: number
    }>('POST', `/me/courses/${encodeURIComponent(slug)}/lessons/${lessonId}/interactive/complete`, data),
  createCourseOrder: (data: {
    courseSlug: string
    provider: 'click' | 'payme'
    returnUrl?: string
    promoCode?: string
  }) =>
    request<CreateCourseOrderResponse>('POST', '/payments/create-course-order', data),

  // ── Admin Courses CMS ────────────────────────────────────────────────────
  adminListCourses: () =>
    request<AdminCourseItem[]>('GET', '/admin/courses'),
  adminCreateCourse: (data: {
    slug: string
    subjectId?: string | null
    titleUz: string
    titleRu: string
    subtitleUz?: string
    subtitleRu?: string
    coverUrl?: string | null
    instructorName?: string
    accessMode: CourseAccessMode
    priceUzs: number
    priceStars?: number
    googlePlayProductId?: string | null
    status?: 'draft' | 'published'
    sortOrder?: number
  }) =>
    request<AdminCourseItem>('POST', '/admin/courses', data),
  adminUpdateCourse: (id: number, data: Partial<AdminCourseItem>) =>
    request<AdminCourseItem>('PATCH', `/admin/courses/${id}`, data),
  adminDeleteCourse: (id: number) =>
    request<{ ok: true }>('DELETE', `/admin/courses/${id}`),
  adminGetCourseStructure: (id: number) =>
    request<AdminCourseStructure>('GET', `/admin/courses/${id}/structure`),
  adminCreateCourseModule: (courseId: number, data: { titleUz: string; titleRu: string; sortOrder?: number }) =>
    request<{ id: number; courseId: number; titleUz: string; titleRu: string; sortOrder: number }>('POST', `/admin/courses/${courseId}/modules`, data),
  adminUpdateCourseModule: (moduleId: number, data: { titleUz?: string; titleRu?: string; sortOrder?: number }) =>
    request<{ id: number; courseId: number; titleUz: string; titleRu: string; sortOrder: number }>('PATCH', `/admin/courses/modules/${moduleId}`, data),
  adminDeleteCourseModule: (moduleId: number) =>
    request<{ ok: true }>('DELETE', `/admin/courses/modules/${moduleId}`),
  adminCreateCourseLesson: (
    moduleId: number,
    data: {
      titleUz: string
      titleRu: string
      lessonType: CourseLessonType
      isFreePreview?: boolean
      durationSec?: number
      videoProvider?: 'bunny' | 'cloudflare' | 'r2' | 'youtube' | null
      videoProviderId?: string | null
      interactiveRef?: string | null
      quizTopicId?: number | null
      sortOrder?: number
    },
  ) =>
    request<AdminCourseLessonItem>('POST', `/admin/courses/modules/${moduleId}/lessons`, data),
  adminUpdateCourseLesson: (
    lessonId: number,
    data: Partial<{
      titleUz: string
      titleRu: string
      lessonType: CourseLessonType
      isFreePreview: boolean
      durationSec: number
      videoProvider: 'bunny' | 'cloudflare' | 'r2' | 'youtube' | null
      videoProviderId: string | null
      interactiveRef: string | null
      quizTopicId: number | null
      liveRoomId: number | null
      sortOrder: number
    }>,
  ) =>
    request<AdminCourseLessonItem>('PATCH', `/admin/courses/lessons/${lessonId}`, data),
  adminDeleteCourseLesson: (lessonId: number) =>
    request<{ ok: true }>('DELETE', `/admin/courses/lessons/${lessonId}`),
  adminAttachLiveReplay: (moduleId: number, data: { liveRoomId: number; titleUz?: string; titleRu?: string; isFreePreview?: boolean; durationSec?: number; sortOrder?: number }) =>
    request<AdminCourseLessonItem>('POST', `/admin/courses/modules/${moduleId}/attach-live-replay`, data),
  adminGrantCourseAccess: (courseId: number, data: { userId: string; days?: number | null }) =>
    request<{ ok: true; entitlement: CourseEntitlementItem }>('POST', `/admin/courses/${courseId}/grant`, data),
}

export interface ReviewUser {
  id: string
  firstName: string
  lastName: string | null
  photoUrl: string | null
  avatarFrame: string | null
}

export interface ReviewItem {
  id: number
  rating: number
  title: string
  comment: string
  subjectId: string | null
  helpfulCount: number
  createdAt: string
  flag?: string
  location?: string
  appVersion?: string
  user: ReviewUser
}

export interface ReviewSummary {
  average: number
  total: number
  distribution: Record<number, number>
}

export interface ReviewsResponse {
  ok: boolean
  reviews: ReviewItem[]
  summary: ReviewSummary
  likedIds: number[]
}

export interface PaymentHistoryRow {
  orderId: string
  plan: string
  amountUzs: number
  provider: 'click' | 'payme'
  status: 'pending' | 'completed' | 'cancelled' | 'failed'
  createdAt: string
}

export interface AdminPromoCode {
  id: number
  code: string
  type: string
  value: number
  maxUses: number | null
  usedCount: number
  expiresAt: string | null
  isActive: boolean
  createdAt: string
}

export interface AdminSmsCampaign {
  id: number
  title: string
  message: string
  status: 'draft' | 'sending' | 'sent'
  targetCount: number
  sentCount: number
  failedCount: number
  createdAt: string
  finishedAt: string | null
}

export interface AdminTgBroadcast {
  id: number
  segment: string
  message: string
  imageUrl: string | null
  buttonText: string | null
  buttonUrl: string | null
  status: 'draft' | 'sending' | 'sent'
  targetCount: number
  sentCount: number
  blockedCount: number
  failedCount: number
  createdAt: string
  finishedAt: string | null
}

export interface AdminStats {
  totalUsers: number
  premiumUsers: number
  todayActiveUsers: number
  totalQuestions: number
  totalAnswered: number
  totalPromoCodes: number
}

export interface AdminUserItem {
  id: string
  firstName: string
  lastName: string | null
  username: string | null
  photoUrl: string | null
  phone: string | null
  tariff: 'free' | 'premium'
  premiumUntil: string | null
  isAdmin: boolean
  createdAt: string
  answered: number
  correct: number
  league: string | null
}

/** POST /result javobi — SERVER tekshiruvi (client endi to'g'ri javobni bilmaydi). */
export interface ResultResponse {
  ok: true
  /** duplicate'da null — faqat yangi (hisoblangan) javobda boolean */
  correct: boolean | null
  /** Post-answer reveal — FAQAT yangi javobda; duplicate replay'da null */
  correctAnswer: string | null
  /** Idempotent duplicate bo'lsa null (counterlar qayta yozilmagan) */
  dailyStreak: number | null
  /** Shu clientToken allaqachon qabul qilingan */
  duplicate?: boolean
  /** #40: shu javob uchun mint bo'lgan tangalar (0/1) — faqat yangi javobda */
  coinsEarned?: number
  /** #40: mint'dan keyingi server balansi (wrong javobda null) */
  coinBalance?: number | null
  /** Seriya Zaryadi (Brilliant 1:1): shu javob zaryad bilan saqlandi / +1 zaryad olindi */
  chargeSaved?: boolean
  chargeEarned?: boolean
  streakCharges?: number
  /** Umrbod XP (server hisobi) va shu javobda berilgani */
  xp?: number | null
  xpEarned?: number
}

/** Do'kon xaridi javobi (#40) */
export interface PurchaseResponse {
  ok: true
  /** Idempotent retry (xuddi shu purchaseId) — double-debit YO'Q */
  duplicate: boolean
  /** Xariddan keyingi balans */
  balance: number
  /** premium-days consumable uchun yangilangan muddat */
  premiumUntil: string | null
}

/** Coin tranzaksiyasi (tarix ko'rinishi) */
export interface CoinTransactionRow {
  delta: number
  reason: string
  refId: string
  createdAt: string
}

/** Merch katalog itemi — server hisoblagan stock + user holati (#40 Faza 3) */
export interface MerchCatalogItem {
  id: string
  price: number
  remaining: number
  alreadyOwned: boolean
}

/** Merch buyurtma qatori */
export interface MerchOrderRow {
  id: number
  itemId: string
  pricePaid: number
  status: 'new' | 'contacted' | 'delivered' | 'cancelled'
  createdAt: string
}

/** Admin merch buyurtma qatori (user ismi bilan) */
export interface AdminMerchOrderRow {
  id: number
  user_id: string
  first_name: string
  item_id: string
  full_name: string
  phone: string
  note: string | null
  price_paid: number
  status: string
  created_at: string
}

export interface DailyState {  record: { date: string; subjectId: string; answered: number; correct: number } | null
  dailyStreak: number
  streakCharges?: number
}

export interface DailyHistoryRow {
  date:      string
  subjectId: string
  answered:  number
  correct:   number
  fixed:     number
}

export interface DailyHistory {
  rows:           DailyHistoryRow[]
  dailyStreak:    number
  bestStreak:     number
  streakCharges?: number
}

/** AI Kunlik Test — /today ro'yxat elementi (javob kalitlarisiz meta) */
export interface AiTestTodayItem {
  id: number
  slot: number
  title: string
  taskCount: number
  premiumRequired: boolean
  attempted: boolean
  scoreCorrect: number | null
  essayScore: number | null
  coinsAwarded: number | null
}

export interface AchievementStats {
  totalCorrect:  number
  totalAnswered: number
  octagonWins:   number
  bestStreak:    number
  totalFixed:    number
  subjectAccuracy: { subjectId: string; answered: number; accuracy: number }[]
  allPassed80:   boolean
}

export interface WeeklyEntry {
  rank:   number
  userId: string
  name:   string
  score:  number
  league: string
  isYou:  boolean
  /** Global avatar manbalari (avatarSrcFor bilan ishlating) */
  photoUrl?:        string | null
  hasCustomAvatar?: boolean
  /** Joriy avatar ramkasi id (avatar-frames config) — do'kon kosmetikasi */
  avatarFrame?:     string | null
}

export interface LeagueWeekly {
  entries:   WeeklyEntry[]
  myLeague:  string | null
  weekStart: string
}

export interface LeaderboardEntry {
  rank:   number
  userId: string
  name:   string
  score:  number
  streak: number
  isYou:  boolean
  photoUrl?:        string | null
  hasCustomAvatar?: boolean
  avatarFrame?:     string | null
}

/** Duel (Oktagon) reytingi qatori — score = davr ichidagi g'alabalar soni */
export interface DuelLeaderboardEntry extends LeaderboardEntry {
  wins:   number
  losses: number
  draws:  number
  /** Butun foiz (0..100) */
  winRate: number
}

/** Chempionlar tarixi (#47) — bitta davr g'olibi */
export interface TournamentWinner {
  rank:      number
  userId:    string
  name:      string
  score:     number
  league:    string
  prizeDays: number
  isYou:     boolean
  photoUrl?:        string | null
  hasCustomAvatar?: boolean
  avatarFrame?:     string | null
}

/** Bitta haftalik davr + uning podium g'oliblari (rank tartibida) */
export interface TournamentSeason {
  periodKey: string   // 'YYYY-MM-DD' — hafta dushanbasi
  winners:   TournamentWinner[]
}

export type CourseAccessMode = 'free' | 'pro' | 'paid' | 'pro_or_paid'
export type CourseLessonType = 'video' | 'interactive' | 'quiz' | 'live_replay'

export interface OnboardingProfileInput {
  persona?: 'learner' | 'parent_teacher'
  parentRole?: 'parent' | 'homeschool' | 'teacher' | 'self'
  subject: string
  motivation: string
  subGoal?: string
  voiceStyle: 'melodic' | 'deep'
  voiceEnabled: boolean
  age: number | null
  level: string
  customGoal: string
  diagnostics: Record<string, 'no' | 'maybe' | 'yes'>
  dailyGoalMinutes?: 10 | 20 | 30 | 60
  studyRoutine?: 'morning' | 'afternoon' | 'night' | 'other'
  notificationsAllowed?: boolean
}

export interface OnboardingProfileRecord extends OnboardingProfileInput {
  recommendedLevel: 'beginner' | 'intermediate' | 'advanced'
}

export interface OnboardingProfileResponse {
  profile: OnboardingProfileRecord | null
  completedAt: string | null
}

export interface OnboardingProfileSaveResponse {
  ok: true
  profile: OnboardingProfileRecord
  completedAt: string
}

export interface CourseSummaryItem {
  id: number
  slug: string
  subjectId: string | null
  titleUz: string
  titleRu: string
  subtitleUz: string
  subtitleRu: string
  coverUrl: string | null
  instructorName: string
  accessMode: CourseAccessMode
  priceUzs: number
  priceStars: number
  googlePlayProductId: string | null
  sortOrder: number
}

export interface CourseLessonItem {
  id: number
  moduleId: number
  titleUz: string
  titleRu: string
  lessonType: CourseLessonType
  isFreePreview: boolean
  durationSec: number
  sortOrder: number
}

export interface CourseModuleItem {
  id: number
  titleUz: string
  titleRu: string
  sortOrder: number
  lessons: CourseLessonItem[]
}

export interface CourseDetailItem extends CourseSummaryItem {
  modules: CourseModuleItem[]
}

export interface CourseEntitlementItem {
  courseId: number
  source: string
  grantedAt: string
  expiresAt: string | null
}

export interface CourseLessonProgressItem {
  lessonId: number
  watchedSec: number
  completedAt: string | null
  updatedAt: string
}

export interface MyCoursesResponse {
  hasPro: boolean
  entitlements: CourseEntitlementItem[]
  progress: CourseLessonProgressItem[]
}

export interface CourseLessonAccessResponse {
  granted: true
  courseId: number
  lessonId: number
  lessonType: CourseLessonType
  durationSec: number
  interactiveRef: string | null
  quizTopicId: number | null
  liveRoomId: number | null
  videoReady: boolean
  playback: { hlsUrl: string; expiresAt: string } | null
}

export interface CreateCourseOrderResponse {
  ok: true
  orderId: string
  itemType: 'course'
  courseId: number
  courseSlug: string
  amountUzs: number
  provider: 'click' | 'payme'
  discountPercent: number
  paymentUrl: string
}

export interface AdminCourseItem extends CourseSummaryItem {
  status: 'draft' | 'published'
}

export interface AdminCourseLessonItem extends CourseLessonItem {
  videoProvider: 'bunny' | 'cloudflare' | 'r2' | 'youtube' | null
  videoProviderId: string | null
  interactiveRef: string | null
  quizTopicId: number | null
  liveRoomId: number | null
}

export interface AdminCourseStructure extends AdminCourseItem {
  modules: {
    id: number
    courseId: number
    titleUz: string
    titleRu: string
    sortOrder: number
    lessons: AdminCourseLessonItem[]
  }[]
}


