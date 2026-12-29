export type OnboardingStep =
  | 'hero'
  | 'signin'
  | 'welcome'
  | 'parent_role'
  | 'parent_trust'
  | 'parent_tools'
  | 'parent_ready'
  | 'subject'
  | 'motivation'
  | 'sub_goal'
  | 'interstitial_plan'
  | 'interstitial_tiles'
  | 'educators'
  | 'interstitial_area'
  | 'interstitial_ask'
  | 'voice'
  | 'age'
  | 'level'
  | 'goal'
  | 'calculus_start'
  | 'diagnostic_intro'
  | 'diagnostic_1'
  | 'diagnostic_2'
  | 'diagnostic_3'
  | 'diagnostic_summary'
  | 'complete'
  | 'daily_goal'
  | 'daily_routine'
  | 'notifications'
  | 'signup'

export type OnboardingPersona = 'learner' | 'parent_teacher'
export type ParentRole = 'parent' | 'homeschool' | 'teacher' | 'self'
export type CalculusStartChoice = 'advanced_algebra' | 'calculus'
export type DailyGoalMinutes = 10 | 20 | 30 | 60
export type StudyRoutine = 'morning' | 'afternoon' | 'night' | 'other'
export type DiagnosticConfidence = 'no' | 'maybe' | 'yes'

/**
 * Brilliant Android diagnostic routing (ADB-verified):
 * - Confident combinations (e.g. Yes,Yes,Yes) -> "Based on your answers, we'll start with <topic>."
 * - Any "Maybe" or all "No" -> direct knowledge-graph finale ("We have everything you need.").
 */
export function shouldShowDiagnosticSummary(
  diagnostics: Record<string, DiagnosticConfidence>,
): boolean {
  const values = ['diagnostic_1', 'diagnostic_2', 'diagnostic_3'].map((k) => diagnostics[k])
  if (values.some((v) => !v)) return false
  if (values.includes('maybe')) return false
  return values.some((v) => v === 'yes')
}

export interface OnboardingState {
  persona: OnboardingPersona
  parentRole: ParentRole | null
  subject: string | null
  motivation: string | null
  subGoal: string | null
  voiceStyle: 'melodic' | 'deep' | null
  voiceEnabled: boolean
  age: string
  level: string | null
  calculusStart: CalculusStartChoice | null
  customGoal: string
  goalPhotoName: string | null
  diagnostics: Record<string, DiagnosticConfidence>
  dailyGoalMinutes: DailyGoalMinutes | null
  studyRoutine: StudyRoutine | null
  notificationsAllowed: boolean
}

/**
 * 100%-verified Brilliant Android decision tree (captured from org.brilliant.android):
 * 1) Parent or Homeschool (`parent_role` = parent | homeschool):
 *    hero -> welcome -> parent_role -> parent_trust -> parent_tools -> parent_ready -> signup ("Create your parent profile")
 * 2) Teacher or Learning for myself (`parent_role` = teacher | self):
 *    hero -> welcome -> parent_role -> subject -> [SKIPS motivation & sub_goal!] -> 4 interstitials -> voice -> age -> level -> ...
 * 3) Learner -> Motivation === 'child' (Math OR CS):
 *    hero -> welcome -> subject -> motivation -> parent_trust -> parent_tools -> parent_ready -> signup ("Create your parent profile")
 * 4) Learner -> Motivation === 'school': shows subject-specific `sub_goal`; Career / Staying sharp skip `sub_goal`.
 * 5) CS (ALL 4 levels): level -> complete -> daily_goal -> daily_routine -> notifications -> signup (ZERO diagnostics).
 * 6) Math (aligned with Brilliant web NUX — daily goal & routine apply to both subjects):
 *    - level === 'calculus': goal -> calculus_start -> (Calculus => complete | Advanced Algebra => diagnostic_intro..3 -> complete)
 *    - level !== 'calculus': goal -> diagnostic_intro -> diagnostic_1..3 -> complete
 *    -> daily_goal -> daily_routine -> notifications -> signup
 */
