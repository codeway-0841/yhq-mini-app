/**
 * Dashboard, Profil, Intizom, Statistika va Kurslarning persistent SWR keshlari.
 *
 * 0ms da oxirgi saqlangan haqiqiy raqamlar/kartalar chiziladi (sakrash va 0 -> N
 * miltillashi yo'q), 2.5s ko'k splash oynasi ichida esa server bilan parallel
 * yangilanadi (`prefetchWarmBoot`). Akkaunt almashganda `invalidateDashboardCaches`
 * va `invalidateAllPersistedCaches` barcha yozuvlarni atomik tozalaydi.
 */

import {
  api,
  type CourseSummaryItem,
  type DailyHistory,
  type LearningSummaryAggregate,
  type MyCoursesResponse,
} from '../api'
import { ACHIEVEMENTS, getBadgeUrl, sortAchievementsByPriority } from '../config/achievements'
import { resolveCdnUrl } from '../config/cdn'
import { fetchAchievements } from './achievements-cache'
import { leaderboardPageCaches } from './leaderboard-cache'
import { createTtlCache, type TtlCache } from './ttl-cache'

const WEEK_MS = 7 * 24 * 3600_000

export type BossState = Awaited<ReturnType<typeof api.getBossState>>

export const bossCache = createTtlCache<BossState>(60_000, {
  persistKey: 'boss-state',
  maxAgeMs:   24 * 3600_000,
})

export function normalizeBossState(r: unknown): BossState | null {
  if (!r || typeof r !== 'object') return null
  const s = r as Record<string, unknown>
  if (typeof s.hpTotal !== 'number' || typeof s.totalDamage !== 'number') return null
  if (typeof s.bossKey !== 'string' || typeof s.periodKey !== 'string') return null
  if (typeof s.status !== 'string' || !Array.isArray(s.top)) return null
  return s as unknown as BossState
}

export const fetchBossState = () =>
  bossCache.fetch(async () => {
    const s = normalizeBossState(await api.getBossState())
    if (!s) throw new Error('boss_malformed')
    return s
  })

// ── 1) Learning summary (Bosh sahifa ProgressCard foizi) ────────────────────
const summaryCaches = new Map<string, TtlCache<LearningSummaryAggregate>>()

function getLearningSummaryCache(subjectId: string): TtlCache<LearningSummaryAggregate> {
  let c = summaryCaches.get(subjectId)
  if (!c) {
    c = createTtlCache<LearningSummaryAggregate>(30_000, {
      persistKey: `learning-summary:${subjectId}`,
      maxAgeMs:   WEEK_MS,
    })
    summaryCaches.set(subjectId, c)
  }
  return c
}

export function peekLearningSummary(subjectId: string): LearningSummaryAggregate | null {
  return getLearningSummaryCache(subjectId).peek()
}

export function fetchLearningSummary(subjectId: string): Promise<LearningSummaryAggregate> {
  const c = getLearningSummaryCache(subjectId)
  if (c.isFresh()) return Promise.resolve(c.peek()!)
  return c.fetch(() => api.getLearningSummary(subjectId))
}

// ── 2) Video kurslar preview & katalog (Bosh sahifa + Kurslar sahifasi) ────
export interface CoursesPreviewSnapshot {
  courses: CourseSummaryItem[]
  myData: MyCoursesResponse | null
}

const coursesCaches = new Map<string, TtlCache<CoursesPreviewSnapshot>>()
const catalogCaches = new Map<string, TtlCache<CoursesPreviewSnapshot>>()

function getCoursesPreviewCache(subjectId: string): TtlCache<CoursesPreviewSnapshot> {
  let c = coursesCaches.get(subjectId)
  if (!c) {
    c = createTtlCache<CoursesPreviewSnapshot>(120_000, {
      persistKey: `courses-preview:${subjectId}`,
      maxAgeMs:   WEEK_MS,
    })
    coursesCaches.set(subjectId, c)
  }
  return c
}

