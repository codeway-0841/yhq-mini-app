/**
 * Settings Service — Sozlamalar bilan bog'liq tarmoq va apparat side-effectlari.
 * Zustand store faqat xotira holatini o'zgartiradi, bu servis esa
 * API va native bildirishnomalar bilan ishlaydi.
 */

import { api, type ApiSettings } from '../api'
import { scheduleDailyStreakReminder, cancelDailyStreakReminder } from '../../platform/native'

/**
 * Faqat client (localStorage) da saqlanadigan vizual/native sozlamalar.
 * Server Zod sxemasi bu maydonlarni qabul qilmaydi — ularni PATCH'ga
 * yuborsak 400 xatolik bilan mahalliy tanlov orqaga qaytib qoladi.
 */
const CLIENT_ONLY_SETTINGS_KEYS = new Set<keyof ApiSettings>([
  'profileGlow',
  'profileGlowAnim',
  'chartStyle',
  'accentColor',
  'appIcon',
  'dailyReminder',
  'dailyReminderTime',
  'swipeToNavigate',
  'shakeToClear',
])

export const settingsService = {
  /**
   * Qurilma native bildirishnomasini rejalashtirish yoki bekor qilish.
   */
  syncNativeReminder(settings: Pick<ApiSettings, 'dailyReminder' | 'dailyReminderTime' | 'language'>): void {
    if (settings.dailyReminder !== false) {
      void scheduleDailyStreakReminder(settings.dailyReminderTime || '20:00', settings.language)
    } else {
      void cancelDailyStreakReminder()
    }
  },

  /**
   * Sozlamalarni serverga sinxronlash (patch).
   * Faqat client-only kalitlar bo'lsa tarmoq so'rovi yuborilmaydi.
   * 400 validation xatosida rollback callback chaqiriladi.
   */
  syncSettingsRemote(userId: string | undefined, patch: Partial<ApiSettings>, onRollback: () => void): void {
    if (!userId || userId === '0') return

    const remotePatch: Partial<ApiSettings> = {}
    for (const [key, value] of Object.entries(patch) as Array<[keyof ApiSettings, ApiSettings[keyof ApiSettings]]>) {
      if (value === undefined || CLIENT_ONLY_SETTINGS_KEYS.has(key)) continue
      ;(remotePatch as Record<string, unknown>)[key] = value
    }
    if (Object.keys(remotePatch).length === 0) return

    api.patchSettings(userId, remotePatch).catch((err) => {
      console.warn('Settings sync xatosi (mahalliy tanlov saqlandi):', err?.message ?? err)
      // Faqat validatsiya xatosida (400) eski qiymatga qaytaramiz
      if (String(err?.message ?? '').includes(' 400')) {
        onRollback()
      }
    })
  },
}
