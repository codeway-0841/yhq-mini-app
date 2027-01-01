import { warmRiveAssetCache } from '../config/cdn'

/**
 * APK hajmini kichik saqlash uchun R2 ga chiqarilgan ikkilamchi Koji/Rive fayllar.
 * Boot kritik yo'lidan keyin IDLE vaqtda ketma-ket `CacheStorage` ga yoziladi —
 * shunda foydalanuvchi Leaderboard, Xatolar, Adaptiv yoki Premium ekraniga birinchi
 * marta kirganida ham animatsiya keshdan bir zumda ochiladi.
 */
export const SECONDARY_PROD_RIVE_FILES = [
  'leagues-badges.45867fa0.riv',
  'lcr-koji-transition.c8f8f68d.riv',
  'level-check.e74e7d3c.riv',
  'personalized-practice-nudge.8d7e7c26.riv',
  'level-insertion-intro.fb376b71.riv',
  'post-checkout-flow-premium-pro.a15dbd04.riv',
  'rux_short_apr_22_26.riv',
  'rux_long_apr_22_26.riv',
] as const

let warmed = false

export function preloadSecondaryRiveAssets(): void {
  if (warmed) return
  warmed = true
  void warmRiveAssetCache(SECONDARY_PROD_RIVE_FILES)
}
