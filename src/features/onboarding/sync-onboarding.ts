import { api, type OnboardingProfileInput } from '../../shared/api'
import { onAccountReset } from '../../shared/lib/account-events'
import { ONBOARDING_DRAFT_KEY, ONBOARDING_STORAGE_KEY, type OnboardingState, type OnboardingStep } from './types'

// Clear all account-owned onboarding storage on account switch (canonical reset registry)
onAccountReset(() => {
  try {
    localStorage.removeItem(ONBOARDING_STORAGE_KEY)
    localStorage.removeItem(ONBOARDING_DRAFT_KEY)
  } catch {
    // ignore storage errors
  }
})

export interface OnboardingDraft {
  step: OnboardingStep
  answers: OnboardingState
  cameFromSignIn: boolean
}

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

export function saveOnboardingDraft(draft: OnboardingDraft): void {
  try {
    localStorage.setItem(ONBOARDING_DRAFT_KEY, JSON.stringify(draft))
  } catch {
    // ignore storage errors
  }
}

export function readOnboardingDraft(): OnboardingDraft | null {
  try {
    const raw = localStorage.getItem(ONBOARDING_DRAFT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<OnboardingDraft>
    if (typeof parsed.step !== 'string' || !parsed.answers || typeof parsed.answers !== 'object') return null
    return {
      step: parsed.step as OnboardingStep,
      answers: parsed.answers as OnboardingState,
      cameFromSignIn: Boolean(parsed.cameFromSignIn),
    }
  } catch {
    return null
  }
}

export function clearOnboardingDraft(): void {
  try {
    localStorage.removeItem(ONBOARDING_DRAFT_KEY)
  } catch {
    // ignore storage errors
  }
}

/**
 * Persist onboarding profile to PostgreSQL when userId is authenticated.
 * Keeps local copy if unauthenticated so it can sync after sign-in.
 * One bounded retry covers transient network hiccups during first launch.
 */
export async function syncOnboardingProfile(
  userId: string | null | undefined,
  payload?: OnboardingProfileInput | null,
): Promise<boolean> {
  const data = payload ?? readPendingOnboardingProfile()
  if (!data) return false
  if (payload) savePendingOnboardingProfile(payload)
  if (!userId || userId === '0') return false
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      await api.saveOnboardingProfile(userId, data)
      return true
    } catch {
      // retry once before reporting failure
    }
  }
  return false
}
