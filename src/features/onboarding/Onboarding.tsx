import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUp, Camera, Check, ChevronLeft, Info, Mic, Minus, Volume2, VolumeX, X } from 'lucide-react'
import { useAppStore } from '../../shared/store/useAppStore'
import { useSubjectStore } from '../../shared/store/useSubjectStore'
import { SUBJECTS } from '../../shared/config/subjects'
import { haptics } from '../../platform/haptics'
import { requestNotificationPermission, scheduleDailyStreakReminder } from '../../platform/native'
import { track as trackEvent } from '../../shared/lib/analytics'
import { playSound } from '../../shared/lib/sounds'
import { Button } from '../../shared/components/ui/button'
import { TelegramLoginPanel } from '../auth'
import {
  type KojiGesture,
  KojiMascot,
  preloadOnboardingRive,
} from './KojiMascot'
import {
  getStepAudioKey,
  useKojiSpeech,
} from './koji-speech'
import {
  type AnyLevelId,
  type FinaleBloomStage,
  type WelcomeTrack,
  AskKojiChatStage,
  BrilliantStudioInterstitial,
  CalculusStartDiagramSvg,
  CsLevelSnippet,
  CsSubGoalIconSvg,
  DailyGoalStopwatchSvg,
  DailyRoutineIconSvg,
  EducatorsTrustStage,
  getMathDiagnosticNode,
  getMathDiagnosticPrompt,
  getStartingTopicLabel,
  KnowledgeGraphBloomStage,
  LevelDiagramSvg,
  MathLadderDiagnosticCard,
  MotivationIconSvg,
  NotificationPrePromptCard,
  ParentRoleIconSvg,
  ParentToolsList,
  ParentTrustCarousel,
} from './components/BrilliantWelcomeVisuals'
import {
  BrilliantSubjectFan,
  HeroCarouselStage,
  SubGoalIconSvg,
} from './components/BrilliantSubjectFan'
import {
  type CalculusStartChoice,
  type DailyGoalMinutes,
  type DiagnosticConfidence,
  type OnboardingPersona,
  type OnboardingState,
  type OnboardingStep,
  type ParentRole,
  type StudyRoutine,
  getActiveOnboardingSteps,
  getOnboardingSegments,
  isParentProfileFlow,
  isProgressHeaderHidden,
  shouldShowDiagnosticSummary,
} from './types'
import {
  clearOnboardingDraft,
  readOnboardingDraft,
  saveOnboardingDraft,
  syncOnboardingProfile,
} from './sync-onboarding'

export const OB_TIMING = {
  slide: 300,
} as const

const isUnitTest =
  typeof process !== 'undefined' &&
  Boolean(process.env?.VITEST || process.env?.NODE_ENV === 'test') &&
  typeof window !== 'undefined' &&
  Boolean(window.navigator?.userAgent?.includes('jsdom'))

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

function resolveDarkTheme(theme: 'dark' | 'light' | 'system'): boolean {
  if (theme === 'dark') return true
  if (theme === 'light') return false
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    } catch {
      return true
    }
  }
  return true
}

export interface OnboardingProps {
  onDone: () => void
  authed?: boolean
  /** Preview mode (e.g. opened from Rejimlar while logged in): shows a clean top-left close button on Hero. */
  onExitPreview?: () => void
}

const LIGHT_MINT_WASH = 'linear-gradient(155deg, #EEF1FD 0%, #D6ECF2 48%, #9FE2D7 100%)'
const LIGHT_BLUE_WASH = 'linear-gradient(155deg, #EFF6FB 0%, #D4E2FF 52%, #7294FF 100%)'
const LIGHT_PURPLE_WASH = 'linear-gradient(155deg, #F6F1FF 0%, #DFD0FF 52%, #A57BFF 100%)'
const DARK_MINT_WASH =
  'radial-gradient(125% 115% at 96% 100%, rgba(162,226,218,0.88) 0%, rgba(76,141,138,0.46) 46%, rgba(27,27,29,0) 82%)'
const DARK_BLUE_WASH =
  'radial-gradient(125% 115% at 96% 100%, rgba(126,158,255,0.85) 0%, rgba(56,93,210,0.45) 44%, rgba(27,27,29,0) 80%)'
const DARK_PURPLE_WASH =
  'radial-gradient(125% 115% at 96% 100%, rgba(176,125,255,0.85) 0%, rgba(105,53,196,0.45) 44%, rgba(27,27,29,0) 80%)'

const MOTIVATION_CARDS = [
  { id: 'school' as const, uz: 'O‘qishda a’lo bo‘lish', ru: 'Отлично учиться' },
  { id: 'career' as const, uz: 'Karyera o‘sishi', ru: 'Карьерный рост' },
  { id: 'sharp' as const, uz: 'Aql charxlash', ru: 'Держать ум в тонусе' },
  { id: 'child' as const, uz: 'Farzandimga yordam', ru: 'Помогать ребёнку' },
] as const

const MATH_SCHOOL_SUB_GOALS: readonly {
  id: 'keep_up' | 'get_ahead' | 'homework' | 'exam'
  icon: 'clipboard' | 'rocket' | 'books' | 'medal'
  uz: string
  ru: string
}[] = [
  { id: 'keep_up', icon: 'clipboard', uz: 'Darsdan qolib ketmaslik', ru: 'Успевать на уроках' },
  { id: 'get_ahead', icon: 'rocket', uz: 'Oldinga o‘tib ketish', ru: 'Идти на опережение' },
  { id: 'homework', icon: 'books', uz: 'Uy vazifasida yordam', ru: 'Помощь с домашкой' },
  { id: 'exam', icon: 'medal', uz: 'Imtihonga tayyorlanish', ru: 'Подготовка к экзамену' },
]

const CS_SCHOOL_SUB_GOALS: readonly {
  id: 'keep_up' | 'get_ahead' | 'learn_new' | 'exam'
  uz: string
  ru: string
}[] = [
  { id: 'keep_up', uz: 'Darsdan qolib ketmaslik', ru: 'Успевать на уроках' },
  { id: 'get_ahead', uz: 'Oldinga o‘tib ketish', ru: 'Идти на опережение' },
  { id: 'learn_new', uz: 'Yangi narsa o‘rganish', ru: 'Узнать что-то новое' },
  { id: 'exam', uz: 'Imtihonga tayyorlanish', ru: 'Подготовка к экзамену' },
]

const CALCULUS_START_CARDS: readonly {
  id: CalculusStartChoice
  recommended?: boolean
  uz: string
  ru: string
}[] = [
  { id: 'advanced_algebra', recommended: true, uz: 'Yuqori algebra', ru: 'Продвинутая алгебра' },
  { id: 'calculus', uz: 'Matematik analiz', ru: 'Матанализ' },
]

const MATH_LEVEL_CARDS: readonly {
  id: AnyLevelId
  uz: string
  ru: string
  descUz: string
  descRu: string
}[] = [
  {
    id: 'arithmetic',
    uz: 'Arifmetika',
    ru: 'Арифметика',
    descUz: 'Noldan boshlayman',
    descRu: 'Начну с основ',
  },
  {
    id: 'basic_algebra',
    uz: 'Boshlang‘ich algebra',
    ru: 'Базовая алгебра',
    descUz: 'Oddiy tenglamalar',
    descRu: 'Простые уравнения',
  },
  {
    id: 'algebra',
    uz: 'Algebra',
    ru: 'Алгебра',
    descUz: 'Funksiyalar va grafiklar',
    descRu: 'Графики функций',
  },
  {
    id: 'calculus',
    uz: 'Matematik analiz',
    ru: 'Матанализ',
    descUz: 'Hosila va integral',
    descRu: 'Производные и интегралы',
  },
]

const PARENT_ROLE_CARDS: readonly {
  id: ParentRole
  uz: string
  ru: string
}[] = [
  { id: 'parent', uz: 'Ota-onaman', ru: 'Я родитель' },
  { id: 'homeschool', uz: 'Uyda o‘qitaman', ru: 'Домашнее обучение' },
  { id: 'teacher', uz: 'Ustozman', ru: 'Я учитель' },
  { id: 'self', uz: 'O‘zim uchun o‘qiyman', ru: 'Учусь для себя' },
]

const DAILY_GOAL_CARDS: readonly {
  minutes: DailyGoalMinutes
  uz: string
  ru: string
}[] = [
  { minutes: 10, uz: '10 daq', ru: '10 мин' },
  { minutes: 20, uz: '20 daq', ru: '20 мин' },
  { minutes: 30, uz: '30 daq', ru: '30 мин' },
  { minutes: 60, uz: '60 daq', ru: '60 мин' },
]

const DAILY_ROUTINE_CARDS: readonly {
  id: StudyRoutine
  uz: string
  ru: string
}[] = [
  { id: 'morning', uz: 'Ertalabki odat', ru: 'Утренняя привычка' },
  { id: 'afternoon', uz: 'Tushki tanaffus', ru: 'Дневной перерыв' },
  { id: 'night', uz: 'Kechki odat', ru: 'Вечерний ритуал' },
  { id: 'other', uz: 'Boshqa vaqt', ru: 'Другое время' },
]

const CS_LEVEL_CARDS: readonly {
  id: 'cs_beginner' | 'cs_basics' | 'cs_algorithms' | 'cs_advanced'
  uz: string
  ru: string
  descUz: string
  descRu: string
}[] = [
  {
    id: 'cs_beginner',
    uz: 'Yangi boshlovchi',
    ru: 'Начинающий',
    descUz: 'Asoslardan boshlayman.',
    descRu: 'Начну с самых основ.',
  },
  {
    id: 'cs_basics',
    uz: 'Boshlang‘ich',
    ru: 'Базовый',
    descUz: 'Kodni ko‘rganman, lekin yozmaganman.',
    descRu: 'Видел код, но ещё не писал.',
  },
  {
    id: 'cs_algorithms',
    uz: 'O‘rta',
    ru: 'Средний',
    descUz: 'Sikllar bilan oddiy dastur yoza olaman.',
    descRu: 'Пишу простые программы с циклами.',
  },
  {
    id: 'cs_advanced',
    uz: 'Ilg‘or',
    ru: 'Продвинутый',
    descUz: 'Kattaroq dasturlar yozganman.',
    descRu: 'Писал более крупные программы.',
  },
]

