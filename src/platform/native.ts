/**
 * Capacitor (native APK) adapter — Telegram'dan TASHQARI platforma
 * funksiyalarining YAGONA kirish nuqtasi (AGENTS.md 1b qoidasi kengaytmasi).
 *
 * Priority qoidasi (UI kodi farqni bilmaydi):
 *   Telegram ichida → telegram.ts API'lari (xatti-harakat O'ZGARMAS)
 *   Native APK'da   → Capacitor plug-in'lari
 *   Oddiy brauzer   → xavfsiz no-op
 *
 * @capacitor/* paketlari brauzerda xavfsiz import qilinadi (web fallback)
 * — shuning uchun static import ixtiyoriy.
 */
import { Capacitor, registerPlugin } from '@capacitor/core'
import type { PluginListenerHandle } from '@capacitor/core'
import { App } from '@capacitor/app'
import { SplashScreen } from '@capacitor/splash-screen'
import { StatusBar, Style } from '@capacitor/status-bar'
import { bindBackButton, getTelegramWebApp } from './telegram'

/** Haqiqiy native APK ichidaymi? Telegram WebView / brauzer — false. */
export function isNativeApp(): boolean {
  try { return Capacitor.isNativePlatform() } catch { return false }
}

interface PictureInPicturePlugin {
  setActive(options: { active: boolean }): Promise<void>
  addListener(
    eventName: 'modeChanged',
    listener: (state: { active: boolean }) => void,
  ): Promise<PluginListenerHandle>
}

let pictureInPicturePlugin: PictureInPicturePlugin | null = null

function getPictureInPicturePlugin(): PictureInPicturePlugin {
  pictureInPicturePlugin ??= registerPlugin<PictureInPicturePlugin>('PictureInPicture')
  return pictureInPicturePlugin
}

/** Jonli media ulanganida Android PiP'ni qurollantiradi; web/Telegram'da no-op. */
export async function setNativePictureInPictureActive(active: boolean): Promise<void> {
  if (!isNativeApp()) return
  try {
    await getPictureInPicturePlugin().setActive({ active })
  } catch (error) {
    console.warn('[PiP] Native picture-in-picture unavailable:', error)
  }
}

/** Native PiP oynasi ochilib/yopilganda React ko'rinishini video-only holatga o'tkazadi. */
export function bindNativePictureInPictureMode(onChange: (active: boolean) => void): (() => void) | undefined {
  if (!isNativeApp()) return undefined
  const handle = getPictureInPicturePlugin().addListener('modeChanged', ({ active }) => onChange(active))
  let removed = false
  return () => {
    if (removed) return
    removed = true
    handle.then((listener) => listener.remove()).catch(() => {})
  }
}

export type NativeCameraPermissionResult = 'granted' | 'denied' | 'unavailable'

/**
 * APK kamera ruxsatini Android'ning o'z dialogi orqali so'raydi. `unavailable`
 * WebView getUserMedia oqimiga xavfsiz fallback qilish mumkinligini bildiradi.
 */
export async function requestNativeCameraPermission(): Promise<NativeCameraPermissionResult> {
  if (!isNativeApp()) return 'unavailable'

  try {
    const { Camera } = await import('@capacitor/camera')
    const current = await Camera.checkPermissions()
    if (current.camera === 'granted') return 'granted'

    const requested = await Camera.requestPermissions({ permissions: ['camera'] })
    return requested.camera === 'granted' ? 'granted' : 'denied'
  } catch (error) {
    console.warn('[Camera] Native permission request unavailable:', error)
    return 'unavailable'
  }
}