export function getActiveOnboardingSteps(
  state: Pick<
    OnboardingState,
    'persona' | 'parentRole' | 'subject' | 'motivation' | 'level' | 'calculusStart' | 'diagnostics'
  >,
): OnboardingStep[] {
  // 1) Short 7-screen Parent / Homeschool branch (`A3_homeschool_1..4`, `A5_p1..4`)
  if (
    state.persona === 'parent_teacher' &&
    (state.parentRole === 'parent' || state.parentRole === 'homeschool')
  ) {
    return [
      'hero',
      'welcome',
      'parent_role',
      'parent_trust',
      'parent_tools',
      'parent_ready',
      'signup',
    ]
  }

  // 2) Learner picking "Helping my child learn" jumps straight into Parent Trust flow (`B3_math_child_next`, `C4_cs_child_next`)
  if (state.persona === 'learner' && state.motivation === 'child') {
    return [
      'hero',
      'welcome',
      'subject',
      'motivation',
      'parent_trust',
      'parent_tools',
      'parent_ready',
      'signup',
    ]
  }

  const steps: OnboardingStep[] = ['hero', 'welcome']

  if (state.persona === 'parent_teacher') {
    // Teacher / Learning for myself -> skips Motivation & Sub-goal (`A2_teacher_1`, `A4_self_1..2`)
    steps.push('parent_role', 'subject')
  } else {
    steps.push('subject', 'motivation')
    if (state.motivation === 'school') {
      steps.push('sub_goal')
    }
  }

  steps.push(
    'interstitial_plan',
    'interstitial_tiles',
    'educators',
    'interstitial_area',
    'interstitial_ask',
    'voice',
    'age',
    'level',
  )

  if (state.subject !== 'cs') {
    steps.push('goal')
    if (state.level === 'calculus') {
      steps.push('calculus_start')
      if (state.calculusStart !== 'calculus') {
        steps.push('diagnostic_intro', 'diagnostic_1', 'diagnostic_2', 'diagnostic_3')
      }
    } else {
      steps.push('diagnostic_intro', 'diagnostic_1', 'diagnostic_2', 'diagnostic_3')
    }
    if (shouldShowDiagnosticSummary(state.diagnostics ?? {})) {
      steps.push('diagnostic_summary')
    }
  }

  steps.push('complete', 'daily_goal', 'daily_routine', 'notifications', 'signup')
  return steps
}

export function isParentProfileFlow(
  state: Pick<OnboardingState, 'persona' | 'parentRole' | 'motivation'>,
): boolean {
  return (
    (state.persona === 'parent_teacher' &&
      (state.parentRole === 'parent' || state.parentRole === 'homeschool')) ||
    (state.persona === 'learner' && state.motivation === 'child')
  )
}

const HIDDEN_PROGRESS_STEPS = new Set<OnboardingStep>([
  'hero',
  'signin',
  'welcome',
  'parent_ready',
  'signup',
])

export function isProgressHeaderHidden(step: OnboardingStep): boolean {
  return HIDDEN_PROGRESS_STEPS.has(step)
}

/**
 * Derive the 3-segment progress bar directly from the active decision tree.
 * No hardcoded per-step percentages: adding/removing a step keeps progress monotonic.
 * - Segment 0: intake steps before `level` (for short parent flows: all progress steps)
 * - Segment 1: `level` through `goal` (Math) or the last step (CS)
 * - Segment 2: Math diagnostics/calculus choice through `notifications` (empty for CS/parent)
 */
export function getOnboardingSegments(
  step: OnboardingStep,
  activeSteps: OnboardingStep[],
): [number, number, number] {
  if (isProgressHeaderHidden(step)) return [0, 0, 0]

  const visible = activeSteps.filter((s) => !isProgressHeaderHidden(s))
  const levelIdx = visible.indexOf('level')
  const currentIdx = visible.indexOf(step)
  if (currentIdx < 0) return [0, 0, 0]

  // Short Parent / Homeschool flow: no `level` — single progress segment.
  if (levelIdx < 0) {
    return [Math.round(((currentIdx + 1) / Math.max(1, visible.length)) * 100), 0, 0]
  }

  const seg0 = visible.slice(0, levelIdx)
  const remainder = visible.slice(levelIdx)
  const phase3Idx = remainder.findIndex(
    (s) => s === 'calculus_start' || s === 'diagnostic_intro' || s === 'diagnostic_1',
  )
  const hasPhase3 = phase3Idx >= 0
  const seg1 = hasPhase3 ? remainder.slice(0, phase3Idx) : remainder
  const seg2 = hasPhase3 ? remainder.slice(phase3Idx) : []

  const fill = (segment: OnboardingStep[], indexInSegment: number): number => {
    if (segment.length === 0 || indexInSegment < 0) return 0
    if (indexInSegment >= segment.length - 1) return 100
    return Math.min(100, Math.round(((indexInSegment + 1) / segment.length) * 100))
  }

  if (currentIdx < levelIdx) {
    return [fill(seg0, currentIdx), 0, 0]
  }
  const idx1 = currentIdx - levelIdx
  if (!hasPhase3 || idx1 < phase3Idx) {
    return [100, fill(seg1, idx1), 0]
  }
  return [100, 100, fill(seg2, idx1 - phase3Idx)]
}

export const ONBOARDING_STORAGE_KEY = 'kivvi-onboarding-profile'
export const ONBOARDING_DRAFT_KEY = 'kivvi-onboarding-draft'
