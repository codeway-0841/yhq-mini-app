/**
 * Account-scoped state — Telegram akkaunt almashganda ATOMIK tozalanadigan
 * store'larning YAGONA ro'yxati (single source of truth).
 *
 * YANGI user-scoped store qo'shilsa: FAQAT shu faylga qo'shing —
 * App.tsx yoki boshqa joyda reset ro'yxati TAKRORLANMAYDI (desync xavfi:
 * bitta joy yangilanmay qolsa, shared qurilmada oldingi akkaunt
 * ma'lumotlari keyingi akkauntga ko'rinib qoladi).
 *
 * User-KEYED store'lar (masalan useLessonsStore — `byUser[userId]`) bu
 * ro'yxatga KIRMAYDI: ular akkauntlarni id orqali ajratadi, chalkashmaydi;
 * ularni tozalash qaytgan foydalanuvchining progressini yo'qotardi.
 */

import { useAppStore }         from './useAppStore'
import { useDailyStore }       from './useDailyStore'
import { useTestSessionStore } from './useTestSessionStore'
import { useServerTestSessionStore } from './useServerTestSessionStore'
import { emitAccountReset }    from '../lib/account-events'
import { invalidateLeaderboardCache } from '../lib/leaderboard-cache'
import { invalidateAchievementsCache } from '../lib/achievements-cache'
import { invalidateDashboardCaches } from '../lib/dashboard-cache'
import { useAchievementCelebrationStore } from './useAchievementCelebrationStore'

/**
 * Account-scoped persist kalitlari — account switch'da disk'dan ham o'chiriladi.
 * (State reset zustand persist orqali default qiymatni yozadi; `removeItem`
 * qo'shimcha himoya — eski snapshot hech qanday iz qoldirmasligi uchun.)
 */
export const ACCOUNT_STORAGE_KEYS = [
  'yhq-app-store',
  'yhq-daily',
  'yhq-test-session',
  'yhq-server-test-session',
  // AI kunlik test sessiyasi (javoblar qoralamasi — features/ai-test)
  'yhq-ai-test',
  // Bearer sessiya (shared/lib/session.ts) — akkaunt reset'da eski account
  // sessiyasi qolmasligi shart (shared qurilmada keyingi user begona token
  // bilan warm-start bo'lmasligi uchun). SESSION_CHANGED event BILOQSIZ
  // o'chiriladi — App reset'ni boshlatgan yo'l allaqachon holatni sozlaydi.
  'yhq-session',
  // PvP tarix (raqib ismlari/natijalar — PII-yaqin) va celebratsiya/maqsad
  // bayroqlari user-scoped EMAS (features/octagon/duel-history.ts,
  // features/dashboard hooks/useCelebrations.ts, Onboarding) — shared
  // qurilmada oldingi akkaunt izlari ko'rinmasligi uchun tozalanadi (audit H-8).
  'yhq-duel-history',
  'yhq-level-seen',
  'yhq-goal',
  'yhq-formula-favs',
  // "Sharh yozdim / keyinroq" holati (shared/store/useReviewPromptStore) —
  // aynan shu akkaunt haqidagi ma'lumot, keyingi akkauntga o'tmasligi shart
  'yhq-review-prompt',
  // Nishonlangan yutuqlar ro'yxati — boshqa akkauntga o'tganda tozalanishi shart
  'kivvi_celebrated_badges',
  // Qaytgan foydalanuvchi (RUX) oxirgi faollik va ko'rsatilgan sana
  'kivvi-rux-state',
] as const

/**
 * Dinamik (ID-qo'shimchali) user-scoped kalitlar — reset'da PREFIX bo'yicha
 * tozalanadi (features/flashcards — `yhq-flash-known-<catId>`,
 * Celebrations — `yhq-milestones-<subjectId>`). (audit H-8)
 */
export const ACCOUNT_STORAGE_PREFIXES = [
  'yhq-flash-known-',
  'yhq-milestones-',
  // Belgilar o'yini rekordlari (client-only, lekin shared qurilmada oldingi
  // akkaunt rekordlari ko'rinmasligi uchun tozalanadi — audit 2026-08-31 LOW)
  'yhq-signs-best-',
  // Test chizmalari sessiya-key bilan saqlanadi; boshqa akkauntga sizmasin.
  'yhq-test-drawing-v2:',
  // Fan yo'nalishlaridagi qadalgan bo'lim (TopicsPage) boshqa akkauntga o'tmasin.
  'kivvi-pinned-path:',
  // Brilliant 1:1 kurs progressi (kivvi-brilliant-polygons-passed / kivvi-brilliant-<slug>-passed)
  'kivvi-brilliant-',
] as const

/**
 * Barcha account-scoped store'larni reset qiladi va persisted snapshotlarni
 * localStorage'dan o'chiradi. Telegram akkaunt almashganda va browser
 * preview (ghost user) rejimida chaqiriladi.
 */
export function resetAccountState(): void {
  useAppStore.getState().resetAccount()
  useDailyStore.getState().resetAccount()
  useTestSessionStore.getState().clear()
  useServerTestSessionStore.getState().clear()
  invalidateLeaderboardCache() // isYou bayroqlari yangi account'niki bo'lsin
  invalidateAchievementsCache()
  invalidateDashboardCaches()
  useAchievementCelebrationStore.getState().resetAccount()
  // P1-6: in-memory user-scoped store'lar (masalan math-board sessiyasi) —
  // localStorage tozalash yetmaydi, feature'lar shu event'ga obuna.
  emitAccountReset()
  if (typeof localStorage !== 'undefined') {
    try {
      for (const key of ACCOUNT_STORAGE_KEYS) {
        localStorage.removeItem(key)
      }
      // Dinamik prefix'li kalitlar (bitta iteratsiya — localStorage kichik)
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i)
        if (key && ACCOUNT_STORAGE_PREFIXES.some((p) => key.startsWith(p))) {
          localStorage.removeItem(key)
        }
      }
    } catch { /* private mode — ignore */ }
  }
}

/**
 * Verified Telegram id persist cache egasidan FARQ qilsa, account state'ni
 * atomik tozalaydi va `false` qaytaradi (warm start TAQIQLANADI).
 * Mos bo'lsa yoki cache bo'sh bo'lsa `true`.
 *
 * Warm start xavfsizligi: UI cache'dagi user ma'lumotlari bilan FAQAT shu
 * tekshiruv `true` qaytargandan keyin ochilishi mumkin (shared qurilmada
 * oldingi akkauntning streak/premium/PII'si yangi akkauntga sizmasligi uchun).
 */
export function ensureAccountOwner(verifiedId: string): boolean {
  const cachedId = useAppStore.getState().user?.id
  if (!cachedId || cachedId === verifiedId) return true
  resetAccountState()
  return false
}

/**
 * Logout / session-expire: account state tozalanadi va ilova DARHOL
 * login ekraniga tayyor turadi (resetAccount initialized:false qiladi,
 * lekin boot'dan TASHQARI UI-triggered reset'da Splash'da qotib qolmasligi
 * uchun initialized qayta true o'rnatiladi).
 */
export function resetAccountToLoggedOut(): void {
  resetAccountState()
  if (typeof window !== 'undefined') {
    const h = window.location.hash
    if (!h.startsWith('#/verify-email') && !h.startsWith('#/reset-password') && !h.startsWith('#/maskotlar') && !h.startsWith('#/rive-mvp')) {
      window.location.hash = '#/'
    }
  }
  useAppStore.setState({ initialized: true })
}