/**
 * Native chrome (status bar + safe-area) bir martalik sozlash — main.tsx'dan
 * React render'dan OLDIN chaqiriladi (birinchi kadrda siljish bo'lmasligi uchun).
 *
 * 1. `body[data-platform='native']` — native muhit marker'i (kelajakdagi
 *    native-only uslublar uchun). Tepa padding index.css'dagi UMUMIY
 *    `--safe-top` orqali keladi (native'da env(safe-area-inset-top) g'alaba
 *    qozonadi; Telegram/brauzer'da o'sha o'zgaruvchi TG/brauzer qiymatini oladi).
 * 2. StatusBar overlay: Android 15+ (targetSdk 36) edge-to-edge'ni MAJBURIY
 *    qiladi; `overlay: true` pre-15 qurilmalarda ham xuddi shu ko'rinishni
 *    beradi — platformalararo yagona xatti-harakat (canvas status bar ortida).
 * 3. Dastlabki icon uslubi — app.html boot script yozgan body[data-theme]'dan
 *    o'qiladi (keyingi almashinuvlar ThemeEffect → syncStatusBarStyle).
 */
export function applyNativeChrome(): void {
  if (!isNativeApp()) return
  document.body.dataset.platform = 'native'
  const resolvedTheme = document.body.dataset.theme || document.documentElement.dataset.theme
  if (resolvedTheme) document.body.dataset.theme = resolvedTheme
  StatusBar.setOverlaysWebView({ overlay: true }).catch(() => {})
  syncStatusBarStyle(resolvedTheme !== 'light')
  // WebView ichidagi ko'k animatsiyali splash allaqachon chizilgan — native qora
  // splash'ni darhol yashiramiz (ikki marta splash ko'rinmasligi uchun).
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => hideSplashScreen())
  } else {
    hideSplashScreen()
  }
}

/** Status bar icon rangini app temasiga sinxronlaydi (dark tema → oq iconlar). */
export function syncStatusBarStyle(isDark: boolean): void {
  if (!isNativeApp()) return
  StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light }).catch(() => {})
}

/**
 * Yagona "orqaga" adapteri — telegram.ts bindBackButton bilan birlashtirilgan:
 *  - Telegram'da → Telegram BackButton (telegram.ts delegatsiyasi, o'zgarmas)
 *  - Native APK'da → hardware/gesture back listener DOIM faol:
 *    - visible=true  → onBack (modal yopish / sahifa orqaga / tabdan Bosh sahifaga)
 *    - visible=false → Bosh sahifa: onRootBack yoki App.minimizeApp() (WebView eski
 *      tarixga qaytib aylanib qolmasligi uchun default webView.goBack() bloklanadi)
 *  - Brauzerda → no-op (undefined)
 *
 * Qaytarilgan cleanup useEffect'dan CHIQARILISHI shart.
 */
export function bindAppBackButton(
  visible: boolean,
  onBack: () => void,
  onRootBack?: () => void,
): (() => void) | undefined {
  if (isNativeApp()) {
    const handler = visible
      ? onBack
      : (onRootBack ?? (() => {
          App.minimizeApp().catch(() => {
            App.exitApp().catch(() => {})
          })
        }))
    const promise = App.addListener('backButton', handler)
    let removed = false
    return () => {
      if (removed) return
      removed = true
      promise.then((h) => h.remove()).catch(() => {})
    }
  }

  if (getTelegramWebApp()) return bindBackButton(visible, onBack)
  return undefined
}

/** Native splash'ni app init'dan keyin yashiradi. Brauzer/Telegram'da no-op. */
export function hideSplashScreen(): void {
  if (!isNativeApp()) return
  SplashScreen.hide().catch(() => {})
}

const STREAK_NOTIF_ID = 1001
const NOTIF_CHANNEL_ID = 'daily_streak'

/**
 * Bildirishnoma ruxsatini so'rash (APK'da Capacitor, Web'da Notification API).
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (isNativeApp()) {
    try {
      const { LocalNotifications } = await import('@capacitor/local-notifications')
      const status = await LocalNotifications.checkPermissions()
      if (status.display === 'granted') return true
      const req = await LocalNotifications.requestPermissions()
      return req.display === 'granted'
    } catch {
      return false
    }
  }

  if (typeof window !== 'undefined' && 'Notification' in window) {
    try {
      if (Notification.permission === 'granted') return true
      if (Notification.permission !== 'denied') {
        const perm = await Notification.requestPermission()
        return perm === 'granted'
      }
    } catch {
      return false
    }
  }
  return false
}

/**
 * Kunlik streak intizom eslatmasini rejalashtirish (har kuni belgilangan soat/daqiqada).
 * @param time 'HH:mm' formatida (masalan, '20:00')
 * @param lang 'uz' | 'ru'
 */
