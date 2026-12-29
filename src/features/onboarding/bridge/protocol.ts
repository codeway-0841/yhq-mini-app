/**
 * Brilliant Android 10.23.0 `window.brilliantBridge` protokoli.
 * JADX: defpackage/wj7.java, k07.java, rg7.java, m17.java, e36.java.
 * Hujjat: docs/agent-context/brilliant-onboard-bridge.md
 */

export const BRIDGE_GLOBAL = 'brilliantBridge' as const

export type OnboardPersona = 'learner' | 'parent_teacher'

export function buildBrilliantOnboardUrl(
  persona: OnboardPersona = 'learner',
  autoNux = true,
): string {
  const base = `https://brilliant.org/welcome/?cta_persona=${persona}`
  return autoNux ? `${base}&auto_nux=true` : base
}

export const NUX_EVENTS = {
  HANDSHAKE: 'handshake',
  READY: 'nux.ready',
  CLOSE: 'nux.close',
  CLICKED_SIGN_IN: 'nux.clickedSignIn',
  USER_AUTHENTICATED: 'nux.userAuthenticated',
  SHOW_SOCIAL_AUTH: 'showSocialAuth',
  SHOW_NOTIFICATION_PROMPT: 'showNotificationPrompt',
  SHOW_RATING_PROMPT: 'showRatingPrompt',
  SHOW_NATIVE_PAYWALL: 'showNativePaywall',
  SHOW_BUG_REPORT: 'showBugReport',
  VIBRATE: 'vibrate',
  LOG_EVENT: 'logEvent',
} as const

export type NuxEvent = (typeof NUX_EVENTS)[keyof typeof NUX_EVENTS]

export interface SafeAreaInsets {
  top: string
  right: string
  bottom: string
  left: string
}

export interface InitResult {
  safeAreaInsets: SafeAreaInsets
  notificationPermission: boolean
  rating: number[]
}

export type FirstContentType = 'lesson' | 'level_check' | 'practice'

export interface CloseDestination {
  type?: 'first_content'
  firstContent?: {
    courseSlug?: string
    chapterSlug?: string
    contentSlug?: string
    type?: FirstContentType
    destination?: string
  }
}

export type SocialAuthProvider = 'apple' | 'google'
export type SocialAuthResultCode = 'success' | 'failed' | 'needs_more_info'
export type SocialAuthFailureReason = 'email_already_in_use'

export interface SocialAuthInfo {
  provider: SocialAuthProvider
}

export interface SocialAuthResult {
  authResult: SocialAuthResultCode
  personalInfo?: { id: number; email: string; firstName?: string; lastName?: string }
  failureReason?: SocialAuthFailureReason
}

export interface WebAuthenticationInfo {
  method: 'signup' | 'login'
  destination: 'home' | 'nux'
}

export interface VibrationType {
  type: string
  pattern?: string
}

export interface LogEntry {
  tag: string
  message: string
}

export interface BridgeEnvelope {
  event: string
  payload?: unknown
}

/** WebView dan kelgan xabarni xavfsiz ajratadi (faqat ma'lum NUX hodisalari). */
export function parseBridgeMessage(raw: string): BridgeEnvelope | null {
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    const obj = parsed as Record<string, unknown>
    if (typeof obj['event'] !== 'string') return null
    const known = Object.values(NUX_EVENTS) as readonly string[]
    if (!known.includes(obj['event'])) return null
    return { event: obj['event'], payload: obj['payload'] }
  } catch {
    return null
  }
}

export function defaultInitResult(): InitResult {
  return {
    safeAreaInsets: { top: '0px', right: '0px', bottom: '0px', left: '0px' },
    notificationPermission: false,
    rating: [],
  }
}