export function peekCoursesPreview(subjectId: string): CoursesPreviewSnapshot | null {
  return getCoursesPreviewCache(subjectId).peek()
}

export function fetchCoursesPreview(subjectId: string): Promise<CoursesPreviewSnapshot> {
  const c = getCoursesPreviewCache(subjectId)
  if (c.isFresh()) return Promise.resolve(c.peek()!)
  return c.fetch(async () => {
    const [subjectList, mine] = await Promise.all([
      api.getCourses(subjectId),
      api.getMyCourses().catch(() => null),
    ])
    const list = subjectList.length > 0 ? subjectList : await api.getCourses()
    return { courses: list.slice(0, 4), myData: mine }
  })
}

function getCoursesCatalogCache(subject: string): TtlCache<CoursesPreviewSnapshot> {
  const key = subject || 'all'
  let c = catalogCaches.get(key)
  if (!c) {
    c = createTtlCache<CoursesPreviewSnapshot>(120_000, {
      persistKey: `courses-catalog:${key}`,
      maxAgeMs:   WEEK_MS,
    })
    catalogCaches.set(key, c)
  }
  return c
}

export function peekCoursesCatalog(subject: string): CoursesPreviewSnapshot | null {
  return getCoursesCatalogCache(subject).peek()
}

export function fetchCoursesCatalog(subject: string): Promise<CoursesPreviewSnapshot> {
  const c = getCoursesCatalogCache(subject)
  return c.fetch(async () => {
    const [list, mine] = await Promise.all([
      api.getCourses(subject || undefined),
      api.getMyCourses().catch(() => null),
    ])
    return { courses: list, myData: mine }
  })
}

// ── 3) Global kunlik tarix (Intizom/StreakPage + Profil + DarslikTopPills) ──
const globalDailyHistoryCaches = new Map<string, TtlCache<DailyHistory>>()

function getGlobalDailyHistoryCache(userId: string): TtlCache<DailyHistory> {
  let c = globalDailyHistoryCaches.get(userId)
  if (!c) {
    c = createTtlCache<DailyHistory>(30_000, {
      persistKey: `daily-history-global:${userId}`,
      maxAgeMs:   WEEK_MS,
    })
    globalDailyHistoryCaches.set(userId, c)
  }
  return c
}

export function peekGlobalDailyHistory(userId: string | undefined): DailyHistory | null {
  if (!userId || userId === '0') return null
  return getGlobalDailyHistoryCache(userId).peek()
}

export function fetchGlobalDailyHistory(
  userId: string,
  date: string,
  subjectId: string,
  opts?: { reuseIfFresh?: boolean },
): Promise<DailyHistory> {
  const c = getGlobalDailyHistoryCache(userId)
  if (opts?.reuseIfFresh && c.isFresh()) return Promise.resolve(c.peek()!)
  return c.fetch(() => api.getDailyHistory(userId, date, subjectId, { global: true }))
}

export function peekDailyBestStreak(userId: string | undefined): number {
  const h = peekGlobalDailyHistory(userId)
  return h ? Math.max(h.bestStreak, h.dailyStreak) : 0
}

export function fetchDailyBestStreak(
  userId: string,
  date: string,
  subjectId: string,
): Promise<number> {
  return fetchGlobalDailyHistory(userId, date, subjectId, { reuseIfFresh: true })
    .then((d) => Math.max(d.bestStreak, d.dailyStreak))
}

// ── 4) Fan bo'yicha haftalik tarix (StatistikaPage) ─────────────────────────
const subjectDailyHistoryCaches = new Map<string, TtlCache<DailyHistory>>()

function getSubjectDailyHistoryCache(userId: string, subjectId: string): TtlCache<DailyHistory> {
  const key = `${userId}:${subjectId}`
  let c = subjectDailyHistoryCaches.get(key)
  if (!c) {
    c = createTtlCache<DailyHistory>(30_000, {
      persistKey: `daily-history:${key}`,
      maxAgeMs:   WEEK_MS,
    })
    subjectDailyHistoryCaches.set(key, c)
  }
  return c
}

