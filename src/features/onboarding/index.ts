export { default as Onboarding, OB_TIMING, type OnboardingProps } from './Onboarding'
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
