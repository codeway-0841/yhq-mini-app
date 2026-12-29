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
 * 100%-verified Brilliant Android decision tree (live ADB screenrecord + DOM audit):
 * 1) Parent or Homeschool (`parent_role` = parent | homeschool):
 *    hero -> welcome -> parent_role -> parent_trust -> parent_tools -> parent_ready -> signup
 * 2) Teacher or Learning for myself (`parent_role` = teacher | self):
 *    hero -> welcome -> parent_role -> subject -> [SKIPS motivation & sub_goal!] -> 4 interstitials -> voice -> level -> ...
 * 3) Learner -> Motivation === 'child' (Math OR CS):
 *    hero -> welcome -> subject -> motivation -> parent_trust -> parent_tools -> parent_ready -> signup
 * 4) Learner -> Motivation === 'school': shows `sub_goal`; Career / Staying sharp skip `sub_goal`.
 * 5) 4 Interstitials -> Voice -> Level (live Brilliant Android has NO `educators` interstitial and NO `age` step).
 * 6) CS (ALL 4 levels): level -> complete -> daily_goal -> daily_routine -> notifications -> signup (ZERO diagnostics).
 * 7) Math:
 *    - level === 'calculus': goal -> calculus_start -> (Calculus => complete | Advanced Algebra => diagnostic_intro..3 -> summary|complete) -> notifications -> signup
 *    - level !== 'calculus': goal -> diagnostic_intro -> diagnostic_1..3 -> (summary | complete) -> notifications -> signup
 */
export function getActiveOnboardingSteps(
  state: Pick<
    OnboardingState,
    'persona' | 'parentRole' | 'subject' | 'motivation' | 'level' | 'calculusStart' | 'diagnostics'
  >,
): OnboardingStep[] {
  // 1) Short 7-screen Parent / Homeschool branch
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

  // 2) Learner picking "Helping my child learn" jumps straight into Parent Trust flow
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
    // Teacher / Learning for myself -> skips Motivation & Sub-goal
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
    'interstitial_area',
    'interstitial_ask',
    'voice',
    'level',
  )

  if (state.subject === 'cs') {
    steps.push('complete', 'daily_goal', 'daily_routine', 'notifications', 'signup')
    return steps
  }

  steps.push('goal')
  if (state.level === 'calculus') {
    steps.push('calculus_start')
    if (state.calculusStart === 'calculus') {
      steps.push('complete', 'notifications', 'signup')
      return steps
    }
  }

  steps.push('diagnostic_intro', 'diagnostic_1', 'diagnostic_2', 'diagnostic_3')
  steps.push(
    shouldShowDiagnosticSummary(state.diagnostics ?? {}) ? 'diagnostic_summary' : 'complete',
    'notifications',
    'signup',
  )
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

export function isProgressHeaderHidden(step: OnboardingStep, subject?: string | null): boolean {
  if (HIDDEN_PROGRESS_STEPS.has(step)) return true
  // Live ADB verified: Math notifications shows `<` Go back ONLY; CS notifications keeps the 3-segment bar + mute.
  if (step === 'notifications' && subject !== 'cs') return true
  return false
}

/**
 * Live ADB frame-verified 3-segment progress bar values.
 * Key invariant: tapping radio cards on the current step NEVER causes the current step's
 * progress bar to jump or shrink (`vid2_sheet02` t=12s..23s), while progressing forward
 * remains strictly monotonic across every branch.
 */
const STEP_SEGMENTS_BASE: Partial<Record<OnboardingStep, [number, number, number]>> = {
  parent_role: [12, 0, 0],
  subject: [16, 0, 0],
  motivation: [28, 0, 0],
  sub_goal: [38, 0, 0],
  parent_trust: [48, 0, 0],
  interstitial_plan: [48, 0, 0],
  interstitial_tiles: [60, 0, 0],
  educators: [68, 0, 0],
  interstitial_area: [72, 0, 0],
  parent_tools: [82, 0, 0],
  interstitial_ask: [84, 0, 0],
  voice: [92, 0, 0],
  age: [96, 0, 0],
  level: [100, 34, 0],
  goal: [100, 68, 0],
  calculus_start: [100, 88, 0],
  diagnostic_intro: [100, 100, 14],
  diagnostic_1: [100, 100, 38],
  diagnostic_2: [100, 100, 62],
  diagnostic_3: [100, 100, 84],
  diagnostic_summary: [100, 100, 95],
}

export function getOnboardingSegments(
  step: OnboardingStep,
  activeSteps: OnboardingStep[],
): [number, number, number] {
  const isCs = !activeSteps.includes('goal') && activeSteps.includes('daily_goal')
  if (isProgressHeaderHidden(step, isCs ? 'cs' : 'math')) return [0, 0, 0]
  if (!activeSteps.includes(step)) return [0, 0, 0]

  if (isCs) {
    if (step === 'complete') return [100, 56, 0]
    if (step === 'daily_goal') return [100, 76, 0]
    if (step === 'daily_routine') return [100, 94, 0]
    if (step === 'notifications') return [100, 100, 92]
  } else {
    if (step === 'complete') return [100, 100, 95]
    if (step === 'daily_goal') return [100, 100, 97]
    if (step === 'daily_routine') return [100, 100, 99]
  }

  return STEP_SEGMENTS_BASE[step] ?? [100, 100, 95]
}

export const ONBOARDING_STORAGE_KEY = 'kivvi-onboarding-profile'
export const ONBOARDING_DRAFT_KEY = 'kivvi-onboarding-draft'
