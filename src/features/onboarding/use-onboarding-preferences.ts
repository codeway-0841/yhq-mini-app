import { useEffect, useState } from 'react'
import { api, type OnboardingProfileInput, type OnboardingProfileRecord } from '../../shared/api'
import { onAccountReset } from '../../shared/lib/account-events'
import { readPendingOnboardingProfile } from './sync-onboarding'

export interface OnboardingPreferences {
  dailyGoalMinutes: OnboardingProfileInput['dailyGoalMinutes'] | null
  recommendedLevel: OnboardingProfileRecord['recommendedLevel'] | null
  level: string | null
  diagnostics: OnboardingProfileInput['diagnostics'] | null
  subject: string | null
}

const EMPTY: OnboardingPreferences = {
  dailyGoalMinutes: null,
  recommendedLevel: null,
  level: null,
  diagnostics: null,
  subject: null,
}

const isJsdom =
  typeof window !== 'undefined' && Boolean(window.navigator?.userAgent?.includes('jsdom'))

export function fromOnboardingProfile(
  profile: OnboardingProfileInput | OnboardingProfileRecord | null,
): OnboardingPreferences {
  if (!profile) return EMPTY
  return {
    dailyGoalMinutes: profile.dailyGoalMinutes ?? null,
    recommendedLevel: 'recommendedLevel' in profile ? profile.recommendedLevel : null,
    level: profile.level ?? null,
    diagnostics: profile.diagnostics ?? null,
    subject: profile.subject ?? null,
  }
}

/**
 * Reads the onboarding intake answers (local draft first, server profile when authed)
 * so downstream features can personalize the starting plan instead of ignoring the flow.
 */
export function useOnboardingPreferences(userId?: string | null): OnboardingPreferences {
  const [prefs, setPrefs] = useState<OnboardingPreferences>(() =>
    fromOnboardingProfile(readPendingOnboardingProfile()),
  )

  useEffect(() => {
    let active = true
    setPrefs(fromOnboardingProfile(readPendingOnboardingProfile()))
    // jsdom unit testlarda mock initData bilan network so'rov yuborilmaydi
    // (401 → requestFreshInitData → location.reload side-effectining oldi olinadi).
    if (!userId || userId === '0' || isJsdom) return
    void api.getOnboardingProfile(userId).then((res) => {
      if (active && res.profile) setPrefs(fromOnboardingProfile(res.profile))
    }).catch(() => { /* local profile stays authoritative when offline */ })
    return () => { active = false }
  }, [userId])

  useEffect(() => onAccountReset(() => setPrefs(EMPTY)), [])

  return prefs
}
