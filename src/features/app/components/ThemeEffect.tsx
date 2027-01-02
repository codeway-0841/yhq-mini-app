import { useEffect, useLayoutEffect } from 'react'
import { useAppStore } from '../../../shared/store/useAppStore'
import { resolveAccent } from '../../../shared/config/themes'
import { ensureFontLoaded } from '../../../shared/lib/fonts'
import { syncTelegramTheme } from '../../../platform/telegram'
import { syncStatusBarStyle } from '../../../platform/native'
import { normalizeAppIcon, syncWebAppIcon } from '../../../platform/app-icon'

/**
 * Light/Dark tema — settings.theme o'zgarishi bilan body ga qo'llanadi.
 * 'system' tanlansa, qurilma sozlamasiga ergashiladi (matchMedia).
 * Shuningdek accent, noAnimation, fontStyle va <html lang> sinxronlanadi.
 */
export default function ThemeEffect() {
  const theme       = useAppStore((s) => s.settings.theme)
  const noAnimation = useAppStore((s) => s.settings.noAnimation)
  const language    = useAppStore((s) => s.settings.language)
  const accent      = useAppStore((s) => s.accent)
  const tariff      = useAppStore((s) => s.tariff)
  const ownedItems  = useAppStore((s) => s.ownedItems)
  const fontStyle   = useAppStore((s) => s.settings.fontStyle)
  const accentColor = useAppStore((s) => s.settings.accentColor)
  const appIcon     = useAppStore((s) => s.settings.appIcon)

  const applyTheme = (next: 'light' | 'dark') => {
    document.body.dataset.theme = next
    document.documentElement.dataset.theme = next
    document.documentElement.style.colorScheme = next
    syncStatusBarStyle(next === 'dark')
    syncTelegramTheme(next === 'dark')
  }

  useEffect(() => {
    // <html lang> — screen reader talaffuzi uchun; qattiq "uz" bilan boshlanadi (index.html),
    // foydalanuvchi tilni almashtirsa sinxronlanadi.
    document.documentElement.lang = language ?? 'uz'
  }, [language])

  useLayoutEffect(() => {
    // Apply accent before reading the resolved canvas; paint all chrome together.
    document.body.dataset.accent = resolveAccent(accent, tariff === 'premium', new Set(ownedItems))
    if (accentColor) {
      document.body.dataset.accentColor = accentColor
    } else {
      delete document.body.dataset.accentColor
    }
    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: light)')
      const apply = () => applyTheme(mq.matches ? 'light' : 'dark')
      apply()
      mq.addEventListener('change', apply)
      return () => mq.removeEventListener('change', apply)
    }
    applyTheme(theme)
  }, [theme, accent, accentColor, tariff, ownedItems])

  useEffect(() => {
    // noAnimation setting — route transitionlar ham o'chadi (index.css)
    document.body.dataset.noAnimation = String(noAnimation)
  }, [noAnimation])

  useEffect(() => {
    // Ixtiyoriy oilalar boot'da emas, TANLANGANDA yuklanadi (shared/lib/fonts.ts)
    ensureFontLoaded(fontStyle)
    document.body.dataset.font = fontStyle || 'default'
  }, [fontStyle])

  useEffect(() => {
    syncWebAppIcon(normalizeAppIcon(appIcon))
  }, [appIcon])

  return null
}
