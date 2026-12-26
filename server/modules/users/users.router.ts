/**
 * Users router — HTTP handlers only.
 * All business logic lives in users.service.ts.
 */

import { Router }                                    from 'express'
import { z }                                         from 'zod'
import { wrap, AppError }                            from '../../middleware/error-handler'
import { validate }                                  from '../../middleware/validate'
import { requireSelf }                               from '../../middleware/auth'
import { dbRateLimit }                               from '../../middleware/db-rate-limiter'
import { identityKey } from '../../middleware/rate-limiter'
import { parseUserId }                               from '../../utils/parse'
import { usersService, InitInputSchema, PhoneSchema, AvatarUploadSchema, DeleteAccountSchema, OnboardingProfileSchema, AVATAR_DATA_URL_RE, toApiUser, toApiProgress, toApiSettings } from './users.service'
import { issueSession } from '../auth/session-issuer'
import { referralsRepository }                       from './users.repository'
import { REFERRAL_REWARD_DAYS, REFERRAL_MAX_REWARDED } from './referral.constants'
import { progressRepository }                        from '../progress/progress.repository'
import { settingsRepository }                        from '../settings/settings.repository'
import { savedRepository }                           from '../saved/saved.repository'
import { coinsRepository }                           from '../coins/coins.repository'
import { usersRepository }                           from './users.repository'

const router = Router()

// Route-level guard'lar (audit #17): global telegramAuth USER_SEGMENTS
// tekshiruvi bilan bir xil natija, lekin daily/achievements'dagi patternga
// mos — explicit, global allowlist desyncidan mustaqil. `/avatar/:userId`
// (GET, public global o'qish) QASDDAN bu ro'yxatda YO'Q.
router.use('/profile/:userId', requireSelf)
router.use('/referrals/:userId', requireSelf)
router.use('/users/:userId', requireSelf)

// POST /api/init
router.post(
  '/init',
  validate({ body: InitInputSchema }),
  wrap(async (req, res) => {
    const profile = await usersService.init(req.body)
    // initData→Bearer exchange (v2): initData FAQAT bootstrap credential.
    // Bearer sessiyasi YO'Q (yangi boot/revoke) bo'lsa — 30-kunlik opaque
    // token chiqariladi; client keyingi BARCHA so'rovni Bearer bilan yuboradi
    // (initData staleness endi faqat shu bir martalik bootstrap'ga tegishli).
    // Bearer valid kelgan bo'lsa (req.sessionToken — middleware resolve qilgan)
    // yangi sessiya yaratilMAYDI: har boot'da sessions jadvali shishmasligi uchun.
    const sessionToken = (req as { sessionToken?: string }).sessionToken
      ? undefined
      : await issueSession(String((req.body as { id: unknown }).id), 'telegram')
    res.json(sessionToken ? { ...profile, sessionToken } : profile)
  }),
)

// GET /api/profile/:userId
router.get(
  '/profile/:userId',
  wrap(async (req, res) => {
    const uid = parseUserId(req.params['userId'])
    if (!uid) throw new AppError(400, 'Invalid userId')

    const [user, prog, sett, saved, solvedKeys, economy] = await Promise.all([
      usersRepository.findById(uid),
      progressRepository.findByUserId(uid),
      settingsRepository.findByUserId(uid),
      savedRepository.findByUserId(uid),
      progressRepository.listSolvedKeys(uid),   // P2: jsonb o'rniga jadval
      coinsRepository.getEconomyState(uid),     // #40: balans + egalik
    ])

    if (!user) throw new AppError(404, 'User not found')
    // prog/sett missing means /init was never called — treat same as user not found
    if (!prog || !sett) throw new AppError(404, 'User profile incomplete — call /init first')

    res.json({
      user:           toApiUser(user, economy),
      progress:       toApiProgress(prog, solvedKeys),
      settings:       toApiSettings(sett),
      savedQuestions: saved,
    })
  }),
)