/** Brilliant Android 1:1 Borderless Radio Card (Stationary siblings, contextual mint/blue/purple corner glow, ZERO harsh ring!) */
export function BrilliantOptionCard({
  selected,
  dark,
  isCs,
  washTone,
  onClick,
  delayMs = 0,
  className = '',
  children,
}: {
  selected: boolean
  dimmed?: boolean
  dark: boolean
  isCs: boolean
  washTone?: 'mint' | 'blue' | 'purple'
  onClick: () => void
  delayMs?: number
  className?: string
  children: React.ReactNode
}) {
  const tone = washTone ?? (isCs ? 'purple' : 'blue')
  const wash = dark
    ? tone === 'mint'
      ? DARK_MINT_WASH
      : tone === 'purple'
        ? DARK_PURPLE_WASH
        : DARK_BLUE_WASH
    : tone === 'mint'
      ? LIGHT_MINT_WASH
      : tone === 'purple'
        ? LIGHT_PURPLE_WASH
        : LIGHT_BLUE_WASH

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      style={{ animationDelay: `${delayMs}ms` }}
      className={`br-card-pop group relative flex h-[232px] cursor-pointer flex-col items-center overflow-hidden rounded-2xl border bg-[var(--ob-card)] px-4 py-6 text-center transition-[transform,background-color,border-color] duration-200 ease-out hover:bg-[var(--ob-card-hover)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary md:h-[234px] md:w-[178px] ${
        dark
          ? selected
            ? 'border-white/[0.14]'
            : 'border-white/[0.06]'
          : selected
            ? 'border-black/[0.12]'
            : 'border-black/[0.05]'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        style={{
          backgroundImage: wash,
          transformOrigin: '96% 100%',
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`pointer-events-none absolute inset-0 rounded-2xl transition-[opacity,transform] duration-450 ${
          selected ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
        }`}
      />
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-between">
        {children}
      </div>
    </button>
  )
}

/** Brilliant Android 1:1 Continue CTA — inverted 3D active pill + opaque flat dark/gray disabled pill. */
export function BrilliantCtaButton({
  disabled,
  className = '',
  onClick,
  children,
}: {
  disabled?: boolean
  className?: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Button
      type="button"
      variant="secondary"
      disabled={disabled}
      onClick={onClick}
      block
      className={`ob-cta-btn mx-auto h-[52px] max-w-[356px] text-[16px] disabled:opacity-100 disabled:shadow-none ${className}`}
    >
      {children}
    </Button>
  )
}

const INITIAL_ONBOARDING_STATE: OnboardingState = {
  persona: 'learner',
  parentRole: null,
  subject: null,
  motivation: null,
  subGoal: null,
  voiceStyle: null,
  voiceEnabled: true,
  age: '',
  level: null,
  calculusStart: null,
  customGoal: '',
  goalPhotoName: null,
  diagnostics: {},
  dailyGoalMinutes: null,
  studyRoutine: null,
  notificationsAllowed: false,
}

export default function Onboarding({ onDone, authed = false, onExitPreview }: OnboardingProps) {
  const instant = useMemo(() => isUnitTest || prefersReducedMotion(), [])
  const lang = useAppStore((s) => s.settings.language)
  const themeSetting = useAppStore((s) => s.settings.theme)
  const userId = useAppStore((s) => s.user?.id)
  const setSubject = useSubjectStore((s) => s.setSubject)
  const ru = lang === 'ru'
  const isDark = useMemo(() => resolveDarkTheme(themeSetting), [themeSetting])

  const { isSpeaking, speakClip, stop: stopKojiSpeech } = useKojiSpeech()

  const initialDraft = useMemo(() => readOnboardingDraft(), [])
  const [answers, setAnswers] = useState<OnboardingState>(() =>
    initialDraft ? { ...INITIAL_ONBOARDING_STATE, ...initialDraft.answers } : INITIAL_ONBOARDING_STATE,
  )
  const [currentStep, setCurrentStep] = useState<OnboardingStep>(() => {
    if (!initialDraft) return 'hero'
    const restored = getActiveOnboardingSteps({
      persona: initialDraft.answers.persona ?? 'learner',
      parentRole: initialDraft.answers.parentRole ?? null,
      subject: initialDraft.answers.subject ?? null,
      motivation: initialDraft.answers.motivation ?? null,
      level: initialDraft.answers.level ?? null,
      calculusStart: initialDraft.answers.calculusStart ?? null,
      diagnostics: initialDraft.answers.diagnostics ?? {},
    })
    return restored.includes(initialDraft.step) ? initialDraft.step : 'hero'
  })
  const [animating, setAnimating] = useState(false)
  const [showAgeInfo, setShowAgeInfo] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [finaleStage, setFinaleStage] = useState<FinaleBloomStage>(() =>
    instant ? 'constellation' : 'solo',
  )
  const [finaleFading, setFinaleFading] = useState(false)
  const [diagnosticSummaryPhase, setDiagnosticSummaryPhase] = useState<'reviewing' | 'ready'>('reviewing')
  const [kojiGesture, setKojiGesture] = useState<{ kind: KojiGesture; seq: number }>({
    kind: 'yesAnd',
    seq: 0,
  })
  const [micListening, setMicListening] = useState(false)
  const [micError, setMicError] = useState<string | null>(null)
  const [cameFromSignIn, setCameFromSignIn] = useState(initialDraft?.cameFromSignIn ?? false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const track: WelcomeTrack = answers.subject === 'cs' ? 'cs' : 'math'
  const isCs = track === 'cs'
  const isParentProfile = isParentProfileFlow(answers)

  const activeSteps = useMemo(
    () =>
      getActiveOnboardingSteps({
        persona: answers.persona,
        parentRole: answers.parentRole,
        subject: answers.subject,
        motivation: answers.motivation,
        level: answers.level,
        calculusStart: answers.calculusStart,
        diagnostics: answers.diagnostics,
      }),
    [
      answers.calculusStart,
      answers.diagnostics,
      answers.level,
      answers.motivation,
      answers.parentRole,
      answers.persona,
      answers.subject,
    ],
  )

  const currentIdx = activeSteps.indexOf(currentStep)
  const segments = useMemo(
    () => getOnboardingSegments(currentStep, activeSteps),
    [activeSteps, currentStep],
  )

  // Header visibility matches Brilliant Android 1:1 across EVERY branch (ADB-verified):
  // - hero / parent_ready / signup (after normal intake): no header!
  // - signin / welcome / Math notifications / signup (from Sign In): `<` back button ONLY
  // - CS notifications & all progress screens: `<` back + 3-segment green bar (+ mute from `level` onward)
  const showBackOnlyHeader =
    currentStep === 'signin' ||
    currentStep === 'welcome' ||
    (currentStep === 'notifications' && !isCs) ||
    (currentStep === 'signup' && cameFromSignIn)
  const showProgressHeader = !isProgressHeaderHidden(currentStep, answers.subject)
  const muteStartIdx = activeSteps.indexOf('level')
  const showMuteBtn =
    currentIdx >= 0 &&
    muteStartIdx >= 0 &&
    currentIdx >= muteStartIdx &&
    currentStep !== 'signup' &&
    (currentStep !== 'notifications' || isCs)

  const triggerKojiGesture = useCallback((kind: KojiGesture) => {
    setKojiGesture((g) => ({ kind, seq: g.seq + 1 }))
  }, [])

  useEffect(() => {
    preloadOnboardingRive()
    return () => stopKojiSpeech()
  }, [stopKojiSpeech])

  // Resume support: persist step + answers so a reload or WebView kill never loses progress.
  useEffect(() => {
    if (currentStep === 'hero' && answers === INITIAL_ONBOARDING_STATE) return
    saveOnboardingDraft({ step: currentStep, answers, cameFromSignIn })
  }, [answers, cameFromSignIn, currentStep])

  // Step-level funnel telemetry (no-op for anonymous preview per analytics guard).
  useEffect(() => {
    if (currentStep === 'hero') return
    trackEvent('onboarding_step_view', {
      step_name: currentStep,
      progress_bar_value: Math.round((segments[0] + segments[1] + segments[2]) / 3),
      progress_bar_max: 100,
    })
  }, [currentStep, segments])

  // Play real studio Neural MP3 clips synchronized with Koji Rive `isTalking`
  useEffect(() => {
    if (instant || !answers.voiceEnabled || !answers.voiceStyle) return
    if (
      currentStep === 'hero' ||
      currentStep === 'signin' ||
      currentStep === 'parent_trust' ||
      currentStep === 'voice' ||
      currentStep === 'signup'
    ) {
      return
    }
    const clipKey = getStepAudioKey(currentStep, track)
    if (clipKey) {
      speakClip(clipKey, {
        style: answers.voiceStyle,
        enabled: answers.voiceEnabled,
      })
    } else {
      stopKojiSpeech()
    }
  }, [answers.voiceEnabled, answers.voiceStyle, currentStep, instant, speakClip, stopKojiSpeech, track])

  // Brilliant web NUX diagnostic summary 2-beat:
  // "Okay, let me look these over." -> "Based on your answers, we'll start with <topic>."
  useEffect(() => {
    if (currentStep !== 'diagnostic_summary') {
      setDiagnosticSummaryPhase('reviewing')
      return
    }
    if (instant) {
      setDiagnosticSummaryPhase('ready')
      return
    }
    setDiagnosticSummaryPhase('reviewing')
    const t = window.setTimeout(() => setDiagnosticSummaryPhase('ready'), 1100)
    return () => window.clearTimeout(t)
  }, [currentStep, instant])

  // Brilliant Android 4-stage knowledge-graph finale (ADB-verified `ev_08_complete_4stage_bloom.png`):
  // 1) `solo` ("We have everything you need.") -> 2) `topics` (labeled bars bloom) ->
  // 3) `stars` ("I know where we should start." + starfield + ringed target star) ->
  // 4) `constellation` ("There's no limit to how far you can go." + glowing SVG graph network)
  useEffect(() => {
    if (currentStep !== 'complete') {
      setFinaleStage(instant ? 'constellation' : 'solo')
      setFinaleFading(false)
      return
    }
    if (instant) {
      setFinaleStage('constellation')
      setFinaleFading(false)
      return
    }
    setFinaleStage('solo')
    setFinaleFading(false)
    const timers = [
      window.setTimeout(() => setFinaleStage('topics'), 1100),
      window.setTimeout(() => setFinaleFading(true), 2200),
      window.setTimeout(() => {
        setFinaleStage('stars')
        setFinaleFading(false)
      }, 2480),
      window.setTimeout(() => setFinaleFading(true), 3650),
      window.setTimeout(() => {
        setFinaleStage('constellation')
        setFinaleFading(false)
      }, 3920),
    ]
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [currentStep, instant])

  const goToStep = useCallback(
    (nextStep: OnboardingStep) => {
      if (animating && !instant) return
      if (instant) {
        setCurrentStep(nextStep)
        return
      }
      setAnimating(true)
      window.setTimeout(() => {
        setCurrentStep(nextStep)
        setAnimating(false)
      }, 110)
    },
    [animating, instant],
  )

  const handleSubjectSelect = useCallback(
    (id: 'math' | 'cs') => {
      triggerKojiGesture('successSmall')
      setAnswers((prev) => {
        if (prev.subject === id) return prev
        const nextCards = id === 'cs' ? CS_LEVEL_CARDS : MATH_LEVEL_CARDS
        const validLevel = nextCards.some((c) => c.id === prev.level) ? prev.level : null
        return {
          ...prev,
          subject: id,
          level: validLevel,
          diagnostics: {},
        }
      })
    },
    [triggerKojiGesture],
  )

  const buildProfilePayload = useCallback(
    (notificationsOverride?: boolean) => {
      const parsedAge = Number.parseInt(answers.age, 10)
      const ageVal = Number.isInteger(parsedAge) && parsedAge >= 5 && parsedAge <= 120 ? parsedAge : null
      return {
        persona: answers.persona,
        parentRole: answers.parentRole ?? undefined,
        subject: answers.subject ?? 'math',
        motivation: answers.motivation ?? 'sharp',
        subGoal: answers.subGoal ?? undefined,
        voiceStyle: answers.voiceStyle ?? 'melodic',
        voiceEnabled: answers.voiceEnabled,
        age: ageVal,
        level: answers.level ?? (isCs ? 'cs_basics' : 'basic_algebra'),
        customGoal: answers.customGoal.trim().slice(0, 300),
        diagnostics: answers.diagnostics,
        dailyGoalMinutes: answers.dailyGoalMinutes ?? undefined,
        studyRoutine: answers.studyRoutine ?? undefined,
        notificationsAllowed: notificationsOverride ?? answers.notificationsAllowed,
      }
    },
    [answers, isCs],
  )

  const finishAndSave = useCallback(
    async (opts?: { notificationsAllowed?: boolean; resolvedUserId?: string | null }) => {
      if (submitting) return
      setSubmitting(true)
      stopKojiSpeech()
      const payload = buildProfilePayload(opts?.notificationsAllowed)
      // Map the Brilliant intake subject to the real KIVVI subject catalog (shared/subjects.ts).
      if (answers.subject === 'math' && SUBJECTS.some((s) => s.id === 'matematika' && s.available)) {
        setSubject('matematika')
      } else if (answers.subject === 'yhq' || answers.subject === 'rustili') {
        setSubject(answers.subject)
      }
      const effectiveUid = opts?.resolvedUserId ?? (authed ? userId : null)
      const synced = await syncOnboardingProfile(effectiveUid, payload)
      trackEvent('onboarding_complete', {
        subject: payload.subject,
        synced,
        daily_goal_minutes: payload.dailyGoalMinutes ?? 0,
      })
      clearOnboardingDraft()
      setSubmitting(false)
      onDone()
    },
    [answers.subject, authed, buildProfilePayload, onDone, setSubject, stopKojiSpeech, submitting, userId],
  )

  const handleHeroStart = useCallback(
    (persona: OnboardingPersona) => {
      haptics.impact('light')
      playSound('continue')
      setCameFromSignIn(false)
      setAnswers((p) => ({
        ...p,
        persona,
        parentRole: persona === 'learner' ? null : p.parentRole,
      }))
      goToStep('welcome')
    },
    [goToStep],
  )

  const handleHeroLogin = useCallback(() => {
    haptics.selection()
    if (authed) {
      clearOnboardingDraft()
      onDone()
      return
    }
    goToStep('signin')
  }, [authed, goToStep, onDone])

  const handleNotificationsChoice = useCallback(
    async (allow: boolean) => {
      haptics.impact('light')
      playSound('continue')
      let granted = allow
      if (allow && !isUnitTest) {
        try {
          granted = await requestNotificationPermission()
          if (granted) {
            void scheduleDailyStreakReminder('20:00', ru ? 'ru' : 'uz')
          }
        } catch {
          granted = false
        }
      }
      setAnswers((p) => ({ ...p, notificationsAllowed: granted }))

      if (authed) {
        void finishAndSave({ notificationsAllowed: granted })
      } else {
        await syncOnboardingProfile(null, buildProfilePayload(granted))
        setCameFromSignIn(false)
        goToStep('signup')
      }
    },
    [authed, buildProfilePayload, finishAndSave, goToStep, ru],
  )

  const handleTelegramAuthed = useCallback(() => {
    const freshUserId = useAppStore.getState().user?.id ?? null
    void finishAndSave({ resolvedUserId: freshUserId })
  }, [finishAndSave])

  const handleNext = useCallback(() => {
    haptics.impact('light')
    playSound(currentStep === 'complete' ? 'diagnostic-complete' : 'continue')
    if (currentStep === 'parent_ready' && authed) {
      void finishAndSave()
      return
    }
    const idx = activeSteps.indexOf(currentStep)
    if (idx >= 0 && idx < activeSteps.length - 1) {
      goToStep(activeSteps[idx + 1])
    } else {
      void finishAndSave()
    }
  }, [activeSteps, authed, currentStep, finishAndSave, goToStep])

  const handleBack = useCallback(() => {
    haptics.selection()
    stopKojiSpeech()
    if (currentStep === 'signin') {
      goToStep('hero')
      return
    }
    if (currentStep === 'signup' && cameFromSignIn) {
      setCameFromSignIn(false)
      goToStep('signin')
      return
    }
    const idx = activeSteps.indexOf(currentStep)
    if (idx > 0) {
      goToStep(activeSteps[idx - 1])
    }
  }, [activeSteps, cameFromSignIn, currentStep, goToStep, stopKojiSpeech])

  const handleDiagnosticPick = useCallback(
    (problemKey: string, confidence: DiagnosticConfidence) => {
      haptics.impact('light')
      playSound('diagnostic-answer')
      const nextDiagnostics = { ...answers.diagnostics, [problemKey]: confidence }
      setAnswers((prev) => ({
        ...prev,
        diagnostics: { ...prev.diagnostics, [problemKey]: confidence },
      }))
      if (problemKey === 'diagnostic_3') {
        // Brilliant Android routes by verdict combination: summary card OR direct graph finale.
        goToStep(shouldShowDiagnosticSummary(nextDiagnostics) ? 'diagnostic_summary' : 'complete')
        return
      }
      const idx = activeSteps.indexOf(currentStep)
      if (idx >= 0 && idx < activeSteps.length - 1) {
        goToStep(activeSteps[idx + 1])
      }
    },
    [activeSteps, answers.diagnostics, currentStep, goToStep],
  )

  const handleMicDictation = useCallback(() => {
    haptics.selection()
    if (typeof window === 'undefined') return
    const SpeechRecCtor =
      (window as unknown as { SpeechRecognition?: new () => { lang: string; interimResults: boolean; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void }; webkitSpeechRecognition?: new () => { lang: string; interimResults: boolean; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void } }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => { lang: string; interimResults: boolean; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void } }).webkitSpeechRecognition

    const unsupported = ru
      ? 'Голосовой ввод недоступен в этом браузере. Введите текст вручную.'
      : 'Ovoz bilan kiritish bu brauzerda ishlamaydi. Matnni qo‘lda yozing.'
    if (!SpeechRecCtor) {
      setMicListening(false)
      setMicError(unsupported)
      return
    }
    try {
      const rec = new SpeechRecCtor()
      rec.lang = ru ? 'ru-RU' : 'uz-UZ'
      rec.interimResults = false
      setMicError(null)
      setMicListening(true)
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim()
        if (transcript) {
          setAnswers((p) => ({
            ...p,
            customGoal: p.customGoal ? `${p.customGoal} ${transcript}`.slice(0, 300) : transcript.slice(0, 300),
          }))
        }
      }
      rec.onend = () => setMicListening(false)
      rec.onerror = () => {
        setMicListening(false)
        setMicError(unsupported)
      }
      rec.start()
    } catch {
      setMicListening(false)
      setMicError(unsupported)
    }
  }, [ru])

  const parsedAge = Number.parseInt(answers.age, 10)
  const ageValid = Number.isInteger(parsedAge) && parsedAge >= 5 && parsedAge <= 120

  const canContinue = useMemo(() => {
    if (currentStep === 'parent_role') return Boolean(answers.parentRole)
    if (currentStep === 'subject') return Boolean(answers.subject)
    if (currentStep === 'motivation') return Boolean(answers.motivation)
    if (currentStep === 'sub_goal') return Boolean(answers.subGoal)
    if (currentStep === 'voice') return Boolean(answers.voiceStyle)
    if (currentStep === 'age') return ageValid
    if (currentStep === 'level') return Boolean(answers.level)
    if (currentStep === 'calculus_start') return Boolean(answers.calculusStart)
    if (currentStep === 'daily_goal') return Boolean(answers.dailyGoalMinutes)
    if (currentStep === 'daily_routine') return Boolean(answers.studyRoutine)
    return true
  }, [
    ageValid,
    answers.calculusStart,
    answers.dailyGoalMinutes,
    answers.level,
    answers.motivation,
    answers.parentRole,
    answers.studyRoutine,
    answers.subGoal,
    answers.subject,
    answers.voiceStyle,
    currentStep,
  ])

  const isDiagnosticStep =
    currentStep === 'diagnostic_1' || currentStep === 'diagnostic_2' || currentStep === 'diagnostic_3'
  const isAiScanning = currentStep === 'diagnostic_summary' && diagnosticSummaryPhase === 'reviewing'

  const canvasBg = 'bg-[var(--ob-canvas)] text-[var(--ob-fg)]'
  const headingCls = 'text-[var(--ob-fg)]'
  const subtitleCls = 'text-[var(--ob-muted)]'
  const iconBtnCls = 'text-[var(--ob-fg)] hover:bg-[var(--ob-track)]'

  const muteButton = showMuteBtn ? (
    <button
      type="button"
      onClick={() => {
        const next = !answers.voiceEnabled
        setAnswers((p) => ({ ...p, voiceEnabled: next }))
        playSound(next ? 'toggle-on' : 'toggle-off')
        if (!next) stopKojiSpeech()
        haptics.selection()
      }}
      aria-label={
        answers.voiceEnabled
          ? (ru ? 'Выключить звук' : 'Ovozni o‘chirish')
          : (ru ? 'Включить звук' : 'Ovozni yoqish')
      }
      className={`-mr-1 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full transition-colors active:scale-95 ${iconBtnCls}`}
    >
      {answers.voiceEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
    </button>
  ) : null

  return (
    <main
      data-theme={isDark ? 'dark' : 'light'}
      className={`first-launch-screen relative flex h-full w-full select-none flex-col overflow-x-hidden overflow-y-auto ${canvasBg}`}
    >
      <style>{`
        @keyframes brFadeRise {
          0% { opacity: 0; transform: translate3d(0, 8px, 0); }
          100% { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        @keyframes brCardPop {
          0% { opacity: 0; transform: translate3d(0, 10px, 0) scale(0.97); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        @keyframes brAiScanPulse {
          0%, 100% { opacity: 0.72; }
          50% { opacity: 1; }
        }
        .br-stage-in { animation: brFadeRise 260ms cubic-bezier(0.22, 1, 0.36, 1) both; }
        .br-card-pop { animation: brCardPop 300ms cubic-bezier(0.22, 1, 0.36, 1) both; }
        .br-ai-scan-frame { animation: brAiScanPulse 1.5s ease-in-out infinite; }
        [data-theme='dark'] .ob-cta-btn:disabled {
          background-color: #222225 !important;
          color: #636369 !important;
          box-shadow: 0 3px 0 0 #17171A !important;
        }
        [data-theme='light'] .ob-cta-btn:disabled {
          background-color: #EBEBEF !important;
          color: #9CA3AF !important;
          box-shadow: 0 3px 0 0 #D8D8DE !important;
        }
        @media (prefers-reduced-motion: reduce) {
          .br-stage-in, .br-card-pop, .br-ai-scan-frame { animation: none !important; }
        }
        /* 360x640 va undan past ekranlarda hero + 2 CTA + kirish havolasi
           document scroll yaratmasdan bitta viewport'ga sig'ishi uchun. */
        @media (max-height: 700px) {
          .ob-hero-video-el { max-height: 186px; }
          .ob-hero-title { font-size: 25px; line-height: 31px; }
          .ob-hero-sub { font-size: 13.5px; margin-top: 8px; }
          .ob-hero-cta, .ob-compact-cta { height: 46px; }
          .ob-notif-title { margin-top: 20px; }
        }
      `}</style>

      {/* Brilliant Android 1:1 Cyan/Teal AI-Scanner Viewport Frame (`ev_07` t=138s..140s) */}
      <div
        aria-hidden="true"
        data-ai-scanner={isAiScanning ? 'active' : 'idle'}
        className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-500 ${
          isAiScanning
            ? 'br-ai-scan-frame border border-[#2DD4BF]/50 opacity-100 shadow-[inset_0_0_36px_rgba(45,212,191,0.28)]'
            : 'opacity-0'
        }`}
      />

      <div className="mx-auto flex h-full w-full max-w-[960px] flex-col justify-between">
        {/* Top Navigation Bar — Exact Brilliant Android ChevronLeft alignment (`b_parent_2.png`, `cs_level.png`) */}
        {showProgressHeader ? (
          <header
            className={`mx-auto flex w-full max-w-[780px] shrink-0 items-center gap-2.5 pl-3 pt-[calc(var(--safe-top,0px)+14px)] pb-1.5 ${
              showMuteBtn ? 'pr-3' : 'pr-5'
            }`}
          >
            <button
              type="button"
              onClick={handleBack}
              aria-label={ru ? 'Назад' : 'Orqaga'}
              className={`-ml-1 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full transition-colors active:scale-95 ${iconBtnCls}`}
            >
              <ChevronLeft size={24} strokeWidth={2} />
            </button>

            <div
              role="progressbar"
              aria-label={ru ? 'Прогресс знакомства' : 'Tanishuv jarayoni'}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round((segments[0] + segments[1] + segments[2]) / 3)}
              className="flex flex-1 items-center gap-1.5"
            >
              {segments.map((pct, i) => (
                <div
                  key={i}
                  className="h-[7px] flex-1 overflow-hidden rounded-full bg-[var(--ob-track)]"
                >
                  <div
                    className="h-full rounded-full bg-[var(--ob-progress)] transition-[width] duration-250 ease-out"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              ))}
            </div>

            {muteButton}
          </header>
        ) : showBackOnlyHeader ? (
          <header className="mx-auto flex w-full max-w-[780px] shrink-0 items-center justify-between px-3 pt-[calc(var(--safe-top,0px)+14px)] pb-1.5">
            <button
              type="button"
              onClick={handleBack}
              aria-label={ru ? 'Назад' : 'Orqaga'}
              className={`-ml-1 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full transition-colors active:scale-95 ${iconBtnCls}`}
            >
              <ChevronLeft size={24} strokeWidth={2} />
            </button>
            {muteButton}
          </header>
        ) : currentStep === 'hero' && onExitPreview ? (
          <header className="mx-auto flex w-full max-w-[780px] shrink-0 items-center justify-between px-3 pt-[calc(var(--safe-top,0px)+14px)] pb-1.5">
            <button
              type="button"
              onClick={() => {
                haptics.selection()
                stopKojiSpeech()
                onExitPreview()
              }}
              aria-label={ru ? 'Закрыть' : 'Yopish'}
              className={`-ml-1 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full transition-colors active:scale-95 ${iconBtnCls}`}
            >
              <X size={22} strokeWidth={2} />
            </button>
          </header>
        ) : (
          <div className="pt-[calc(var(--safe-top,0px)+14px)]" />
        )}

        {/* Main Screen Body — Brilliant Android top-anchored airy rhythm (age & signup also top-anchored for Android keyboard!) */}
        <div
          key={currentStep}
          className={`br-stage-in flex flex-1 flex-col items-center px-5 transition-opacity duration-150 ${
            currentStep === 'signin' ||
            currentStep === 'signup' ||
            currentStep === 'welcome' ||
            currentStep === 'parent_ready' ||
            currentStep === 'goal' ||
            currentStep === 'diagnostic_intro' ||
            isDiagnosticStep ||
            currentStep === 'diagnostic_summary' ||
            currentStep === 'notifications'
              ? 'justify-center'
              : 'justify-start pt-5 sm:justify-center sm:pt-0'
          } ${animating ? 'opacity-0' : 'opacity-100'}`}
        >
          {/* DEDICATED SIGN IN SCREEN (Telegram-only, balanced tactile composition) */}
          {currentStep === 'signin' && (
            <div className="flex w-full max-w-[348px] flex-col items-center text-center">
              <KojiMascot
                mode="welcome"
                dark={isDark}
                talking={isSpeaking}
                className="h-[144px] w-[116px]"
              />

              <h1 className={`-mt-1 max-w-[300px] text-balance text-[26px] font-bold leading-[32px] tracking-tight ${headingCls}`}>
                {ru ? 'Войди в свой профиль' : 'Profilingizga kiring'}
              </h1>

              <p className={`mt-2.5 max-w-[290px] text-[15px] font-normal leading-snug ${subtitleCls}`}>
                {ru
                  ? 'Твой прогресс и личный план сохраняются через Telegram'
                  : 'Progressingiz va shaxsiy rejangiz Telegram orqali saqlanadi'}
              </p>

              <div className="mt-8 w-full">
                <TelegramLoginPanel
                  variant="brilliant"
                  dark={isDark}
                  label={ru ? 'Войти через Telegram' : 'Telegram orqali kirish'}
                  onAuthed={handleTelegramAuthed}
                />
              </div>

              <p className={`mt-3.5 text-[12.5px] font-medium opacity-80 ${subtitleCls}`}>
                {ru ? 'Без пароля · Вход в одно касание' : 'Parolsiz · Bir bosishda xavfsiz kirish'}
              </p>
            </div>
          )}
          {/* S01. HERO LANDING (Brilliant Android 1:1 — `br_app_s01.png`) */}
          {currentStep === 'hero' && (
            <div className="flex w-full flex-1 flex-col items-center justify-evenly text-center">
              <div className="ob-hero-video flex w-full justify-center">
                <HeroCarouselStage ru={ru} dark={isDark} />
              </div>

              <div className="flex flex-col items-center">
                <h1
                  className={`ob-hero-title max-w-[330px] text-balance font-serif text-[32px] font-medium leading-[39px] tracking-[-0.015em] sm:max-w-[440px] sm:text-[38px] sm:leading-[44px] ${headingCls}`}
                >
                  {ru ? (
                    <>
                      Твой личный тьютор по <em className="font-serif italic">математике</em> и{' '}
                      <em className="font-serif italic">коду</em>
                    </>
                  ) : (
                    <>
                      Shaxsiy <em className="font-serif italic">matematika</em> va{' '}
                      <em className="font-serif italic">dasturlash</em> ustozingiz
                    </>
                  )}
                </h1>

                <p className={`ob-hero-sub mt-3 max-w-[290px] text-[15px] font-normal leading-snug ${subtitleCls}`}>
                  {ru
                    ? 'Математика и код шаг за шагом с Коджи'
                    : 'Matematika va kodni Koji bilan vizual o‘rganing'}
                </p>
              </div>
            </div>
          )}

          {/* S02. WELCOME INTRO (`ev_04` t=12s: uniform two-line bold typography) */}
          {currentStep === 'welcome' && (
            <div className="flex w-full flex-col items-center text-center">
              <KojiMascot mode="welcome" dark={isDark} talking={isSpeaking} className="h-[192px] w-[150px]" />
              <h1 className={`-mt-2 max-w-[316px] text-balance text-[23px] font-bold leading-[30px] tracking-tight ${headingCls}`}>
                {ru ? 'Привет, я Коджи!' : 'Salom, men Koji!'}
              </h1>
              <p className={`mt-0.5 max-w-[316px] text-balance text-[23px] font-bold leading-[30px] tracking-tight ${headingCls}`}>
                {ru ? 'Я стану твоим личным тьютором.' : 'Sizning shaxsiy ustozingiz bo‘laman.'}
              </p>
            </div>
          )}

          {/* PARENT / TEACHER ROLE (`b_parent_2.png`) */}
          {currentStep === 'parent_role' && (
            <div className="flex w-full flex-col items-center">
              <div className="flex w-full max-w-[520px] items-center gap-3">
                <KojiMascot
                  mode="tutor"
                  dark={isDark}
                  talking={isSpeaking}
                  gesture={kojiGesture.kind}
                  gestureSeq={kojiGesture.seq}
                  className="h-[112px] w-[88px] shrink-0"
                />
                <h1 className={`text-left text-[22px] font-bold leading-[28px] md:text-[24px] ${headingCls}`}>
                  {ru
                    ? 'Сначала расскажи, что привело тебя в KIVVI?'
                    : 'Avval ayting-chi, KIVVIga nima maqsadda kirdingiz?'}
                </h1>
              </div>

              <div
                role="radiogroup"
                aria-label={ru ? 'Роль' : 'Rol'}
                className="mt-5 grid w-full max-w-[356px] grid-cols-2 gap-3 md:mt-10 md:max-w-[748px] md:grid-cols-4"
              >
                {PARENT_ROLE_CARDS.map((card, idx) => {
                  const selected = answers.parentRole === card.id
                  const dimmed = Boolean(answers.parentRole && !selected)
                  return (
                    <BrilliantOptionCard
                      key={card.id}
                      selected={selected}
                      dimmed={dimmed}
                      dark={isDark}
                      isCs={false}
                      washTone="mint"
                      delayMs={idx * 40}
                      onClick={() => {
                        haptics.selection()
                        playSound('assessment-click-option-1')
                        triggerKojiGesture('yesAnd')
                        setAnswers((p) => ({ ...p, parentRole: card.id }))
                      }}
                    >
                      <div className="my-auto flex flex-col items-center gap-4">
                        <ParentRoleIconSvg id={card.id} dark={isDark} />
                        <span
                          className={`text-[14.5px] font-bold leading-snug transition-colors ${
                            isDark
                              ? selected ? 'text-white' : 'text-[#D4D4D8]'
                              : selected ? 'text-[#141414]' : 'text-[#52525B]'
                          }`}
                        >
                          {ru ? card.ru : card.uz}
                        </span>
                      </div>
                    </BrilliantOptionCard>
                  )
                })}
              </div>
            </div>
          )}

          {/* PARENT TRUST SOCIAL PROOF (`b_parent_3.png`) */}
          {currentStep === 'parent_trust' && (
            <div className="flex w-full flex-col items-center text-center">
              <h1 className={`text-[24px] font-bold leading-[30px] ${headingCls}`}>
                {ru ? 'Вы в правильном месте' : 'To‘g‘ri joydasiz'}
              </h1>
              <p className={`mt-2 text-[14.5px] font-normal ${subtitleCls}`}>
                {ru ? 'Почему родители доверяют KIVVI.' : 'Nega ota-onalar KIVVIga ishonadi.'}
              </p>
              <ParentTrustCarousel ru={ru} dark={isDark} talking={isSpeaking} />
            </div>
          )}

          {/* PARENT TOOLS VALUE PROPOSITION (`A3_homeschool_2.png`) */}
          {currentStep === 'parent_tools' && (
            <div className="flex w-full flex-col items-center text-center">
              <h1 className={`max-w-[330px] text-balance text-[23px] font-bold leading-[29px] ${headingCls}`}>
                {ru
                  ? 'KIVVI даёт лучшие инструменты для учёбы вашего ребёнка'
                  : 'KIVVI farzandingiz ta’limi uchun eng yaxshi vositalarni beradi'}
              </h1>
              <ParentToolsList ru={ru} dark={isDark} />
            </div>
          )}

          {/* PARENT READY TRANSITION (`A3_03_subj.png` — solo Koji, no header!) */}
          {currentStep === 'parent_ready' && (
            <div className="flex w-full flex-col items-center text-center">
              <KojiMascot mode="welcome" dark={isDark} talking={isSpeaking} className="h-[188px] w-[144px]" />
              <h1 className={`-mt-2 max-w-[310px] text-balance text-[24px] font-bold leading-[30px] ${headingCls}`}>
                {ru ? 'Начнём обучение вашего ребёнка!' : 'Keling, farzandingizni o‘qitishni boshlaymiz!'}
              </h1>
            </div>
          )}

          {/* S03. SUBJECT SELECTION */}
          {currentStep === 'subject' && (
            <div className="flex w-full flex-col items-center">
              <div className="flex w-full max-w-[540px] items-center gap-3">
                <KojiMascot
                  mode="tutor"
                  dark={isDark}
                  talking={isSpeaking}
                  gesture={kojiGesture.kind}
                  gestureSeq={kojiGesture.seq}
                  className="h-[112px] w-[88px] shrink-0"
                />
                <div className="min-w-0 text-left">
                  <h1 className={`text-[22px] font-bold leading-[28px] md:text-[24px] ${headingCls}`}>
                    {ru ? 'С чего начнём?' : 'Avval nimani o‘rganmoqchisiz?'}
                  </h1>
                  <p className={`mt-1 text-[14px] font-normal leading-snug ${subtitleCls}`}>
                    {ru ? 'Оба предмета откроются позже' : 'Keyin ikkalasini ham o‘qishingiz mumkin'}
                  </p>
                </div>
              </div>
              <BrilliantSubjectFan
                selected={answers.subject}
                ru={ru}
                dark={isDark}
                onSelect={handleSubjectSelect}
              />
            </div>
          )}

          {/* S04. MOTIVATION */}
          {currentStep === 'motivation' && (
            <div className="flex w-full flex-col items-center">
              <div className="flex w-full max-w-[520px] items-center gap-3">
                <KojiMascot
                  mode="tutor"
                  dark={isDark}
                  talking={isSpeaking}
                  gesture={kojiGesture.kind}
                  gestureSeq={kojiGesture.seq}
                  className="h-[112px] w-[88px] shrink-0"
                />
                <h1 className={`text-left text-[22px] font-bold leading-[28px] md:text-[24px] ${headingCls}`}>
                  {ru ? 'Что мотивирует тебя учиться?' : 'O‘qishga sizni nima ruhlantiradi?'}
                </h1>
              </div>

              <div
                role="radiogroup"
                aria-label={ru ? 'Цель' : 'Maqsad'}
                className="mt-5 grid w-full max-w-[356px] grid-cols-2 gap-3 md:mt-10 md:max-w-[748px] md:grid-cols-4"
              >
                {MOTIVATION_CARDS.map((card, idx) => {
                  const selected = answers.motivation === card.id
                  const dimmed = Boolean(answers.motivation && !selected)
                  return (
                    <BrilliantOptionCard
                      key={card.id}
                      selected={selected}
                      dimmed={dimmed}
                      dark={isDark}
                      isCs={isCs}
                      delayMs={idx * 40}
                      onClick={() => {
                        haptics.selection()
                        playSound('assessment-click-option-1')
                        triggerKojiGesture('yesAnd')
                        setAnswers((p) => ({
                          ...p,
                          motivation: card.id,
                          subGoal: p.motivation === card.id ? p.subGoal : null,
                        }))
                      }}
                    >
                      <div className="my-auto flex flex-col items-center gap-4">
                        <MotivationIconSvg id={card.id} dark={isDark} />
                        <span
                          className={`text-[14.5px] font-bold leading-snug transition-colors ${
                            isDark
                              ? selected ? 'text-white' : 'text-[#D4D4D8]'
                              : selected ? 'text-[#141414]' : 'text-[#52525B]'
                          }`}
                        >
                          {ru ? card.ru : card.uz}
                        </span>
                      </div>
                    </BrilliantOptionCard>
                  )
                })}
              </div>
            </div>
          )}

          {/* S05. SCHOOL SUB-GOAL — Math & CS share the same prompt ("What would help most right now?", `ev_09`) */}
          {currentStep === 'sub_goal' && (
            <div className="flex w-full flex-col items-center">
              <div className="flex w-full max-w-[520px] items-center gap-3">
                <KojiMascot
                  mode="tutor"
                  dark={isDark}
                  talking={isSpeaking}
                  gesture={kojiGesture.kind}
                  gestureSeq={kojiGesture.seq}
                  className="h-[112px] w-[88px] shrink-0"
                />
                <h1 className={`text-left text-[22px] font-bold leading-[28px] md:text-[24px] ${headingCls}`}>
                  {ru ? 'Что поможет тебе больше всего сейчас?' : 'Hozir sizga eng ko‘p nima yordam beradi?'}
                </h1>
              </div>

              <div
                role="radiogroup"
                aria-label={ru ? 'Ближайшая цель' : 'Yaqin maqsad'}
                className="mt-5 grid w-full max-w-[356px] grid-cols-2 gap-3 md:mt-10 md:max-w-[748px] md:grid-cols-4"
              >
                {isCs
                  ? CS_SCHOOL_SUB_GOALS.map((card, idx) => {
                      const selected = answers.subGoal === card.id
                      const dimmed = Boolean(answers.subGoal && !selected)
                      return (
                        <BrilliantOptionCard
                          key={card.id}
                          selected={selected}
                          dimmed={dimmed}
                          dark={isDark}
                          isCs
                          delayMs={idx * 40}
                          onClick={() => {
                            haptics.selection()
                            playSound('assessment-click-option-1')
                            triggerKojiGesture('successSmall')
                            setAnswers((p) => ({ ...p, subGoal: card.id }))
                          }}
                        >
                          <div className="my-auto flex flex-col items-center gap-4">
                            <CsSubGoalIconSvg kind={card.id} />
                            <span
                              className={`text-[14.5px] font-bold leading-snug transition-colors ${
                                isDark
                                  ? selected ? 'text-white' : 'text-[#D4D4D8]'
                                  : selected ? 'text-[#141414]' : 'text-[#52525B]'
                              }`}
                            >
                              {ru ? card.ru : card.uz}
                            </span>
                          </div>
                        </BrilliantOptionCard>
                      )
                    })
                  : MATH_SCHOOL_SUB_GOALS.map((card, idx) => {
                      const selected = answers.subGoal === card.id
                      const dimmed = Boolean(answers.subGoal && !selected)
                      return (
                        <BrilliantOptionCard
                          key={card.id}
                          selected={selected}
                          dimmed={dimmed}
                          dark={isDark}
                          isCs={false}
                          delayMs={idx * 40}
                          onClick={() => {
                            haptics.selection()
                            playSound('assessment-click-option-1')
                            triggerKojiGesture('successSmall')
                            setAnswers((p) => ({ ...p, subGoal: card.id }))
                          }}
                        >
                          <div className="my-auto flex flex-col items-center gap-4">
                            <SubGoalIconSvg kind={card.icon} />
                            <span
                              className={`text-[14.5px] font-bold leading-snug transition-colors ${
                                isDark
                                  ? selected ? 'text-white' : 'text-[#D4D4D8]'
                                  : selected ? 'text-[#141414]' : 'text-[#52525B]'
                              }`}
                            >
                              {ru ? card.ru : card.uz}
                            </span>
                          </div>
                        </BrilliantOptionCard>
                      )
                    })}
              </div>
            </div>
          )}

          {/* S06. INTERSTITIAL 1 — Exact Brilliant 1:1 per choice! */}
          {currentStep === 'interstitial_plan' && (
            <div className="flex w-full flex-col items-center text-center">
              <h1 className={`mb-4 max-w-[340px] text-balance text-[22px] font-bold leading-[28px] md:text-[24px] ${headingCls}`}>
                {isCs
                  ? answers.motivation === 'sharp'
                    ? (ru
                        ? 'Будешь учиться на реальных проектах — например, создавать фотофильтры.'
                        : 'Amaliy loyihalar orqali o‘rganasiz — masalan, foto-filtr yaratish.')
                    : (ru
                        ? 'Отмечу, что ты уже знаешь, и составлю личный план.'
                        : 'Bilganlaringizni xaritaga solib, shaxsiy reja tuzaman.')
                  : answers.motivation === 'school' && answers.subGoal === 'exam'
                    ? (ru
                        ? 'Составлю для тебя персональный план подготовки к тесту.'
                        : 'Imtihon uchun shaxsiy o‘quv reja tuzib beraman.')
                    : answers.motivation === 'school' && answers.subGoal === 'homework'
                      ? (ru
                          ? 'Проверю домашнюю работу, найду ошибки и разберём их вместе.'
                          : 'Uy vazifangizni tekshirib, xatolarni birga tushuntirib beraman.')
                      : answers.motivation === 'school' &&
                          (answers.subGoal === 'keep_up' || answers.subGoal === 'get_ahead')
                        ? (ru
                            ? 'Проведу шаг за шагом через каждую интерактивную задачу.'
                            : 'Har bir interaktiv masaladan qadam-baqadam olib o‘taman.')
                        : (ru
                            ? 'Отмечу, что ты уже знаешь, и составлю личный план обучения.'
                            : 'Bilganlaringizni xaritaga solib, shaxsiy reja tuzaman.')}
              </h1>

              {isCs ? (
                answers.motivation === 'sharp' ? (
                  <BrilliantStudioInterstitial
                    artwork="cs_photo_filter"
                    alt={ru ? 'Проект фотофильтра на Python' : 'Python foto-filtr loyihasi'}
                    ru={ru}
                    dark={isDark}
                    talking={isSpeaking}
                  />
                ) : (
                  <BrilliantStudioInterstitial
                    artwork="cs_skill_map"
                    alt={ru ? 'Карта навыков по программированию' : 'Dasturlash ko‘nikmalari xaritasi'}
                    ru={ru}
                    dark={isDark}
                    talking={isSpeaking}
                  />
                )
              ) : answers.motivation === 'school' && answers.subGoal === 'exam' ? (
                <BrilliantStudioInterstitial
                  artwork="math_test_plan"
                  alt={ru ? 'Персональный план подготовки к тесту' : 'Imtihon uchun shaxsiy o‘quv reja'}
                  ru={ru}
                  dark={isDark}
                  talking={isSpeaking}
                />
              ) : answers.motivation === 'school' && answers.subGoal === 'homework' ? (
                <BrilliantStudioInterstitial
                  artwork="math_homework_scan"
                  alt={ru ? 'Проверка домашней работы по алгебре' : 'Uy vazifasini tekshirish'}
                  ru={ru}
                  dark={isDark}
                  talking={isSpeaking}
                />
              ) : answers.motivation === 'school' &&
                (answers.subGoal === 'keep_up' || answers.subGoal === 'get_ahead') ? (
                <BrilliantStudioInterstitial
                  artwork="math_area_model"
                  alt={ru ? 'Пошаговая модель площади (x+5)(y+3)' : '(x+5)(y+3) maydon modeli'}
                  ru={ru}
                  dark={isDark}
                  talking={isSpeaking}
                />
              ) : (
                <BrilliantStudioInterstitial
                  artwork="math_skill_map"
                  alt={ru ? 'Карта навыков по математике' : 'Matematika ko‘nikmalari xaritasi'}
                  ru={ru}
                  dark={isDark}
                  talking={isSpeaking}
                />
              )}
            </div>
          )}

          {/* S07. INTERSTITIAL 2 — Math Guided Sketch vs CS Weak Spots (`vid5_sheet07` 2FA loop + Koji) */}
          {currentStep === 'interstitial_tiles' && (
            <div className="flex w-full flex-col items-center text-center">
              <h1 className={`mb-3 max-w-[340px] text-balance text-[22px] font-bold leading-[28px] md:text-[24px] ${headingCls}`}>
                {isCs
                  ? (ru
                      ? 'Найду слабые места и укреплю их персональной практикой.'
                      : 'Bo‘shliqlarni topib, shaxsiy mashqlar bilan mustahkamlaymiz.')
                  : (ru
                      ? 'Буду рисовать на экране и вести шаг за шагом.'
                      : 'Ekranda ko‘rsatib, qadam-baqadam tushuntiraman.')}
              </h1>
              <BrilliantStudioInterstitial
                artwork={isCs ? 'cs_weak_spots' : 'math_guided_sketch'}
                alt={
                  isCs
                    ? (ru ? 'Укрепление навыка: цикл 2FA на Python' : 'Ko‘nikmani mustahkamlash: Python 2FA sikli')
                    : (ru ? 'Пошаговый разбор (x+4)(x+2)' : '(x+4)(x+2) qadam-baqadam yechimi')
                }
                ru={ru}
                dark={isDark}
                talking={isSpeaking}
              />
            </div>
          )}

          {/* EDUCATORS / LEARNING SCIENCE TRUST SCREEN */}
          {currentStep === 'educators' && (
            <div className="flex w-full flex-col items-center text-center">
              <h1 className={`max-w-[334px] text-balance text-[22px] font-bold leading-[28px] md:text-[24px] ${headingCls}`}>
                {ru
                  ? 'Каждый урок основан на науке обучения и создан лучшими преподавателями.'
                  : 'Har bir dars haqiqiy ta’lim faniga asoslangan va yetakchi ustozlar tomonidan yaratilgan.'}
              </h1>
              <EducatorsTrustStage track={track} ru={ru} dark={isDark} />
            </div>
          )}

          {/* S08. INTERSTITIAL 3 — Math Weak Spots vs CS Guided Delivery Grid (`vid5_sheet08`) */}
          {currentStep === 'interstitial_area' && (
            <div className="flex w-full flex-col items-center text-center">
              <h1 className={`mb-3 max-w-[340px] text-balance text-[22px] font-bold leading-[28px] md:text-[24px] ${headingCls}`}>
                {isCs
                  ? (ru
                      ? 'Буду задавать наводящие вопросы и вести через каждый шаг.'
                      : 'Yo‘naltiruvchi savollar berib, har bir qadamdan birga olib o‘taman.')
                  : (ru
                      ? 'Найду слабые места и помогу их укрепить.'
                      : 'Bo‘shliqlarni topib, birga mustahkamlaymiz.')}
              </h1>
              <BrilliantStudioInterstitial
                artwork={isCs ? 'cs_delivery_map' : 'math_weak_spots'}
                alt={
                  isCs
                    ? (ru ? 'Алгоритм маршрута доставки' : 'Yetkazib berish marshruti algoritmi')
                    : (ru ? 'Укрепление навыка: график параболы' : 'Ko‘nikmani mustahkamlash: parabola grafigi')
                }
                ru={ru}
                dark={isDark}
                talking={isSpeaking}
              />
            </div>
          )}

          {/* S09. INTERSTITIAL 4 — Ask Koji Composer on BOTH Math & CS (`vid5_sheet08` t=92..95s) */}
          {currentStep === 'interstitial_ask' && (
            <div className="flex w-full flex-col items-center text-center">
              <h1 className={`mb-3 max-w-[340px] text-balance text-[22px] font-bold leading-[28px] md:text-[24px] ${headingCls}`}>
                {ru
                  ? 'А если застрянешь или что-то непонятно — просто спроси.'
                  : 'Qiynalsangiz yoki tushunmasangiz — shunchaki so‘rang.'}
              </h1>
              <AskKojiChatStage track={track} ru={ru} dark={isDark} talking={isSpeaking} />
            </div>
          )}

          {/* S10. VOICE SELECTION (`ev_06_voice_koji_transition.png` — duck behind Deep -> pop inside selected card!) */}
          {currentStep === 'voice' && (
            <div className="flex w-full flex-col items-center text-center">
              <h1 className={`text-[23px] font-bold leading-[30px] ${headingCls}`}>
                {ru ? 'Какой голос мне выбрать?' : 'Qanday ovozda gaplashay?'}
              </h1>
              <p className={`mt-2 text-[15px] font-normal ${subtitleCls}`}>
                {ru ? 'Включи звук, чтобы послушать.' : 'Tovushni yoqib sinab ko‘ring.'}
              </p>

              <div className="relative mt-12 flex items-center justify-center">
                {/* Peeking Koji behind top of Deep card (`ev_06` t=0..3s); ducks smoothly behind Deep once a card is chosen */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-[62px] right-7 z-0 h-[112px] w-[92px] transition-[transform,opacity] duration-250 ease-out md:right-9 ${
                    answers.voiceStyle === null
                      ? 'translate-y-0 opacity-100'
                      : 'translate-y-9 opacity-0'
                  }`}
                >
                  <KojiMascot mode="peek" dark={isDark} talking={false} className="size-full" />
                </div>

                {/* Pre-mounted active Koji so tapping Melodic / Deep has ZERO Rive load flash! */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-11 left-1/2 z-20 -ml-[52px] h-[120px] w-[104px] transition-[transform,opacity] duration-250 ease-out ${
                    answers.voiceStyle === null
                      ? 'scale-75 opacity-0'
                      : answers.voiceStyle === 'melodic'
                        ? '-translate-x-[82px] scale-100 opacity-100 md:-translate-x-[89px]'
                        : 'translate-x-[82px] scale-100 opacity-100 md:translate-x-[89px]'
                  }`}
                >
                  <KojiMascot
                    mode="voice_active"
                    dark={isDark}
                    talking={isSpeaking || (answers.voiceStyle !== null && answers.voiceEnabled)}
                    gesture={kojiGesture.kind}
                    gestureSeq={kojiGesture.seq}
                    className="size-full"
                  />
                </div>

                <div
                  role="radiogroup"
                  aria-label={ru ? 'Голос' : 'Ovoz'}
                  className="relative z-10 flex items-center justify-center gap-3"
                >
                  {(
                    [
                      { id: 'melodic' as const, uz: 'Mayin', ru: 'Мелодичный' },
                      { id: 'deep' as const, uz: 'Chuqur', ru: 'Глубокий' },
                    ] as const
                  ).map((v) => {
                    const selected = answers.voiceStyle === v.id
                    return (
                      <button
                        key={v.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          haptics.selection()
                          playSound('router-koji-recommendation')
                          setAnswers((p) => ({ ...p, voiceStyle: v.id }))
                          triggerKojiGesture(v.id === 'melodic' ? 'waveLeft' : 'yesAnd')
                          speakClip('sample', {
                            style: v.id,
                            enabled: answers.voiceEnabled,
                          })
                        }}
                        className={`relative flex h-[236px] w-[152px] cursor-pointer flex-col items-center justify-end overflow-hidden rounded-2xl border bg-[var(--ob-card)] px-4 py-6 transition-[transform,background-color,border-color] duration-200 hover:bg-[var(--ob-card-hover)] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary md:h-[238px] md:w-[166px] ${
                          isDark
                            ? selected
                              ? 'border-white/[0.14]'
                              : 'border-white/[0.06]'
                            : selected
                              ? 'border-black/[0.12]'
                              : 'border-black/[0.05]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            backgroundImage: isDark ? DARK_MINT_WASH : LIGHT_MINT_WASH,
                          }}
                          className={`pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-400 ease-out ${
                            selected ? 'opacity-100' : 'opacity-0'
                          }`}
                        />

                        <span
                          className={`relative z-10 text-[15.5px] font-bold transition-colors duration-200 ${
                            isDark
                              ? selected ? 'text-white' : 'text-[#D4D4D8]'
                              : selected ? 'text-[#141414]' : 'text-[#52525B]'
                          }`}
                        >
                          {ru ? v.ru : v.uz}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="mt-8 flex items-center gap-3">
                <span className={`text-[14.5px] font-semibold ${headingCls}`}>
                  {answers.voiceEnabled
                    ? (ru ? 'Озвучка включена' : 'Ovoz yoqilgan')
                    : (ru ? 'Озвучка выключена' : 'Ovoz o‘chirilgan')}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={answers.voiceEnabled}
                  onClick={() => {
                    const next = !answers.voiceEnabled
                    setAnswers((p) => ({ ...p, voiceEnabled: next }))
                    playSound(next ? 'toggle-on' : 'toggle-off')
                    if (!next) stopKojiSpeech()
                    haptics.selection()
                  }}
                  style={
                    answers.voiceEnabled
                      ? { backgroundImage: 'linear-gradient(90deg, #4B8D8B 0%, #8FD5CE 100%)' }
                      : undefined
                  }
                  className={`relative inline-flex h-8 w-12 cursor-pointer items-center rounded-full p-1 transition-colors duration-150 ${
                    answers.voiceEnabled
                      ? ''
                      : isDark
                        ? 'bg-white/[0.16]'
                        : 'bg-[#D4D4D8]'
                  }`}
                >
                  <span
                    className={`size-6 rounded-full bg-white shadow-xs transition-transform duration-150 ${
                      answers.voiceEnabled ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* S11. AGE INPUT (Koji on left + speaker toggle active in header!) */}
          {currentStep === 'age' && (
            <div className="flex w-full max-w-[380px] flex-col items-center text-center">
              <div className="flex w-full items-center justify-center gap-2.5">
                <KojiMascot mode="tutor" dark={isDark} talking={isSpeaking} className="h-[108px] w-[86px] shrink-0" />
                <div className="flex items-center gap-1.5 text-left">
                  <h1 className={`text-[23px] font-bold leading-tight ${headingCls}`}>
                    {ru ? 'Сколько тебе лет?' : 'Yoshingiz nechada?'}
                  </h1>
                  <button
                    type="button"
                    onClick={() => setShowAgeInfo((v) => !v)}
                    aria-label={ru ? 'Зачем это нужно' : 'Bu nima uchun kerak'}
                    className={`grid size-8 shrink-0 cursor-pointer place-items-center rounded-full ${subtitleCls} ${
                      isDark ? 'hover:bg-white/[0.08]' : 'hover:bg-[#F3F4F6]'
                    }`}
                  >
                    <Info size={18} />
                  </button>
                </div>
              </div>

              {showAgeInfo && (
                <p
                  className={`mt-2 max-w-[320px] rounded-xl px-3.5 py-2 text-xs font-medium ${
                    isDark ? 'bg-[#1D1D1F] text-[#D4D4D8]' : 'bg-[#F3F4F6] text-[#4B5563]'
                  }`}
                >
                  {ru
                    ? 'Возраст помогает подобрать подходящий уровень сложности и объяснений.'
                    : 'Yosh sizga mos tushuntirish uslubi va murakkablik darajasini tanlashga yordam beradi.'}
                </p>
              )}

              <input
                type="number"
                inputMode="numeric"
                min={5}
                max={120}
                autoFocus={!isUnitTest}
                value={answers.age}
                onChange={(e) => setAnswers((p) => ({ ...p, age: e.target.value.slice(0, 3) }))}
                placeholder={ru ? 'Ваш возраст' : 'Yoshingiz'}
                aria-label={ru ? 'Ваш возраст' : 'Yoshingiz'}
                className={`mt-7 h-[54px] w-full max-w-[312px] rounded-xl border-2 px-4 text-left text-[17px] font-medium focus:outline-none ${
                  isDark
                    ? 'border-white/85 bg-[#121212] text-white placeholder:text-[#71717A] focus:border-white'
                    : 'border-[#141414] bg-white text-[#141414] placeholder:text-[#9CA3AF]'
                }`}
              />
            </div>
          )}

          {/* S12. LEVEL SELECTION (Math diagrams `br_app_s12.png` vs CS minimal Python `cs_level.png`) */}
          {currentStep === 'level' && (
            <div className="flex w-full flex-col items-center">
              <div className="flex w-full max-w-[520px] items-center gap-3">
                <KojiMascot
                  mode="tutor"
                  dark={isDark}
                  talking={isSpeaking}
                  gesture={kojiGesture.kind}
                  gestureSeq={kojiGesture.seq}
                  className="h-[108px] w-[86px] shrink-0"
                />
                <h1 className={`text-left text-[22px] font-bold leading-[28px] md:text-[24px] ${headingCls}`}>
                  {isCs
                    ? (ru ? 'Какой у тебя сейчас уровень программирования?' : 'Hozirgi dasturlash darajangiz qaysi?')
                    : (ru ? 'Какой у тебя текущий уровень математики?' : 'Hozirgi matematika darajangiz qaysi?')}
                </h1>
              </div>

              <div
                role="radiogroup"
                aria-label={ru ? 'Уровень' : 'Daraja'}
                className="mt-5 grid w-full max-w-[356px] grid-cols-2 gap-3 md:mt-10 md:max-w-[748px] md:grid-cols-4"
              >
                {isCs
                  ? CS_LEVEL_CARDS.map((card, idx) => {
                      const selected = answers.level === card.id
                      const dimmed = Boolean(answers.level && !selected)
                      return (
                        <BrilliantOptionCard
                          key={card.id}
                          selected={selected}
                          dimmed={dimmed}
                          dark={isDark}
                          isCs
                          delayMs={idx * 40}
                          className="h-[222px] md:h-[234px]"
                          onClick={() => {
                            haptics.selection()
                            playSound('assessment-click-option-1')
                            triggerKojiGesture('yesAnd')
                            setAnswers((p) => ({ ...p, level: card.id }))
                          }}
                        >
                          <CsLevelSnippet id={card.id} dark={isDark} />
                          <div className="mt-1">
                            <span
                              className={`block text-[15px] font-bold leading-tight transition-colors ${
                                isDark
                                  ? selected ? 'text-white' : 'text-[#E4E4E7]'
                                  : selected ? 'text-[#141414]' : 'text-[#52525B]'
                              }`}
                            >
                              {ru ? card.ru : card.uz}
                            </span>
                            <span className={`mt-1.5 block text-[11.5px] font-normal leading-snug ${subtitleCls}`}>
                              {ru ? card.descRu : card.descUz}
                            </span>
                          </div>
                        </BrilliantOptionCard>
                      )
                    })
                  : MATH_LEVEL_CARDS.map((card, idx) => {
                      const selected = answers.level === card.id
                      const dimmed = Boolean(answers.level && !selected)
                      return (
                        <BrilliantOptionCard
                          key={card.id}
                          selected={selected}
                          dimmed={dimmed}
                          dark={isDark}
                          isCs={false}
                          delayMs={idx * 40}
                          className="h-[214px] md:h-[228px]"
                          onClick={() => {
                            haptics.selection()
                            playSound('assessment-click-option-1')
                            triggerKojiGesture('yesAnd')
                            setAnswers((p) => ({ ...p, level: card.id }))
                          }}
                        >
                          <LevelDiagramSvg id={card.id} dark={isDark} />
                          <div className="mt-1">
                            <span
                              className={`block text-[14.5px] font-bold leading-tight transition-colors ${
                                isDark
                                  ? selected ? 'text-white' : 'text-[#E4E4E7]'
                                  : selected ? 'text-[#141414]' : 'text-[#52525B]'
                              }`}
                            >
                              {ru ? card.ru : card.uz}
                            </span>
                            <span className={`mt-1.5 block text-[11.5px] font-normal leading-snug ${subtitleCls}`}>
                              {ru ? card.descRu : card.descUz}
                            </span>
                          </div>
                        </BrilliantOptionCard>
                      )
                    })}
              </div>
            </div>
          )}

          {/* S13. OPEN GOAL (Camera photo attach + Mic dictation + Submit!) */}
          {currentStep === 'goal' && (
            <div className="flex w-full max-w-[440px] flex-col items-center text-center">
              <KojiMascot mode="goal" dark={isDark} talking={isSpeaking} className="h-[176px] w-[136px]" />
              <h1 className={`-mt-2 text-balance text-[22px] font-bold leading-[29px] md:text-[24px] ${headingCls}`}>
                {ru
                  ? 'Есть ли что-то ещё, над чем нам стоит поработать?'
                  : 'Yana qaysi mavzu ustida birga ishlashimizni xohlaysiz?'}
              </h1>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                aria-hidden="true"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    setAnswers((p) => ({
                      ...p,
                      goalPhotoName: file.name,
                      customGoal: p.customGoal || (ru ? `Фото: ${file.name}` : `Rasm: ${file.name}`),
                    }))
                  }
                }}
              />

              <div
                className={`mt-6 flex h-[52px] w-full max-w-[356px] items-center gap-1.5 rounded-full border pr-2 pl-4 shadow-xs ${
                  isDark
                    ? 'border-white/[0.14] bg-[#1B1B1E] focus-within:border-white/55'
                    : 'border-[#D4D4D8] bg-white focus-within:border-[#141414]'
                }`}
              >
                <input
                  type="text"
                  maxLength={300}
                  value={answers.customGoal}
                  onChange={(e) => setAnswers((p) => ({ ...p, customGoal: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && answers.customGoal.trim().length > 0) {
                      e.preventDefault()
                      handleNext()
                    }
                  }}
                  placeholder={ru ? 'Опишите тему или цель' : 'Mavzu yoki maqsadni yozing'}
                  aria-label={ru ? 'Опишите тему или цель' : 'Mavzu yoki maqsadni yozing'}
                  className={`min-w-0 flex-1 bg-transparent text-[14.5px] font-normal focus:outline-none ${
                    isDark ? 'text-white placeholder:text-[#71717A]' : 'text-[#141414] placeholder:text-[#9CA3AF]'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label={ru ? 'Прикрепить фото задания' : 'Masala rasmini biriktirish'}
                  className={`grid size-9 shrink-0 cursor-pointer place-items-center rounded-full transition-colors ${
                    isDark ? 'text-[#A1A1AA] hover:bg-white/[0.08] hover:text-white' : 'text-[#52525B] hover:bg-[#F3F4F6]'
                  }`}
                >
                  <Camera size={18} strokeWidth={2.1} />
                </button>

                {answers.customGoal.trim().length > 0 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label={ru ? 'Отправить' : 'Yuborish'}
                    className={`grid size-9 shrink-0 cursor-pointer place-items-center rounded-full transition-transform active:scale-95 ${
                      isDark ? 'bg-white text-[#121212]' : 'bg-[#141414] text-white'
                    }`}
                  >
                    <ArrowUp size={16} strokeWidth={2.6} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleMicDictation}
                    aria-label={ru ? 'Надиктовать голосом' : 'Ovoz bilan aytish'}
                    className={`grid size-9 shrink-0 cursor-pointer place-items-center rounded-full transition-colors ${
                      micListening
                        ? 'bg-[#22C55E] text-[#052E16]'
                        : isDark
                          ? 'text-[#A1A1AA] hover:bg-white/[0.08] hover:text-white'
                          : 'text-[#52525B] hover:bg-[#F3F4F6]'
                    }`}
                  >
                    <Mic size={18} strokeWidth={2.1} />
                  </button>
                )}
              </div>

              {answers.goalPhotoName && (
                <div
                  className={`mt-2.5 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                    isDark ? 'bg-[#1D1D1F] text-[#D4D4D8] ring-1 ring-white/[0.1]' : 'bg-[#F3F4F6] text-[#374151]'
                  }`}
                >
                  <span className="max-w-[200px] truncate">{answers.goalPhotoName}</span>
                  <button
                    type="button"
                    onClick={() => setAnswers((p) => ({ ...p, goalPhotoName: null }))}
                    aria-label={ru ? 'Удалить фото' : 'Rasmni olib tashlash'}
                    className="cursor-pointer opacity-70 hover:opacity-100"
                  >
                    <X size={13} />
                  </button>
                </div>
              )}

              {micError && (
                <p role="status" className={`mt-2.5 max-w-[356px] text-xs font-medium ${subtitleCls}`}>
                  {micError}
                </p>
              )}
            </div>
          )}

          {/* CALCULUS START CHOICE (`B8_calc_d1.png` — [RECOMMENDED] Advanced Algebra vs Calculus) */}
          {currentStep === 'calculus_start' && (
            <div className="flex w-full flex-col items-center">
              <div className="flex w-full max-w-[520px] items-center gap-3">
                <KojiMascot
                  mode="tutor"
                  dark={isDark}
                  talking={isSpeaking}
                  gesture={kojiGesture.kind}
                  gestureSeq={kojiGesture.seq}
                  className="h-[108px] w-[86px] shrink-0"
                />
                <div className="min-w-0 text-left">
                  <h1 className={`text-[22px] font-bold leading-[28px] md:text-[24px] ${headingCls}`}>
                    {ru ? 'С чего хочешь начать?' : 'Qayerdan boshlashni xohlaysiz?'}
                  </h1>
                  <p className={`mt-1 text-[14px] font-normal leading-snug ${subtitleCls}`}>
                    {ru
                      ? 'Для матанализа важна крепкая база.'
                      : 'Matematik analiz uchun mustahkam asos muhim.'}
                  </p>
                </div>
              </div>

              <div
                role="radiogroup"
                aria-label={ru ? 'Выбор старта' : 'Boshlang‘ich tanlov'}
                className="mt-10 grid w-full max-w-[356px] grid-cols-2 gap-3.5 md:max-w-[440px]"
              >
                {CALCULUS_START_CARDS.map((card, idx) => {
                  const selected = answers.calculusStart === card.id
                  const dimmed = Boolean(answers.calculusStart && !selected)
                  return (
                    <div key={card.id} className="relative pt-3">
                      {card.recommended && (
                        <span className="pointer-events-none absolute top-0 left-3 z-20 whitespace-nowrap rounded-full bg-[#4F6BFF] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm">
                          {ru ? 'Рекомендуем' : 'Tavsiya etiladi'}
                        </span>
                      )}
                      <BrilliantOptionCard
                        selected={selected}
                        dimmed={dimmed}
                        dark={isDark}
                        isCs={false}
                        delayMs={idx * 40}
                        className="h-[224px] w-full md:w-full"
                        onClick={() => {
                          haptics.selection()
                          playSound('assessment-click-option-1')
                          triggerKojiGesture('yesAnd')
                          setAnswers((p) => ({ ...p, calculusStart: card.id }))
                        }}
                      >
                        <div className="my-auto flex flex-col items-center gap-4">
                          <CalculusStartDiagramSvg id={card.id} dark={isDark} />
                          <span
                            className={`text-[15.5px] font-bold leading-snug transition-colors ${
                              isDark
                                ? selected ? 'text-white' : 'text-[#E4E4E7]'
                                : selected ? 'text-[#141414]' : 'text-[#52525B]'
                            }`}
                          >
                            {ru ? card.ru : card.uz}
                          </span>
                        </div>
                      </BrilliantOptionCard>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* S14. DIAGNOSTIC INTRO (`vid4a_sheet05` t=53..59s — solo Koji with glowing speech pulse!) */}
          {currentStep === 'diagnostic_intro' && (
            <div className="flex w-full flex-col items-center text-center">
              <KojiMascot
                mode="diagnostic"
                dark={isDark}
                subject={track}
                talking={isSpeaking}
                className="h-[192px] w-[152px]"
              />
              <h1 className={`-mt-2 max-w-[340px] text-balance text-[22px] font-bold leading-[29px] ${headingCls}`}>
                {ru
                  ? 'Теперь скажи, сможешь ли решить следующие три задачи.'
                  : 'Endi keyingi uchta misolni yecha olasizmi — menga ayting.'}
              </h1>
            </div>
          )}

          {/* S15–S17. 1:1 BRILLIANT 4-LEVEL × 3-STEP BINARY ADAPTIVE MATH TREE — left-aligned prompt, frameless graphic, bottom Koji + rounded-full pills! */}
          {(currentStep === 'diagnostic_1' ||
            currentStep === 'diagnostic_2' ||
            currentStep === 'diagnostic_3') && (() => {
            const stepNum = currentStep === 'diagnostic_1' ? 1 : currentStep === 'diagnostic_2' ? 2 : 3
            const nodeId = getMathDiagnosticNode(answers.level, stepNum, answers.diagnostics)
            return (
              <div className="flex w-full max-w-[364px] flex-col items-center">
                <h1 className={`mb-4 w-full max-w-[344px] text-left text-[18.5px] font-medium leading-[25px] ${headingCls}`}>
                  {getMathDiagnosticPrompt(nodeId, ru ? 'ru' : 'uz')}
                </h1>
                <MathLadderDiagnosticCard
                  nodeId={nodeId}
                  ru={ru}
                  dark={isDark}
                />
              </div>
            )
          })()}

          {/* BRILLIANT ANDROID 1:1 AI-SCANNER DIAGNOSTIC SUMMARY (`ev_07_diagnostic_ai_scan_summary.png`) */}
          {currentStep === 'diagnostic_summary' && (() => {
            const finalNodeId = getMathDiagnosticNode(answers.level, 3, answers.diagnostics)
            const topic = getStartingTopicLabel(
              track,
              answers.level,
              answers.diagnostics,
              ru,
              answers.calculusStart,
            )
            const reviewing = diagnosticSummaryPhase === 'reviewing'
            return (
              <div className="flex w-full max-w-[364px] flex-col items-center">
                <h1 className={`mb-3 w-full max-w-[344px] text-left text-[18px] font-medium leading-[24px] opacity-65 ${subtitleCls}`}>
                  {getMathDiagnosticPrompt(finalNodeId, ru ? 'ru' : 'uz')}
                </h1>
                <MathLadderDiagnosticCard
                  nodeId={finalNodeId}
                  ru={ru}
                  dark={isDark}
                  dimmed
                />
                <div
                  role="status"
                  className={`mt-3 w-full rounded-2xl px-4 py-3.5 text-left text-[15px] font-semibold leading-[21px] transition-colors duration-300 ${
                    isDark
                      ? reviewing
                        ? 'border border-[#2DD4BF]/35 bg-[#112423] text-white'
                        : 'border border-white/[0.08] bg-[#172322] text-white'
                      : reviewing
                        ? 'border border-[#14B8A6]/45 bg-[#ECFDF5] text-[#141414]'
                        : 'border border-black/[0.08] bg-[#F3F4F6] text-[#141414]'
                  }`}
                >
                  {reviewing
                    ? (ru ? 'Ладно, давай я это проверю.' : 'Yaxshi, javoblarni ko‘rib chiqay.')
                    : (ru
                        ? `Исходя из ответов, начнём с темы «${topic}».`
                        : `Javoblaringizga asosan «${topic}» mavzusidan boshlaymiz.`)}
                </div>
              </div>
            )
          })()}

          {/* S18. 4-STAGE KNOWLEDGE-GRAPH FINALE (`ev_08_complete_4stage_bloom.png`: solo -> topics -> starfield + ringed star -> glowing constellation!) */}
          {currentStep === 'complete' && (
            <div className="flex w-full flex-col items-center overflow-x-hidden text-center">
              <h1
                className={`min-h-[60px] max-w-[340px] text-balance text-[24px] font-bold leading-[30px] transition-opacity duration-250 ${headingCls} ${
                  finaleFading ? 'opacity-0' : 'opacity-100'
                }`}
              >
                {finaleStage === 'constellation'
                  ? (ru ? 'Нет предела, как далеко вы можете зайти.' : 'Chegarasi yo‘q — istalgancha o‘sishingiz mumkin.')
                  : finaleStage === 'stars'
                    ? (ru ? 'Я точно знаю, с чего начать.' : 'Qayerdan boshlashni bilaman.')
                    : (ru ? 'У нас есть всё необходимое.' : 'Siz uchun hamma narsa tayyor.')}
              </h1>

              <KnowledgeGraphBloomStage
                track={track}
                ru={ru}
                dark={isDark}
                stage={instant ? 'constellation' : finaleStage}
                level={answers.level}
                diagnostics={answers.diagnostics}
                talking={isSpeaking}
              />
            </div>
          )}

          {/* CS DAILY LEARNING GOAL (`cs_n2.png` — 10 / 20 / 30 / 60 min stopwatches) */}
          {currentStep === 'daily_goal' && (
            <div className="flex w-full flex-col items-center">
              <div className="flex w-full max-w-[520px] items-center gap-3">
                <KojiMascot
                  mode="tutor"
                  dark={isDark}
                  talking={isSpeaking}
                  gesture={kojiGesture.kind}
                  gestureSeq={kojiGesture.seq}
                  className="h-[108px] w-[86px] shrink-0"
                />
                <h1 className={`text-left text-[22px] font-bold leading-[28px] md:text-[24px] ${headingCls}`}>
                  {ru ? 'Какова твоя дневная цель?' : 'Kunlik o‘qish maqsadingiz qancha?'}
                </h1>
              </div>

              <div
                role="radiogroup"
                aria-label={ru ? 'Дневная цель' : 'Kunlik maqsad'}
                className="mt-5 grid w-full max-w-[356px] grid-cols-2 gap-3 md:mt-10 md:max-w-[748px] md:grid-cols-4"
              >
                {DAILY_GOAL_CARDS.map((card, idx) => {
                  const selected = answers.dailyGoalMinutes === card.minutes
                  const dimmed = Boolean(answers.dailyGoalMinutes && !selected)
                  return (
                    <BrilliantOptionCard
                      key={card.minutes}
                      selected={selected}
                      dimmed={dimmed}
                      dark={isDark}
                      isCs
                      delayMs={idx * 40}
                      onClick={() => {
                        haptics.selection()
                        playSound('assessment-click-option-1')
                        triggerKojiGesture('successSmall')
                        setAnswers((p) => ({ ...p, dailyGoalMinutes: card.minutes }))
                      }}
                    >
                      <div className="my-auto flex flex-col items-center gap-4">
                        <DailyGoalStopwatchSvg minutes={card.minutes} />
                        <span
                          className={`text-[15.5px] font-bold transition-colors ${
                            isDark
                              ? selected ? 'text-white' : 'text-[#E4E4E7]'
                              : selected ? 'text-[#141414]' : 'text-[#52525B]'
                          }`}
                        >
                          {ru ? card.ru : card.uz}
                        </span>
                      </div>
                    </BrilliantOptionCard>
                  )
                })}
              </div>
            </div>
          )}

          {/* CS DAILY ROUTINE (`cs_after_daily_2.png` — Morning / Afternoon / Night / Other) */}
          {currentStep === 'daily_routine' && (
            <div className="flex w-full flex-col items-center">
              <div className="flex w-full max-w-[520px] items-center gap-3">
                <KojiMascot
                  mode="tutor"
                  dark={isDark}
                  talking={isSpeaking}
                  gesture={kojiGesture.kind}
                  gestureSeq={kojiGesture.seq}
                  className="h-[108px] w-[86px] shrink-0"
                />
                <h1 className={`text-left text-[22px] font-bold leading-[28px] md:text-[24px] ${headingCls}`}>
                  {ru ? 'Как учёба впишется в твой день?' : 'O‘qish kuningizga qanday mos tushadi?'}
                </h1>
              </div>

              <div
                role="radiogroup"
                aria-label={ru ? 'Время для учёбы' : 'O‘qish vaqti'}
                className="mt-5 grid w-full max-w-[356px] grid-cols-2 gap-3 md:mt-10 md:max-w-[748px] md:grid-cols-4"
              >
                {DAILY_ROUTINE_CARDS.map((card, idx) => {
                  const selected = answers.studyRoutine === card.id
                  const dimmed = Boolean(answers.studyRoutine && !selected)
                  return (
                    <BrilliantOptionCard
                      key={card.id}
                      selected={selected}
                      dimmed={dimmed}
                      dark={isDark}
                      isCs
                      delayMs={idx * 40}
                      onClick={() => {
                        haptics.selection()
                        playSound('assessment-click-option-1')
                        triggerKojiGesture('yesAnd')
                        setAnswers((p) => ({ ...p, studyRoutine: card.id }))
                      }}
                    >
                      <div className="my-auto flex flex-col items-center gap-4">
                        <DailyRoutineIconSvg id={card.id} />
                        <span
                          className={`text-[14.5px] font-bold leading-snug transition-colors ${
                            isDark
                              ? selected ? 'text-white' : 'text-[#E4E4E7]'
                              : selected ? 'text-[#141414]' : 'text-[#52525B]'
                          }`}
                        >
                          {ru ? card.ru : card.uz}
                        </span>
                      </div>
                    </BrilliantOptionCard>
                  )
                })}
              </div>
            </div>
          )}

          {/* S19. NOTIFICATIONS PRE-PROMPT (`br_app_s19.png` & `cs_fit_1.png`) */}
          {currentStep === 'notifications' && (
            <div className="flex w-full max-w-[380px] flex-col items-center text-center">
              <NotificationPrePromptCard ru={ru} dark={isDark} track={track} talking={isSpeaking} />

              <h1 className={`ob-notif-title mt-9 max-w-[290px] text-balance text-[25px] font-bold leading-[31px] ${headingCls}`}>
                {ru
                  ? 'Достигай цели с напоминаниями'
                  : 'Eslatmalar bilan o‘qishda qoling'}
              </h1>
              <p className={`mt-2.5 max-w-[280px] text-[14.5px] font-normal leading-snug ${subtitleCls}`}>
                {ru
                  ? 'Включи уведомления, чтобы не терять ритм.'
                  : 'Kunlik seriyani saqlash uchun ruxsat bering.'}
              </p>
            </div>
          )}

          {/* S20. FREE PROFILE CREATION — Brilliant Android 1:1 top-left Koji + cohesive auth & legal block (`vid6_sheet02` / `vid2_sheet07`) */}
          {currentStep === 'signup' && (
            <div className="flex w-full max-w-[348px] flex-col items-center text-center">
              <KojiMascot
                mode="tutor"
                dark={isDark}
                talking={isSpeaking}
                className="-ml-3 h-[92px] w-[82px] self-start"
              />

              <h1 className={`mt-1 max-w-[324px] text-balance text-[24px] font-bold leading-[30px] tracking-tight ${headingCls}`}>
                {isParentProfile
                  ? (ru ? 'Создайте профиль родителя' : 'Ota-ona profilingizni yarating')
                  : (ru
                      ? 'Создай бесплатный профиль для своего плана'
                      : 'Shaxsiy rejangizni ochish uchun bepul profil yarating')}
              </h1>

              <p className={`mt-2 max-w-[296px] text-[14.5px] font-normal leading-snug ${subtitleCls}`}>
                {isParentProfile
                  ? (ru
                      ? 'Сохраняйте прогресс ребёнка и отчёты через Telegram'
                      : 'Farzandingiz natijalarini saqlash uchun Telegram orqali kiring')
                  : (ru
                      ? 'Сохрани свой прогресс и начни учиться в одно касание'
                      : 'Progressingizni saqlang va darslarni bir bosishda boshlang')}
              </p>

              <div className="mt-7 flex w-full flex-col gap-3">
                <TelegramLoginPanel
                  variant="brilliant"
                  dark={isDark}
                  label={ru ? 'Продолжить через Telegram' : 'Telegram bilan davom etish'}
                  onAuthed={handleTelegramAuthed}
                />

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void finishAndSave()}
                  className={`mx-auto inline-flex h-[50px] w-full max-w-[356px] cursor-pointer select-none items-center justify-center rounded-full border-2 text-[15.5px] font-bold transition-[transform,background-color] duration-100 active:translate-y-[2px] active:shadow-none disabled:opacity-50 ${
                    isDark
                      ? 'border-[#343438] bg-[#141414] text-white shadow-[0_4px_0_0_#343438] hover:bg-[#1D1D20]'
                      : 'border-[#D4D4D8] bg-white text-[#141414] shadow-[0_4px_0_0_#D4D4D8] hover:bg-[#F7F7F8]'
                  }`}
                >
                  {ru ? 'Продолжить позже' : 'Keyinroq kirish'}
                </button>
              </div>

              <p className={`mt-5 max-w-[310px] text-center text-[11.5px] leading-snug ${subtitleCls}`}>
                {ru ? 'Продолжая, вы принимаете ' : 'Davom etish orqali '}
                <a
                  href="https://yhq-mini-app.vercel.app/privacy.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold underline underline-offset-2 ${headingCls}`}
                >
                  {ru ? 'Политику конфиденциальности' : 'Maxfiylik siyosatiga rozisiz'}
                </a>
              </p>

              <button
                type="button"
                onClick={handleHeroLogin}
                className={`mt-3 min-h-[34px] cursor-pointer px-4 text-[14px] font-semibold transition-colors ${subtitleCls}`}
              >
                {ru ? 'Уже есть аккаунт? ' : 'Akkauntingiz bormi? '}
                <span className={`font-bold underline underline-offset-4 ${headingCls}`}>
                  {ru ? 'Войти' : 'Kirish'}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Pinned Bottom Action Bar */}
        <footer className="shrink-0 px-5 pt-3 pb-[calc(1rem+var(--safe-bottom,0px))]">
          {currentStep === 'signin' ? (
            <button
              type="button"
              onClick={() => {
                haptics.selection()
                setCameFromSignIn(true)
                goToStep('signup')
              }}
              className={`mx-auto block min-h-[38px] cursor-pointer px-4 text-[14.5px] font-semibold transition-colors ${subtitleCls}`}
            >
              {ru ? 'Ещё нет аккаунта? ' : 'Akkauntingiz yo‘qmi? '}
              <span className={`font-bold underline underline-offset-4 ${headingCls}`}>
                {ru ? 'Регистрация' : 'Ro‘yxatdan o‘tish'}
              </span>
            </button>
          ) : currentStep === 'hero' ? (
            <div className="flex flex-col gap-2 sm:gap-3">
              <Button
                type="button"
                variant="green"
                block
                onClick={() => handleHeroStart('learner')}
                className="ob-hero-cta mx-auto h-[52px] max-w-[356px] text-[16px]"
              >
                {ru ? 'Я ученик' : 'O‘quvchiman'}
              </Button>

              <button
                type="button"
                onClick={() => handleHeroStart('parent_teacher')}
                className={`ob-hero-cta mx-auto inline-flex h-[52px] w-full max-w-[356px] cursor-pointer select-none items-center justify-center rounded-full border-2 text-[16px] font-bold transition-[transform,background-color] duration-100 active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary ${
                  isDark
                    ? 'border-[#343438] bg-[#141414] text-white shadow-[0_4px_0_0_#343438] hover:bg-[#1D1D20]'
                    : 'border-[#D4D4D8] bg-white text-[#141414] shadow-[0_4px_0_0_#D4D4D8] hover:bg-[#F7F7F8]'
                }`}
              >
                {ru ? 'Я родитель или учитель' : 'Ota-ona yoki ustozman'}
              </button>

              <button
                type="button"
                onClick={handleHeroLogin}
                className={`mx-auto min-h-[32px] cursor-pointer px-4 text-[14.5px] font-semibold transition-colors sm:min-h-[38px] ${subtitleCls}`}
              >
                {ru ? 'Уже есть аккаунт? ' : 'Akkauntingiz bormi? '}
                <span className={`font-bold underline underline-offset-4 ${headingCls}`}>
                  {ru ? 'Войти' : 'Kirish'}
                </span>
              </button>
            </div>
          ) : currentStep === 'notifications' ? (
            <div className="flex flex-col gap-2.5 sm:gap-3">
              <BrilliantCtaButton
                className="ob-compact-cta"
                disabled={submitting}
                onClick={() => void handleNotificationsChoice(true)}
              >
                {ru ? 'Разрешить уведомления' : 'Bildirishnomalarga ruxsat berish'}
              </BrilliantCtaButton>

              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleNotificationsChoice(false)}
                className={`ob-compact-cta mx-auto inline-flex h-[52px] w-full max-w-[356px] cursor-pointer select-none items-center justify-center rounded-full border-2 text-[16px] font-bold transition-[transform,background-color] duration-100 active:translate-y-[2px] active:shadow-none disabled:opacity-50 ${
                  isDark
                    ? 'border-[#343438] bg-[#141414] text-white shadow-[0_4px_0_0_#343438] hover:bg-[#1D1D20]'
                    : 'border-[#D4D4D8] bg-white text-[#141414] shadow-[0_4px_0_0_#D4D4D8] hover:bg-[#F7F7F8]'
                }`}
              >
                {ru ? 'Не сейчас' : 'Keyinroq'}
              </button>
            </div>
          ) : currentStep === 'signup' ? null : isDiagnosticStep ? (
            <div className="mx-auto flex w-full max-w-[364px] items-center gap-2">
              {/* Live Koji anchored bottom-left beside No / Maybe / Yes full-pill buttons (`ev_07` 1:1 size!) */}
              <KojiMascot
                mode="tutor"
                dark={isDark}
                talking={isSpeaking}
                className="-my-3 -ml-2 h-[78px] w-[70px] shrink-0"
              />
              <div
                role="radiogroup"
                aria-label={ru ? 'Уверенность' : 'Ishonch'}
                className="flex flex-1 items-center gap-2"
              >
                {(
                  [
                    { id: 'no' as const, uz: 'Yo‘q', ru: 'Нет', token: 'no' },
                    { id: 'maybe' as const, uz: 'Balki', ru: 'Возможно', token: 'maybe' },
                    { id: 'yes' as const, uz: 'Ha', ru: 'Да', token: 'yes' },
                  ] as const
                ).map((opt) => {
                  const selected = answers.diagnostics[currentStep] === opt.id
                  const Glyph = opt.id === 'yes' ? Check : opt.id === 'maybe' ? Minus : X
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleDiagnosticPick(currentStep, opt.id)}
                      style={
                        selected
                          ? ({
                              '--ob-verdict': `var(--ob-verdict-${opt.token})`,
                              '--ob-verdict-rgb': `var(--ob-verdict-${opt.token}-rgb)`,
                            } as React.CSSProperties)
                          : undefined
                      }
                      className={`flex h-[48px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 px-2 text-[15px] font-semibold transition-all duration-150 active:scale-[0.97] ${
                        selected
                          ? 'border-[var(--ob-verdict)] bg-[rgb(var(--ob-verdict-rgb)/0.14)] text-[var(--ob-fg)]'
                          : 'border-transparent bg-[var(--ob-pill)] text-[var(--ob-fg)]/90 hover:bg-[var(--ob-pill-hover)]'
                      }`}
                    >
                      {selected && (
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: `var(--ob-verdict-${opt.token})` }}
                          className="grid size-[20px] shrink-0 place-items-center rounded-full text-white"
                        >
                          <Glyph size={13} strokeWidth={2.7} />
                        </span>
                      )}
                      {ru ? opt.ru : opt.uz}
                    </button>
                  )
                })}
              </div>
            </div>
          ) : currentStep === 'diagnostic_summary' ? (
            <div className="mx-auto flex w-full max-w-[364px] items-center gap-2.5">
              <KojiMascot
                mode="tutor"
                dark={isDark}
                talking={isSpeaking || diagnosticSummaryPhase === 'reviewing'}
                className="-my-3 -ml-2 h-[78px] w-[70px] shrink-0"
              />
              {diagnosticSummaryPhase === 'reviewing' ? (
                <div className="h-[50px] flex-1" aria-hidden="true" />
              ) : (
                <BrilliantCtaButton
                  className="mx-0 h-[50px] max-w-none flex-1"
                  disabled={submitting}
                  onClick={handleNext}
                >
                  {ru ? 'Продолжить' : 'Davom etish'}
                </BrilliantCtaButton>
              )}
            </div>
          ) : (
            <BrilliantCtaButton disabled={!canContinue || submitting} onClick={handleNext}>
              {currentStep === 'goal'
                ? (ru ? 'Пропустить' : 'Hozircha o‘tkazib yuborish')
                : (ru ? 'Продолжить' : 'Davom etish')}
            </BrilliantCtaButton>
          )}
        </footer>
      </div>
    </main>
  )
}