export async function scheduleDailyStreakReminder(time: string, lang: 'uz' | 'ru' = 'uz'): Promise<boolean> {
  const [hStr, mStr] = time.split(':')
  const hour = Number(hStr)
  const minute = Number(mStr)
  if (Number.isNaN(hour) || Number.isNaN(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return false
  }

  const title = lang === 'ru' ? '🔥 Не потеряйте вашу серию!' : "🔥 Seriyangizni yo'qotmang!"
  const body = lang === 'ru'
    ? 'Решите сегодня 5 вопросов и сохраните ударный режим!'
    : "Bugun 5 ta savol yechib, intizom seriyangizni saqlab qoling!"

  if (isNativeApp()) {
    try {
      const { LocalNotifications } = await import('@capacitor/local-notifications')
      const granted = await requestNotificationPermission()
      if (!granted) return false

      // Android Notification Channel (Importance High + ovoz)
      await LocalNotifications.createChannel({
        id: NOTIF_CHANNEL_ID,
        name: lang === 'ru' ? 'Ежедневные напоминания' : 'Kunlik eslatmalar',
        description: lang === 'ru' ? 'Напоминания о тренировке и серии' : 'Kunlik test va streak eslatmalari',
        importance: 4,
        visibility: 1,
        vibration: true,
      }).catch(() => {})

      // Avvalgi rejalashtirilgan eslatmani tozalaymiz
      await LocalNotifications.cancel({ notifications: [{ id: STREAK_NOTIF_ID }] }).catch(() => {})

      // Har kuni takrorlanuvchi eslatma
      await LocalNotifications.schedule({
        notifications: [
          {
            id: STREAK_NOTIF_ID,
            title,
            body,
            channelId: NOTIF_CHANNEL_ID,
            schedule: {
              on: {
                hour,
                minute,
              },
              repeats: true,
              allowWhileIdle: true,
            },
          },
        ],
      })
      return true
    } catch (e) {
      console.warn('scheduleDailyStreakReminder error:', e)
      return false
    }
  }

  return false
}

/**
 * Rejalashtirilgan kunlik eslatmani bekor qilish.
 */
export async function cancelDailyStreakReminder(): Promise<void> {
  if (isNativeApp()) {
    try {
      const { LocalNotifications } = await import('@capacitor/local-notifications')
      await LocalNotifications.cancel({ notifications: [{ id: STREAK_NOTIF_ID }] }).catch(() => {})
    } catch {}
  }
}

/**
 * Foydalanuvchi tashqi ilovadan (masalan Telegram botdan `kivvi://auth-return`
 * orqali) KIVVI ilovasiga qaytgan zahoti callback chaqiradi.
 * Native APK'da Capacitor `appUrlOpen` + `appStateChange`, brauzerda
 * `visibilitychange` + `focus` orqali ishlaydi.
 */
export function bindAppReturnListener(onReturn: () => void): () => void {
  const cleanups: Array<() => void> = []

  if (typeof document !== 'undefined') {
    const onVis = () => {
      if (document.visibilityState === 'visible') onReturn()
    }
    document.addEventListener('visibilitychange', onVis)
    cleanups.push(() => document.removeEventListener('visibilitychange', onVis))
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('focus', onReturn)
    cleanups.push(() => window.removeEventListener('focus', onReturn))
  }

  if (isNativeApp()) {
    const stateHandle = App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) onReturn()
    })
    const urlHandle = App.addListener('appUrlOpen', () => {
      onReturn()
    })
    cleanups.push(() => {
      stateHandle.then((h) => h.remove()).catch(() => {})
      urlHandle.then((h) => h.remove()).catch(() => {})
    })
  }

  return () => {
    for (const fn of cleanups) fn()
  }
}