// PATCH /api/users/:userId/phone — OTP (SMS kod) MAJBURIY (H-2 audit).
// Client oqimi: POST /auth/otp/request {phone} → kod SMS'da → PATCH {phone, otp}.
router.patch(
  '/users/:userId/phone',
  validate({ body: PhoneSchema }),
  wrap(async (req, res) => {
    const uid = parseUserId(req.params['userId'])
    if (!uid) throw new AppError(400, 'Invalid userId')

    const { phone, otp } = req.body as z.infer<typeof PhoneSchema>
    await usersService.updatePhone(uid, phone, otp)
    res.json({ ok: true })
  }),
)

// GET /api/users/:userId/phone — telefon-ulash holati (FAQAT o'zi — requireSelf
// yuqorida). Mini App requestContact fast-path'ida client shu endpoint'ni
// bir necha soniya poll qiladi: Telegram bot chat'iga imzolangan contact
// xabarini yuboradi → bot handler users.phone'ni yozadi → client ko'radi.
// SMS OTP fallback shu poll muddati tugaganda ochiladi.
router.get(
  '/users/:userId/phone',
  wrap(async (req, res) => {
    const uid = parseUserId(req.params['userId'])
    if (!uid) throw new AppError(400, 'Invalid userId')

    const user = await usersRepository.findById(uid)
    if (!user) throw new AppError(404, 'User not found')
    res.set('Cache-Control', 'private, no-store')   // PII — keshlanmaydi
    res.json({ phone: user.phone ?? null })
  }),
)

// GET /api/referrals/:userId — referal statistikasi (Profil kartasi)
router.get(
  '/referrals/:userId',
  wrap(async (req, res) => {
    const uid = parseUserId(req.params['userId'])
    if (!uid) throw new AppError(400, 'Invalid userId')

    const stats = await referralsRepository.getStats(uid)
    res.json({
      ...stats,
      rewardDays: REFERRAL_REWARD_DAYS,
      cap:        REFERRAL_MAX_REWARDED,
    })
  }),
)

// PATCH /api/users/:userId/sms-consent — SMS marketing roziligi (opt-in/out).
// Telefon ulash ≠ rozilik: user O'ZI yoqadi/o'chiradi; kampaniyalar FAQAT
// sms_opt_in=TRUE userlarga ketadi.
router.patch(
  '/users/:userId/sms-consent',
  validate({ body: z.object({ optIn: z.boolean() }) }),
  wrap(async (req, res) => {
    const uid = parseUserId(req.params['userId'])
    if (!uid) throw new AppError(400, 'Invalid userId')

    const ok = await usersRepository.setSmsOptIn(uid, (req.body as { optIn: boolean }).optIn)
    if (!ok) throw new AppError(404, 'User not found')
    res.json({ ok: true })
  }),
)

// POST /api/users/:userId/trial — 3 kunlik bepul Premium trial (FAQAT 1 marta)
router.post(
  '/users/:userId/trial',
  wrap(async (req, res) => {
    const uid = parseUserId(req.params['userId'])
    if (!uid) throw new AppError(400, 'Invalid userId')

    const result = await usersService.startTrial(uid)
    res.json(result)
  }),
)

const deleteAccountLimiter = dbRateLimit({
  maxPerMinute: 3,
  bucket: 'account:delete',
  keyFn: identityKey,
})

// DELETE /api/users/:userId — hisob va shaxsiy ma'lumotlarni o'chirish
// (FAQAT o'zi — requireSelf yuqorida router.use('/users/:userId', ...) bilan).
router.delete(
  '/users/:userId',
  deleteAccountLimiter,
  validate({ body: DeleteAccountSchema }),
  wrap(async (req, res) => {
    const uid = parseUserId(req.params['userId'])
    if (!uid) throw new AppError(400, 'Invalid userId')

    const result = await usersService.deleteAccount(uid)
    res.set('Cache-Control', 'private, no-store')
    res.json(result)
  }),
)

