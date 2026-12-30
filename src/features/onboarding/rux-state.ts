/**
 * Returning User Experience (RUX) — 3+ kun (short) va 7+ kun (long)
 * tanaffusdan keyin qaytgan foydalanuvchini aniqlash (sof funksiyalar + localStorage).
 *
 * Account switch'da `ACCOUNT_STORAGE_KEYS` orqali atomik tozalanadi.
 */

export const RUX_STORAGE_KEY = 'kivvi-rux-state'

export type RuxAbsenceTier = 'short' | 'long'

export interface RuxStoredState {
  lastActiveAt: number
  lastShownDate: string | null
}

const DAY_MS = 24 * 60 * 60 * 1000
export const RUX_SHORT_DAYS = 3
export const RUX_LONG_DAYS = 7

/** 'YYYY-MM-DD' sanasidan mahalliy yarim tun timestamp (ms) oladi; noto'g'ri bo'lsa null. */
function parseLocalDateMs(dateStr: string | null | undefined): number | null {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null
  const [y, m, d] = dateStr.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d).getTime()
}

export interface RuxCheckInput {
  lastActiveAt: number | null
  lastExtendedDate?: string | null
  lastShownDate: string | null
  today: string
  now?: number
  /** Yangi (hali birorta savol yechmagan) foydalanuvchiga "Qaytganingiz bilan" chiqmaydi. */
  totalAnswered: number
}

/**
 * Qaytish oynasini ko'rsatish kerakligini hisoblaydi:
 * - Bugun allaqachon ko'rsatilgan bo'lsa → null
 * - Hali hech savol yechmagan bo'lsa → null
 * - 7+ kun tanaffus → 'long' (`rux_long_apr_22_26.riv`)
 * - 3..6 kun tanaffus → 'short' (`rux_short_apr_22_26.riv`)
 * - < 3 kun → null
 */
export function getReturningAbsenceTier(input: RuxCheckInput): RuxAbsenceTier | null {
  if (input.totalAnswered <= 0) return null
  if (input.lastShownDate === input.today) return null

  const now = input.now ?? Date.now()
  const fallbackMs = parseLocalDateMs(input.lastExtendedDate)
  const referenceMs =
    input.lastActiveAt && Number.isFinite(input.lastActiveAt)
      ? Math.max(input.lastActiveAt, fallbackMs ?? 0)
      : fallbackMs

  if (!referenceMs || referenceMs > now) return null

  const elapsedDays = Math.floor((now - referenceMs) / DAY_MS)
  if (elapsedDays >= RUX_LONG_DAYS) return 'long'
  if (elapsedDays >= RUX_SHORT_DAYS) return 'short'
  return null
}

export function readRuxState(): RuxStoredState | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(RUX_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<RuxStoredState>
    if (typeof parsed.lastActiveAt !== 'number' || !Number.isFinite(parsed.lastActiveAt)) {
      return null
    }
    return {
      lastActiveAt: parsed.lastActiveAt,
      lastShownDate: typeof parsed.lastShownDate === 'string' ? parsed.lastShownDate : null,
    }
  } catch {
    return null
  }
}

export function touchRuxActivity(now = Date.now()): void {
  if (typeof localStorage === 'undefined') return
  try {
    const prev = readRuxState()
    const next: RuxStoredState = {
      lastActiveAt: now,
      lastShownDate: prev?.lastShownDate ?? null,
    }
    localStorage.setItem(RUX_STORAGE_KEY, JSON.stringify(next))
  } catch { /* ignore private mode */ }
}

export function markRuxShownToday(today: string, now = Date.now()): void {
  if (typeof localStorage === 'undefined') return
  try {
    const next: RuxStoredState = {
      lastActiveAt: now,
      lastShownDate: today,
    }
    localStorage.setItem(RUX_STORAGE_KEY, JSON.stringify(next))
  } catch { /* ignore private mode */ }
}
