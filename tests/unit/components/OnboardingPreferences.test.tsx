import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type { OnboardingProfileInput } from '../../../src/shared/api'
import { useOnboardingPreferences } from '../../../src/features/onboarding'
import { fromOnboardingProfile } from '../../../src/features/onboarding/use-onboarding-preferences'
import { savePendingOnboardingProfile } from '../../../src/features/onboarding/sync-onboarding'
import { selectDailyPlan } from '../../../src/features/dashboard/next-step'
import { emitAccountReset } from '../../../src/shared/lib/account-events'

const localProfile: OnboardingProfileInput = {
  persona: 'learner',
  subject: 'math',
  motivation: 'sharp',
  voiceStyle: 'melodic',
  voiceEnabled: true,
  age: 15,
  level: 'algebra',
  customGoal: '',
  diagnostics: { diagnostic_1: 'yes', diagnostic_2: 'yes', diagnostic_3: 'no' },
  dailyGoalMinutes: 10,
}

describe('Onboarding preferences consumption', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('reads local pending onboarding profile without auth', () => {
    savePendingOnboardingProfile(localProfile)
    const { result } = renderHook(() => useOnboardingPreferences(null))
    expect(result.current.dailyGoalMinutes).toBe(10)
    expect(result.current.level).toBe('algebra')
    expect(result.current.subject).toBe('math')
    expect(result.current.diagnostics?.diagnostic_3).toBe('no')
  })

  it('maps the server onboarding profile (including recommendedLevel) into preferences', () => {
    const mapped = fromOnboardingProfile({
      ...localProfile,
      dailyGoalMinutes: 30,
      recommendedLevel: 'advanced',
    })
    expect(mapped.dailyGoalMinutes).toBe(30)
    expect(mapped.recommendedLevel).toBe('advanced')
    expect(mapped.level).toBe('algebra')
    expect(fromOnboardingProfile(null).dailyGoalMinutes).toBeNull()
  })

  it('clears preferences on account reset', () => {
    savePendingOnboardingProfile(localProfile)
    const { result } = renderHook(() => useOnboardingPreferences(null))
    expect(result.current.dailyGoalMinutes).toBe(10)
    act(() => emitAccountReset())
    expect(result.current.dailyGoalMinutes).toBeNull()
    expect(result.current.subject).toBeNull()
  })

  it('caps a new daily plan to the onboarding goal but never truncates a resume session', () => {
    const base = {
      remainingSessionItems: 0,
      unresolvedMistakes: 0,
      dueReviews: 0,
      hasCurrentTopic: true,
      allTopicsComplete: false,
    }
    expect(selectDailyPlan({ ...base, dailyGoalMinutes: 10 }).itemCount).toBe(8)
    expect(selectDailyPlan({ ...base, dailyGoalMinutes: 20 }).itemCount).toBe(16)
    expect(selectDailyPlan({ ...base, dailyGoalMinutes: 30 }).itemCount).toBe(20)
    expect(selectDailyPlan({ ...base, dailyGoalMinutes: 60 }).itemCount).toBe(20)
    expect(selectDailyPlan({ ...base, dailyGoalMinutes: null }).itemCount).toBe(10)
    expect(selectDailyPlan({ ...base, remainingSessionItems: 19, dailyGoalMinutes: 10 }).itemCount).toBe(19)
  })
})