// ── AVATAR — qo'lda yuklangan profil rasmi (global ko'rsatish) ───────────────

// Yuklash brute-force/spam himoyasi (coins kabi): user boshiga 10/min.
const avatarUploadLimiter = dbRateLimit({
  maxPerMinute: 10,
  bucket: 'avatar:upload',
  keyFn: identityKey,
})

// PUT /api/users/:userId/avatar — custom avatar yuklash (FAQAT o'zi —
// requireSelf yuqorida router.use('/users/:userId', ...) orqali qo'llanadi).
router.put(
  '/users/:userId/avatar',
  avatarUploadLimiter,
  validate({ body: AvatarUploadSchema }),
  wrap(async (req, res) => {
    const uid = parseUserId(req.params['userId'])
    if (!uid) throw new AppError(400, 'Invalid userId')
    const { image } = req.body as z.infer<typeof AvatarUploadSchema>
    const result = await usersService.updateAvatar(uid, image)
    res.json({ ok: true, ...result })
  }),
)

// GET /api/users/:userId/onboarding — shaxsiylashtirilgan onboarding profili
router.get(
  '/users/:userId/onboarding',
  wrap(async (req, res) => {
    const uid = parseUserId(req.params['userId'])
    if (!uid) throw new AppError(400, 'Invalid userId')
    const data = await usersService.getOnboardingProfile(uid)
    res.set('Cache-Control', 'private, no-store')
    res.json(data)
  }),
)

// PUT /api/users/:userId/onboarding — welcome oqimi javoblarini saqlash
router.put(
  '/users/:userId/onboarding',
  validate({ body: OnboardingProfileSchema }),
  wrap(async (req, res) => {
    const uid = parseUserId(req.params['userId'])
    if (!uid) throw new AppError(400, 'Invalid userId')
    const saved = await usersService.saveOnboardingProfile(
      uid,
      req.body as z.infer<typeof OnboardingProfileSchema>,
    )
    res.set('Cache-Control', 'private, no-store')
    res.json({ ok: true, ...saved })
  }),
)

// DELETE /api/users/:userId/avatar — avatar o'chirish (FAQAT o'zi —
// requireSelf yuqorida router.use('/users/:userId', ...) orqali qo'llanadi).
router.delete(
  '/users/:userId/avatar',
  avatarUploadLimiter,
  wrap(async (req, res) => {
    const uid = parseUserId(req.params['userId'])
    if (!uid) throw new AppError(400, 'Invalid userId')
    await usersService.updateAvatar(uid, null)
    res.json({ ok: true })
  }),
)

// GET /api/avatar/:userId — GLOBAL o'qish (leaderboard/duel). PUBLIC_GET'da —
// Cloudflare CDN URL mavjud bo'lsa 307 redirect beradi; legacy base64 bo'lsa binary qaytaradi.
router.get(
  '/avatar/:userId',
  wrap(async (req, res) => {
    const uid = parseUserId(req.params['userId'])
    if (!uid) throw new AppError(400, 'Invalid userId')
    const avatar = await usersService.getAvatar(uid)
    if (!avatar) {
      throw new AppError(404, 'Avatar not found')
    }

    // Cloudflare CDN URL (307 redirect — CDN keshi to'g'ridan-to'g'ri ishlaydi)
    if (avatar.startsWith('http://') || avatar.startsWith('https://')) {
      res.set({
        'Location': avatar,
        'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
      })
      res.status(307).end()
      return
    }

    // Legacy base64 data URL
    const match = AVATAR_DATA_URL_RE.exec(avatar)
    if (!match) {
      throw new AppError(404, 'Avatar not found')
    }
    const buf = Buffer.from(avatar.slice(avatar.indexOf(',') + 1), 'base64')
    res.set({
      'Content-Type': `image/${match[1]}`,
      'Cache-Control': 'public, max-age=600, s-maxage=3600, stale-while-revalidate=86400',
    })
    res.send(buf)
  }),
)

export default router
