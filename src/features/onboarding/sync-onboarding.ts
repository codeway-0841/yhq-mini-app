import { api, type OnboardingProfileInput } from '../../shared/api'
import { onAccountReset } from '../../shared/lib/account-events'
import { ONBOARDING_STORAGE_KEY } from './types'

// Clear local onboarding profile on account switch (canonical reset registry)
onAccountReset(() => {
  try {
    localStorage.removeItem(ONBOARDING_STORAGE_KEY)
  } catch {
    // ignore storage errors
  }
})

export function savePendingOnboardingProfile(payload: OnboardingProfileInput): void {
  try {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // ignore storage errors
  }
}

export function readPendingOnboardingProfile(): OnboardingProfileInput | null {
  try {
    const raw = localStorage.getItem(ONBOARDING_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as OnboardingProfileInput
  } catch {
    return null
  }
}

/**
 * Persist onboarding profile to PostgreSQL when userId is authenticated.
 * Keeps local copy if unauthenticated so it can sync after sign-in.
 */
export async function syncOnboardingProfile(
  userId: string | null | undefined,
  payload?: OnboardingProfileInput | null,
): Promise<boolean> {
  const data = payload ?? readPendingOnboardingProfile()
  if (!data) return false
  if (payload) savePendingOnboardingProfile(payload)
  if (!userId || userId === '0') return false
  try {
    await api.saveOnboardingProfile(userId, data)
    return true
  } catch {
    return false
  }
}
