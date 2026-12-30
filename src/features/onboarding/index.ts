export { default as Onboarding, OB_TIMING, type OnboardingProps } from './Onboarding'
export { default as ReturningUserFlow, type ReturningUserFlowProps } from './ReturningUserFlow'
export {
  RUX_STORAGE_KEY,
  RUX_SHORT_DAYS,
  RUX_LONG_DAYS,
  getReturningAbsenceTier,
  readRuxState,
  touchRuxActivity,
  markRuxShownToday,
  type RuxAbsenceTier,
  type RuxStoredState,
} from './rux-state'
export {
  syncOnboardingProfile,
  savePendingOnboardingProfile,
  readPendingOnboardingProfile,
  saveOnboardingDraft,
  readOnboardingDraft,
  clearOnboardingDraft,
  type OnboardingDraft,
} from './sync-onboarding'
export {
  useOnboardingPreferences,
  type OnboardingPreferences,
} from './use-onboarding-preferences'
export {
  computeStartingTopicIndex,
  getStartingTopicLabel,
} from './components/BrilliantWelcomeVisuals'
export {
  getActiveOnboardingSteps,
  isParentProfileFlow,
  isProgressHeaderHidden,
  shouldShowDiagnosticSummary,
  ONBOARDING_STORAGE_KEY,
  ONBOARDING_DRAFT_KEY,
  getOnboardingSegments,
  type OnboardingStep,
  type OnboardingState,
  type OnboardingPersona,
  type ParentRole,
  type CalculusStartChoice,
  type DailyGoalMinutes,
  type StudyRoutine,
  type DiagnosticConfidence,
} from './types'
