import { registerPlugin } from '@capacitor/core'
import { isNativeApp } from './native'

export type AppIconId = 'default' | 'black' | 'navy' | 'lightBlue' | 'minimal'

export interface AppIconOption {
  id: AppIconId
  previewSrc: string
  labelKey: 'iconDefault' | 'iconBlack' | 'iconNavy' | 'iconLightBlue' | 'iconMinimal'
  /** Light-background icons need a subtle hairline border in light theme cards */
  isLightSurface?: boolean
}

export const APP_ICON_OPTIONS: readonly AppIconOption[] = [
  { id: 'default', previewSrc: '/app-icons/default.png', labelKey: 'iconDefault' },
  { id: 'black', previewSrc: '/app-icons/black.png', labelKey: 'iconBlack' },
  { id: 'navy', previewSrc: '/app-icons/navy.png', labelKey: 'iconNavy' },
  { id: 'lightBlue', previewSrc: '/app-icons/light-blue.png', labelKey: 'iconLightBlue', isLightSurface: true },
  { id: 'minimal', previewSrc: '/app-icons/minimal.png', labelKey: 'iconMinimal', isLightSurface: true },
] as const

const VALID_ICON_IDS = new Set<string>(APP_ICON_OPTIONS.map((item) => item.id))

export function normalizeAppIcon(value: unknown): AppIconId {
  return typeof value === 'string' && VALID_ICON_IDS.has(value)
    ? (value as AppIconId)
    : 'default'
}

export function getAppIconPreviewSrc(icon: AppIconId): string {
  const match = APP_ICON_OPTIONS.find((item) => item.id === icon)
  return match?.previewSrc ?? '/app-icons/default.png'
}

interface NativeAppIconPlugin {
  getIcon(): Promise<{ icon: string }>
  setIcon(options: { icon: AppIconId }): Promise<{ icon: string }>
}

let appIconPlugin: NativeAppIconPlugin | null = null

function getAppIconPlugin(): NativeAppIconPlugin {
  appIconPlugin ??= registerPlugin<NativeAppIconPlugin>('AppIcon')
  return appIconPlugin
}

/** Brauzer tab favikoni va apple-touch-icon'ni tanlangan KIVVI ikonkasiga moslaydi. */
export function syncWebAppIcon(icon: AppIconId): void {
  if (typeof document === 'undefined' || !document.head) return
  const normalized = normalizeAppIcon(icon)
  const href = getAppIconPreviewSrc(normalized)

  let dynamicLink = document.head.querySelector<HTMLLinkElement>('link[data-kivvi-dynamic-icon="true"]')
  if (!dynamicLink) {
    // Statik SVG/ICO linklarni almashtirib, dinamik PNG favikonni ustuvor qilamiz
    document.head.querySelectorAll<HTMLLinkElement>('link[rel="icon"]').forEach((el) => el.remove())
    dynamicLink = document.createElement('link')
    dynamicLink.rel = 'icon'
    dynamicLink.type = 'image/png'
    dynamicLink.dataset.kivviDynamicIcon = 'true'
    document.head.appendChild(dynamicLink)
  }
  if (dynamicLink.getAttribute('href') !== href) {
    dynamicLink.href = href
  }

  const touchIcon = document.head.querySelector<HTMLLinkElement>('link[rel="apple-touch-icon"]')
  if (touchIcon && touchIcon.getAttribute('href') !== href) {
    touchIcon.href = href
  }
}

/** Android APK launcher ikonkasini (activity-alias) va web favikonni almashtiradi. */
export async function applyAppIcon(icon: AppIconId): Promise<boolean> {
  const normalized = normalizeAppIcon(icon)
  syncWebAppIcon(normalized)

  if (!isNativeApp()) return true
  try {
    await getAppIconPlugin().setIcon({ icon: normalized })
    return true
  } catch (error) {
    console.warn('[AppIcon] Native icon switch failed:', error)
    return false
  }
}

/** Android'da hozir faol bo'lgan launcher aliasini o'qiydi (web/TG'da null). */
export async function getNativeAppIcon(): Promise<AppIconId | null> {
  if (!isNativeApp()) return null
  try {
    const res = await getAppIconPlugin().getIcon()
    return normalizeAppIcon(res?.icon)
  } catch {
    return null
  }
}