export function peekSubjectDailyHistory(userId: string | undefined, subjectId: string): DailyHistory | null {
  if (!userId || userId === '0') return null
  return getSubjectDailyHistoryCache(userId, subjectId).peek()
}

export function fetchSubjectDailyHistory(
  userId: string,
  date: string,
  subjectId: string,
  opts?: { reuseIfFresh?: boolean },
): Promise<DailyHistory> {
  const c = getSubjectDailyHistoryCache(userId, subjectId)
  if (opts?.reuseIfFresh && c.isFresh()) return Promise.resolve(c.peek()!)
  return c.fetch(() => api.getDailyHistory(userId, date, subjectId))
}

// ── 5) Muhim rasmlarni splash paytida oldindan yuklash (0ms decode) ─────────
const preloadedUrls = new Set<string>()

export function preloadImageUrls(urls: Array<string | null | undefined>): void {
  if (typeof Image === 'undefined') return
  for (const raw of urls) {
    if (!raw || preloadedUrls.has(raw)) continue
    preloadedUrls.add(raw)
    const img = new Image()
    img.decoding = 'async'
    img.src = raw
  }
}

/** App boot'dan (hydrate'dan keyin) — fire-and-forget, boot'ni kutdirmaydi. */
export function prefetchDashboardCards(): void {
  void fetchBossState().catch(() => {})
}

/**
 * Splash oynasi (2.5s) ichida Bosh sahifa, Profil, Intizom va Statistikaning
 * barcha muhim raqamlari hamda rasmlarini parallel isitadi.
 */
export function prefetchWarmBoot(
  userId: string | undefined,
  subjectId: string,
  date: string,
  league?: string | null,
): void {
  prefetchDashboardCards()
  void fetchCoursesPreview(subjectId)
    .then((snap) => preloadImageUrls(snap.courses.map((c) => c.coverUrl)))
    .catch(() => {})

  if (!userId || userId === '0') return

  void fetchLearningSummary(subjectId).catch(() => {})
  void fetchGlobalDailyHistory(userId, date, subjectId, { reuseIfFresh: true }).catch(() => {})
  void fetchSubjectDailyHistory(userId, date, subjectId, { reuseIfFresh: true }).catch(() => {})
  void leaderboardPageCaches.weekly.fetch(userId).catch(() => {})
  void fetchAchievements(userId)
    .then((stats) => {
      const topBadges = sortAchievementsByPriority(ACHIEVEMENTS, stats)
        .slice(0, 4)
        .map((a) => getBadgeUrl(a))
      preloadImageUrls(topBadges)
    })
    .catch(() => {})

  const normLeague = (league || 'hydrogen').toLowerCase()
  const shieldId = normLeague === 'silver'
    ? 'lithium'
    : normLeague === 'gold'
      ? 'carbon'
      : normLeague === 'platinum'
        ? 'neon'
        : normLeague === 'bronze'
          ? 'hydrogen'
          : normLeague
  preloadImageUrls([resolveCdnUrl(`/leagues/${shieldId}.png?v=rive2`)])
}

/** Akkaunt almashganda barcha xotira + disk keshlarini atomik tozalaydi. */
export function invalidateDashboardCaches(): void {
  bossCache.invalidate()
  summaryCaches.forEach((c) => c.invalidate())
  summaryCaches.clear()
  coursesCaches.forEach((c) => c.invalidate())
  coursesCaches.clear()
  catalogCaches.forEach((c) => c.invalidate())
  catalogCaches.clear()
  globalDailyHistoryCaches.forEach((c) => c.invalidate())
  globalDailyHistoryCaches.clear()
  subjectDailyHistoryCaches.forEach((c) => c.invalidate())
  subjectDailyHistoryCaches.clear()
}
