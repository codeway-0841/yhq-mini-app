export type OnboardingStep =
  | 'welcome'
  | 'subject'
  | 'motivation'
  | 'interstitial_plan'
  | 'interstitial_area'
  | 'interstitial_tiles'
  | 'interstitial_proof'
  | 'voice'
  | 'age'
  | 'level'
  | 'goal'
  | 'diagnostic_intro'
  | 'diagnostic_1'
  | 'diagnostic_2'
  | 'diagnostic_3'
  | 'complete'

export type DiagnosticConfidence = 'no' | 'maybe' | 'yes'

export interface OnboardingState {
  subject: string | null
  motivation: string | null
  voiceStyle: 'melodic' | 'deep' | null
  voiceEnabled: boolean
  age: string
  level: string | null
  customGoal: string
  diagnostics: Record<string, DiagnosticConfidence>
}

export const ONBOARDING_STEPS_ORDER: OnboardingStep[] = [
  'welcome',
  'subject',
  'motivation',
  'interstitial_plan',
  'interstitial_area',
  'interstitial_tiles',
  'interstitial_proof',
  'voice',
  'age',
  'level',
  'goal',
  'diagnostic_intro',
  'diagnostic_1',
  'diagnostic_2',
  'diagnostic_3',
  'complete',
]

/**
 * Brilliant.org 1:1 3-segment progress bar mapping:
 * - Segment 0 (Personalization): steps 1..9 (subject .. level)
 * - Segment 1 (Open Goal): step 10 (goal)
 * - Segment 2 (Diagnostics & Complete): steps 11..15 (diagnostic_intro .. complete)
 */
export function getOnboardingSegments(step: OnboardingStep): [number, number, number] {
  const idx = ONBOARDING_STEPS_ORDER.indexOf(step)
  if (idx <= 0) return [0, 0, 0]
  if (idx <= 9) return [Math.round((idx / 9) * 100), 0, 0]
  if (idx === 10) return [100, 50, 0]
  const seg2Pcts = [15, 32, 50, 68, 86]
  return [100, 100, seg2Pcts[idx - 11] ?? 100]
}

export const ONBOARDING_STORAGE_KEY = 'kivvi-onboarding-profile'
