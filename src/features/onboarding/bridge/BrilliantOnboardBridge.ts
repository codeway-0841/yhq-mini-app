import { Capacitor } from '@capacitor/core'
import {
  buildBrilliantOnboardUrl,
  type CloseDestination,
  type OnboardPersona,
} from './protocol'

interface BrilliantOnboardPluginLike {
  open(options: {
    url: string
    persona: OnboardPersona
    autoNux: boolean
  }): Promise<{
    completed: boolean
    closeDestination?: CloseDestination
  }>
}

declare global {
  interface Window {
    BrilliantOnboard?: BrilliantOnboardPluginLike
  }
}

export interface WebViewOnboardingResult {
  completed: boolean
  closeDestination?: CloseDestination
}

export function isWebViewOnboardingRequested(): boolean {
  if (typeof window === 'undefined') return false
  const params = new URLSearchParams(window.location.search)
  if (params.get('onboardMode') === 'webview') return true
  return import.meta.env['VITE_ONBOARD_WEBVIEW'] === '1'
}

/**
 * Faqat Android/iOS nativ Capacitor muhitida va plugin ro'yxatdan o'tgan bo'lsa
 * WebView rejimini ishga tushiramiz. Brauzer / E2E testlarda eski native
 * React onboarding o'zgarmaydi.
 */
export function canUseWebViewOnboarding(): boolean {
  if (!isWebViewOnboardingRequested()) return false
  if (!Capacitor.isNativePlatform()) return false
  return Boolean(window.BrilliantOnboard) || Capacitor.isPluginAvailable('BrilliantOnboard')
}

export async function openBrilliantWebViewOnboarding(
  persona: OnboardPersona = 'learner',
  autoNux = true,
): Promise<WebViewOnboardingResult> {
  const plugin = window.BrilliantOnboard
  if (!plugin) throw new Error('BrilliantOnboard native plugin is unavailable')
  return plugin.open({
    url: buildBrilliantOnboardUrl(persona, autoNux),
    persona,
    autoNux,
  })
}
