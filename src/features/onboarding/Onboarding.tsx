import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowUp, ChevronLeft, Info, Mic, Plus, Volume2, VolumeX } from 'lucide-react'
import { useAppStore } from '../../shared/store/useAppStore'
import { useSubjectStore } from '../../shared/store/useSubjectStore'
import { haptics } from '../../platform/haptics'
import { playSound } from '../../shared/lib/sounds'
import {
  type KojiGesture,
  KojiMascot,
  preloadOnboardingRive,
} from './KojiMascot'
import { useKojiSpeech } from './koji-speech'
import {
  type AnyLevelId,
  type WelcomeTrack,
  AnimatedGuidedSketchStage,
  AnimatedPaceLessonStage,
  AnimatedSkillMapStage,
  CsDiagnosticCodeCard,
  CsDiagnosticRobotCard,
  CsDiagnosticSearchCard,
  DiagnosticCoordinateCard,
  DiagnosticEquationCard,
  KnowledgeGraphBloomStage,
  LearningScienceInterstitial,
  LevelDiagramSvg,
  MotivationIconSvg,
} from './components/BrilliantWelcomeVisuals'
import { BrilliantSubjectFan } from './components/BrilliantSubjectFan'
import {
  type DiagnosticConfidence,
  type OnboardingState,
  type OnboardingStep,
  ONBOARDING_STEPS_ORDER,
  getOnboardingSegments,
} from './types'
import { syncOnboardingProfile } from './sync-onboarding'

export const OB_TIMING = {
  slide: 300,
  reveal: 250,
  exit: 300,
  syncHold: 5400,
  finish: 120,
  welcome: {
    logo: 0,
    title: 260,
    sub: 360,
    cardFirst: 500,
    cardStep: 120,
    button: 1160,
  },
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

export interface OnboardingProps {
  onDone: () => void
  authed?: boolean
}

const BRILLIANT_BLUE_DIAGONAL_WASH =
  'linear-gradient(155deg, #EFF6FB 0%, #D4E2FF 52%, #7294FF 100%)'

const BRILLIANT_PURPLE_DIAGONAL_WASH =
  'linear-gradient(155deg, #F6F1FF 0%, #DFD0FF 52%, #A57BFF 100%)'

const MOTIVATION_CARDS = [
  {
    id: 'school' as const,
    uz: 'O‘qishda a’lo bo‘lish',
    ru: 'Отлично учиться',
    wash: BRILLIANT_BLUE_DIAGONAL_WASH,
  },
  {
    id: 'career' as const,
    uz: 'Karyera o‘sishi',
    ru: 'Карьерный рост',
    wash: BRILLIANT_BLUE_DIAGONAL_WASH,
  },
  {
    id: 'sharp' as const,
    uz: 'Aql charxlash',
    ru: 'Держать ум в тонусе',
    wash: BRILLIANT_BLUE_DIAGONAL_WASH,
  },
  {
    id: 'child' as const,
    uz: 'Farzandimga yordam',
    ru: 'Помогать ребёнку',
    wash: BRILLIANT_BLUE_DIAGONAL_WASH,
  },
] as const

const MATH_LEVEL_CARDS: readonly {
  id: AnyLevelId
  uz: string
  ru: string
  descUz: string
  descRu: string
  wash: string
}[] = [
  {
    id: 'arithmetic',
    uz: 'Arifmetika',
    ru: 'Арифметика',
    descUz: 'Eng asosidan boshlamoqchiman.',
    descRu: 'Хочу начать с самых основ.',
    wash: BRILLIANT_BLUE_DIAGONAL_WASH,
  },
  {
    id: 'basic_algebra',
    uz: 'Boshlang‘ich algebra',
    ru: 'Базовая алгебра',
    descUz: 'O‘zgaruvchilar va tenglamalarni bilaman.',
    descRu: 'Умею решать простые уравнения.',
    wash: BRILLIANT_BLUE_DIAGONAL_WASH,
  },
  {
    id: 'algebra',
    uz: 'Algebra',
    ru: 'Алгебра',
    descUz: 'Funksiyalar va grafiklar bilan ishlay olaman.',
    descRu: 'Строю и понимаю графики функций.',
    wash: BRILLIANT_BLUE_DIAGONAL_WASH,
  },
  {
    id: 'calculus',
    uz: 'Matematik analiz',
    ru: 'Матанализ',
    descUz: 'Hosila va integrallarni tushunaman.',
    descRu: 'Понимаю производные и интегралы.',
    wash: BRILLIANT_BLUE_DIAGONAL_WASH,
  },
]

const CS_LEVEL_CARDS: readonly {
  id: AnyLevelId
  uz: string
  ru: string
  descUz: string
  descRu: string
  wash: string
}[] = [
  {
    id: 'cs_beginner',
    uz: 'Yangi boshlovchi',
    ru: 'Новичок в коде',
    descUz: 'Hali kod yozmaganman — noldan boshlayman.',
    descRu: 'Никогда не писал код — начну с нуля.',
    wash: BRILLIANT_PURPLE_DIAGONAL_WASH,
  },
  {
    id: 'cs_basics',
    uz: 'Dasturlash asoslari',
    ru: 'Основы кода',
    descUz: 'O‘zgaruvchilar, shartlar va sikllarni bilaman.',
    descRu: 'Знаю переменные, условия и циклы.',
    wash: BRILLIANT_PURPLE_DIAGONAL_WASH,
  },
  {
    id: 'cs_algorithms',
    uz: 'Algoritm va tuzilmalar',
    ru: 'Алгоритмы и данные',
    descUz: 'Funksiyalar, massivlar va algoritmlar yozaman.',
    descRu: 'Пишу функции и базовые алгоритмы.',
    wash: BRILLIANT_PURPLE_DIAGONAL_WASH,
  },
  {
    id: 'cs_advanced',
    uz: 'Ilg‘or dasturlash va AI',
    ru: 'Продвинутый код и ИИ',
    descUz: 'Murakkab algoritmlar, graflar va tizimlarni bilaman.',
    descRu: 'Знаю графы, сложность и системы ИИ.',
    wash: BRILLIANT_PURPLE_DIAGONAL_WASH,
  },
]

function getStepSpokenLine(step: OnboardingStep, track: WelcomeTrack, ru: boolean): string | null {
  const isCs = track === 'cs'
  switch (step) {
    case 'subject':
      return ru ? 'С чего хочешь начать обучение?' : 'Avval nimani o‘rganmoqchisiz?'
    case 'motivation':
      return ru ? 'Что мотивирует тебя учиться?' : 'O‘qishga sizni nima ruhlantiradi?'
    case 'interstitial_plan':
      return ru
        ? 'Я определю, что ты уже знаешь, и составлю персональный план обучения.'
        : 'Nimalarni bilishingizni aniqlab, siz uchun shaxsiy o‘quv reja tuzib beraman.'
    case 'interstitial_area':
      return ru
        ? 'Я проведу тебя через интерактивные уроки в идеальном для тебя темпе.'
        : 'Interaktiv darslarda sizga eng qulay sur’atda yo‘l-yo‘riq ko‘rsataman.'
    case 'interstitial_tiles':
      return ru
        ? 'Я могу рисовать прямо на экране и шаг за шагом приводить тебя к решению.'
        : 'Ekranda ko‘rsatib, yo‘naltiruvchi savollar bilan har bir qadamni tushuntiraman.'
    case 'level':
      return isCs
        ? (ru ? 'Какой у тебя опыт в программировании?' : 'Hozirgi dasturlash darajangiz qaysi?')
        : (ru ? 'Какой у тебя текущий уровень математики?' : 'Hozirgi matematika darajangiz qaysi?')
    case 'goal':
      return ru
        ? 'Есть ли что-то ещё, над чем нам стоит поработать?'
        : 'Yana qaysi mavzu ustida birga ishlashimizni xohlaysiz?'
    case 'diagnostic_intro':
      return ru
        ? 'Теперь скажи, сможешь ли решить следующие три задачи.'
        : 'Endi keyingi uchta misolni yecha olasizmi — menga ayting.'
    case 'diagnostic_1':
      return isCs
        ? (ru ? 'Дойдёт ли робот до звезды после этих команд?' : 'Robot ushbu buyruqlardan so‘ng yulduzchaga yetib boradimi?')
        : (ru ? 'Сможешь найти расстояние между этими точками?' : 'Ushbu ikki nuqta orasidagi masofani topa olasizmi?')
    case 'diagnostic_2':
      return isCs
        ? (ru ? 'Сможешь определить, что выведет эта программа?' : 'Ushbu dastur yakunida qanday natija chiqishini topa olasizmi?')
        : (ru ? 'А расстояние по диагонали с помощью формулы?' : 'Formula yordamida masofani topa olasizmi?')
    case 'diagnostic_3':
      return isCs
        ? (ru ? 'Знаешь ли ты, сколько шагов нужно для быстрого поиска числа?' : 'Tartiblangan ro‘yxatdan sonni eng tez necha qadamda topish mumkinligini bilasizmi?')
        : (ru ? 'Сможешь определить, сколько решений у этого уравнения?' : 'Ushbu tenglamaning nechta yechimi borligini aniqlay olasizmi?')
    case 'complete':
      return ru ? 'У нас есть всё необходимое. Твоим возможностям нет предела.' : 'Siz uchun hamma narsa tayyor.'
    default:
      return null
  }
}

/** Brilliant 1:1 Hue-Shift Radio Card */
function HueShiftRadioCard({
  selected,
  wash,
  onClick,
  delayMs = 0,
  className = '',
  children,
}: {
  selected: boolean
  wash: string
  onClick: () => void
  delayMs?: number
  className?: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      style={{ animationDelay: `${delayMs}ms` }}
      className={`br-card-pop group relative flex h-[218px] cursor-pointer flex-col items-center overflow-hidden rounded-2xl bg-[#F7F7F8] px-4 py-6 text-center ring-1 ring-black/[0.035] transition-colors duration-200 hover:bg-[#EFEFF2] active:scale-[0.985] focus-visible:outline-none md:h-[228px] md:w-[178px] ${className}`}
    >
      <span
        aria-hidden="true"
        style={{ backgroundImage: wash }}
        className={`pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500 ease-out ${
          selected ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-between">
        {children}
      </div>
    </button>
  )
}

/** Brilliant 1:1 3D Pill Primary CTA */
function BrilliantCtaButton({
  disabled,
  onClick,
  children,
}: {
  disabled?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={
        disabled
          ? 'mx-auto block h-12 w-full max-w-[350px] cursor-not-allowed rounded-full bg-[#f0f0f2] text-[15.5px] font-bold text-[#bdbdc5] transition-all duration-100'
          : 'mx-auto block h-12 w-full max-w-[350px] -translate-y-1 cursor-pointer rounded-full bg-[#2e3033] text-[15.5px] font-bold text-white shadow-[0_4px_0_0_#111214] transition-all duration-100 ease-out hover:bg-[#3a3c40] active:translate-y-0 active:shadow-none'
      }
    >
      {children}
    </button>
  )
}

export default function Onboarding({ onDone, authed = false }: OnboardingProps) {
  const instant = useMemo(() => isUnitTest || prefersReducedMotion(), [])
  const lang = useAppStore((s) => s.settings.language)
  const userId = useAppStore((s) => s.user?.id)
  const setSubject = useSubjectStore((s) => s.setSubject)
  const ru = lang === 'ru'

  const { isSpeaking, speak, stop: stopKojiSpeech } = useKojiSpeech()

  const [stepIndex, setStepIndex] = useState(0)
  const [animating, setAnimating] = useState(false)
  const [showAgeInfo, setShowAgeInfo] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [finalePhase, setFinalePhase] = useState<'initial' | 'fading' | 'second'>('initial')
  const [voiceGesture, setVoiceGesture] = useState<{ kind: KojiGesture; seq: number }>({
    kind: 'yesAnd',
    seq: 0,
  })

  const [answers, setAnswers] = useState<OnboardingState>({
    subject: null,
    motivation: null,
    voiceStyle: null,
    voiceEnabled: true,
    age: '',
    level: null,
    customGoal: '',
    diagnostics: {},
  })

  const track: WelcomeTrack = answers.subject === 'cs' ? 'cs' : 'math'
  const isCs = track === 'cs'
  const levelCards = isCs ? CS_LEVEL_CARDS : MATH_LEVEL_CARDS

  const currentStep: OnboardingStep = ONBOARDING_STEPS_ORDER[stepIndex] ?? 'welcome'
  const segments = getOnboardingSegments(currentStep)
  const showHeader = currentStep !== 'welcome'
  const showMuteBtn = stepIndex >= ONBOARDING_STEPS_ORDER.indexOf('level')

  useEffect(() => {
    preloadOnboardingRive()
    return () => stopKojiSpeech()
  }, [stopKojiSpeech])

  // If user goes back to Screen 2 and switches between Math <-> CS, reset incompatible level selection
  const handleSubjectSelect = useCallback((id: 'math' | 'cs') => {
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
  }, [])

  useEffect(() => {
    if (instant || !answers.voiceEnabled || !answers.voiceStyle) return
    const line = getStepSpokenLine(currentStep, track, ru)
    if (line) {
      speak(line, {
        ru,
        style: answers.voiceStyle,
        enabled: answers.voiceEnabled,
      })
    } else {
      stopKojiSpeech()
    }
  }, [answers.voiceEnabled, answers.voiceStyle, currentStep, instant, ru, speak, stopKojiSpeech, track])

  useEffect(() => {
    if (currentStep !== 'complete') {
      setFinalePhase('initial')
      return
    }
    if (instant) return
    const t1 = window.setTimeout(() => setFinalePhase('fading'), 1350)
    const t2 = window.setTimeout(() => setFinalePhase('second'), 1650)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [currentStep, instant])

  const goToStep = useCallback(
    (nextIndex: number) => {
      if (animating && !instant) return
      if (instant) {
        setStepIndex(nextIndex)
        return
      }
      setAnimating(true)
      window.setTimeout(() => {
        setStepIndex(nextIndex)
        setAnimating(false)
      }, 110)
    },
    [animating, instant],
  )

  const finishAndSave = useCallback(async () => {
    if (submitting) return
    setSubmitting(true)
    stopKojiSpeech()
    const parsedAge = Number.parseInt(answers.age, 10)
    const ageVal = Number.isInteger(parsedAge) && parsedAge >= 5 && parsedAge <= 120 ? parsedAge : null
    const payload = {
      subject: answers.subject ?? 'math',
      motivation: answers.motivation ?? 'sharp',
      voiceStyle: answers.voiceStyle ?? 'melodic',
      voiceEnabled: answers.voiceEnabled,
      age: ageVal,
      level: answers.level ?? (isCs ? 'cs_basics' : 'basic_algebra'),
      customGoal: answers.customGoal.trim().slice(0, 300),
      diagnostics: answers.diagnostics,
    }
    if (payload.subject === 'yhq' || payload.subject === 'rustili') {
      setSubject(payload.subject)
    }
    await syncOnboardingProfile(authed ? userId : null, payload)
    setSubmitting(false)
    onDone()
  }, [answers, authed, isCs, onDone, setSubject, stopKojiSpeech, submitting, userId])

  const handleNext = useCallback(() => {
    haptics.impact('light')
    playSound(currentStep === 'complete' ? 'diagnostic-complete' : 'continue')
    if (stepIndex < ONBOARDING_STEPS_ORDER.length - 1) {
      goToStep(stepIndex + 1)
    } else {
      void finishAndSave()
    }
  }, [currentStep, finishAndSave, goToStep, stepIndex])

  const handleBack = useCallback(() => {
    if (stepIndex > 0) {
      haptics.selection()
      stopKojiSpeech()
      goToStep(stepIndex - 1)
    }
  }, [goToStep, stepIndex, stopKojiSpeech])

  const handleDiagnosticPick = useCallback(
    (problemKey: string, confidence: DiagnosticConfidence) => {
      haptics.impact('light')
      playSound('diagnostic-answer')
      setAnswers((prev) => ({
        ...prev,
        diagnostics: { ...prev.diagnostics, [problemKey]: confidence },
      }))
      if (stepIndex < ONBOARDING_STEPS_ORDER.length - 1) {
        goToStep(stepIndex + 1)
      }
    },
    [goToStep, stepIndex],
  )

  const parsedAge = Number.parseInt(answers.age, 10)
  const ageValid = Number.isInteger(parsedAge) && parsedAge >= 5 && parsedAge <= 120

  const canContinue = useMemo(() => {
    if (currentStep === 'subject') return Boolean(answers.subject)
    if (currentStep === 'motivation') return Boolean(answers.motivation)
    if (currentStep === 'voice') return Boolean(answers.voiceStyle)
    if (currentStep === 'age') return ageValid
    if (currentStep === 'level') return Boolean(answers.level)
    return true
  }, [ageValid, answers.level, answers.motivation, answers.subject, answers.voiceStyle, currentStep])

  const isDiagnosticStep =
    currentStep === 'diagnostic_1' || currentStep === 'diagnostic_2' || currentStep === 'diagnostic_3'

  return (
    <main
      data-theme="light"
      className="first-launch-screen relative flex h-full w-full select-none flex-col overflow-x-hidden overflow-y-auto bg-white text-[#141414]"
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
        .br-stage-in { animation: brFadeRise 260ms cubic-bezier(0.22, 1, 0.36, 1) both; }
        .br-card-pop { animation: brCardPop 320ms cubic-bezier(0.22, 1, 0.36, 1) both; }
        .br-voice-koji-peek {
          transform: translate3d(77px, -46px, 0) scale(0.82);
        }
        .br-voice-koji-melodic {
          transform: translate3d(-77px, 34px, 0) scale(1);
        }
        .br-voice-koji-deep {
          transform: translate3d(77px, 34px, 0) scale(1);
        }
        @media (min-width: 768px) {
          .br-voice-koji-peek {
            transform: translate3d(85px, -48px, 0) scale(0.84);
          }
          .br-voice-koji-melodic {
            transform: translate3d(-85px, 34px, 0) scale(1);
          }
          .br-voice-koji-deep {
            transform: translate3d(85px, 34px, 0) scale(1);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .br-stage-in, .br-card-pop { animation: none !important; }
        }
      `}</style>

      <div className="mx-auto flex h-full w-full max-w-[960px] flex-col justify-between">
        {/* Top 3-Segment Header Bar */}
        {showHeader ? (
          <header className="mx-auto flex w-full max-w-[780px] shrink-0 items-center gap-1 px-2 pt-[calc(var(--safe-top,0px)+8px)] pb-1">
            <button
              type="button"
              onClick={handleBack}
              aria-label={ru ? 'Назад' : 'Orqaga'}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-[#141414] transition-colors hover:bg-[#f3f4f6] active:scale-95"
            >
              <ChevronLeft size={23} strokeWidth={2.3} />
            </button>

            <div
              role="progressbar"
              aria-label={ru ? 'Прогресс знакомства' : 'Tanishuv jarayoni'}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round((segments[0] + segments[1] + segments[2]) / 3)}
              className="flex flex-1 items-center gap-1 px-1"
            >
              {segments.map((pct, i) => (
                <div key={i} className="h-2 flex-1 overflow-hidden rounded-full bg-[#e5e5e5]">
                  <div
                    className="h-full rounded-full bg-[#27c93f] transition-[width] duration-200 ease-out"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              ))}
            </div>

            {showMuteBtn ? (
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
                className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-[#374151] transition-colors hover:bg-[#f3f4f6] active:scale-95"
              >
                {answers.voiceEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
              </button>
            ) : (
              <div className="size-11 shrink-0" aria-hidden="true" />
            )}
          </header>
        ) : (
          <div className="pt-[calc(var(--safe-top,0px)+16px)]" />
        )}

        {/* Main Screen Body */}
        <div
          key={currentStep}
          className={`br-stage-in flex flex-1 flex-col items-center justify-center px-5 transition-opacity duration-150 ${
            animating ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {/* 1. WELCOME INTRO */}
          {currentStep === 'welcome' && (
            <div className="flex w-full flex-col items-center text-center">
              <KojiMascot mode="welcome" talking={isSpeaking} className="h-[196px] w-[150px]" />
              <h1 className="-mt-3 max-w-[310px] text-balance font-display text-[24px] font-bold leading-[30px] tracking-tight text-[#141414]">
                {ru ? 'Привет, я Коджи!' : 'Salom, men Koji!'}
              </h1>
              <p className="mt-1 max-w-[310px] text-balance text-[20px] font-bold leading-[28px] text-[#141414]">
                {ru ? 'Я стану твоим личным тьютором.' : 'Sizning shaxsiy ustozingiz bo‘laman.'}
              </p>
            </div>
          )}

          {/* 2. SUBJECT SELECTION (Mobile & Desktop Fanned Stack) */}
          {currentStep === 'subject' && (
            <div className="flex w-full flex-col items-center">
              <div className="flex w-full max-w-[540px] items-center gap-3">
                <KojiMascot mode="tutor" talking={isSpeaking} className="h-[118px] w-[92px] shrink-0" />
                <div className="min-w-0 text-left">
                  <h1 className="text-[22px] font-bold leading-[28px] text-[#141414] md:text-[24px]">
                    {ru ? 'С чего хочешь начать обучение?' : 'Avval nimani o‘rganmoqchisiz?'}
                  </h1>
                  <p className="mt-1.5 text-[15px] font-normal leading-snug text-[#52525b]">
                    {ru
                      ? 'Позже ты сможешь изучать оба направления'
                      : 'Keyinchalik ikkala yo‘nalishda ham davom etishingiz mumkin'}
                  </p>
                </div>
              </div>
              <BrilliantSubjectFan
                selected={answers.subject}
                ru={ru}
                onSelect={handleSubjectSelect}
              />
            </div>
          )}

          {/* 3. MOTIVATION */}
          {currentStep === 'motivation' && (
            <div className="flex w-full flex-col items-center">
              <div className="flex w-full max-w-[520px] items-center gap-3">
                <KojiMascot mode="tutor" talking={isSpeaking} className="h-[118px] w-[92px] shrink-0" />
                <h1 className="text-left text-[22px] font-bold leading-[28px] text-[#141414] md:text-[24px]">
                  {ru ? 'Что мотивирует тебя учиться?' : 'O‘qishga sizni nima ruhlantiradi?'}
                </h1>
              </div>

              <div
                role="radiogroup"
                aria-label={ru ? 'Цель' : 'Maqsad'}
                className="mt-5 grid w-full max-w-[350px] grid-cols-2 gap-3 md:mt-10 md:max-w-[748px] md:grid-cols-4"
              >
                {MOTIVATION_CARDS.map((card, idx) => (
                  <HueShiftRadioCard
                    key={card.id}
                    selected={answers.motivation === card.id}
                    wash={isCs ? BRILLIANT_PURPLE_DIAGONAL_WASH : card.wash}
                    delayMs={idx * 45}
                    onClick={() => {
                      haptics.selection()
                      playSound('assessment-click-option-1')
                      setAnswers((p) => ({ ...p, motivation: card.id }))
                    }}
                  >
                    <div className="my-auto flex flex-col items-center gap-5">
                      <MotivationIconSvg id={card.id} />
                      <span
                        className={`text-[14.5px] font-bold leading-snug transition-colors ${
                          answers.motivation === card.id ? 'text-[#141414]' : 'text-[#52525b]'
                        }`}
                      >
                        {ru ? card.ru : card.uz}
                      </span>
                    </div>
                  </HueShiftRadioCard>
                ))}
              </div>
            </div>
          )}

          {/* 4. INTERSTITIAL: SKILL MAP (Dynamically Math vs CS!) */}
          {currentStep === 'interstitial_plan' && (
            <div className="flex w-full flex-col items-center text-center">
              <h1 className="mb-3 max-w-[420px] text-balance text-[21px] font-bold leading-[28px] text-[#141414] md:text-[23px]">
                {ru
                  ? 'Я определю, что ты уже знаешь, и составлю персональный план обучения.'
                  : 'Nimalarni bilishingizni aniqlab, siz uchun shaxsiy o‘quv reja tuzib beraman.'}
              </h1>
              <AnimatedSkillMapStage track={track} ru={ru} talking={isSpeaking} />
            </div>
          )}

          {/* 5. INTERSTITIAL: PERFECT PACE INTERACTIVE PREVIEW (Dynamically Math vs CS!) */}
          {currentStep === 'interstitial_area' && (
            <div className="flex w-full flex-col items-center text-center">
              <h1 className="mb-4 max-w-[420px] text-balance text-[21px] font-bold leading-[28px] text-[#141414] md:text-[23px]">
                {ru
                  ? 'Я проведу тебя через интерактивные уроки в идеальном для тебя темпе.'
                  : 'Interaktiv darslarda sizga eng qulay sur’atda yo‘l-yo‘riq ko‘rsataman.'}
              </h1>
              <AnimatedPaceLessonStage track={track} ru={ru} talking={isSpeaking} />
            </div>
          )}

          {/* 6. INTERSTITIAL: LIVE ON-SCREEN SKETCHING & CURSOR (Dynamically Math vs CS!) */}
          {currentStep === 'interstitial_tiles' && (
            <div className="flex w-full flex-col items-center text-center">
              <h1 className="mb-4 max-w-[420px] text-balance text-[21px] font-bold leading-[28px] text-[#141414] md:text-[23px]">
                {ru
                  ? 'Я могу рисовать прямо на экране и шаг за шагом приводить тебя к решению.'
                  : 'Ekranda ko‘rsatib, yo‘naltiruvchi savollar bilan har bir qadamni tushuntiraman.'}
              </h1>
              <AnimatedGuidedSketchStage track={track} ru={ru} talking={isSpeaking} />
            </div>
          )}

          {/* 7. INTERSTITIAL: LEARNING SCIENCE & PHOTOREALISTIC EDUCATOR PORTRAITS */}
          {currentStep === 'interstitial_proof' && (
            <div className="flex w-full flex-col items-center text-center">
              <h1 className="mb-6 max-w-[420px] text-balance text-[21px] font-bold leading-[28px] text-[#141414] md:text-[23px]">
                {ru
                  ? 'Каждый урок основан на науке об обучении и создан лучшими педагогами.'
                  : 'Har bir dars zamonaviy ta’lim ilmi va eng kuchli ustozlar tajribasiga asoslangan.'}
              </h1>
              <LearningScienceInterstitial ru={ru} track={track} />
            </div>
          )}

          {/* 8. VOICE SELECTION (Single persistent gliding Rive Koji!) */}
          {currentStep === 'voice' && (
            <div className="flex w-full flex-col items-center text-center">
              <h1 className="text-[23px] font-bold leading-[30px] text-[#141414]">
                {ru ? 'Какой голос мне выбрать?' : 'Qanday ovozda gaplashay?'}
              </h1>
              <p className="mt-2.5 text-[15px] font-normal text-[#52525b]">
                {ru
                  ? 'Прибавь громкость, если меня не слышно.'
                  : 'Agar ovozim eshitilmasa, tovushni balandroq qiling.'}
              </p>

              <div className="relative mt-11 flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-0 left-1/2 -ml-[52px] h-[132px] w-[104px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    answers.voiceStyle === null
                      ? 'br-voice-koji-peek z-0'
                      : answers.voiceStyle === 'melodic'
                        ? 'br-voice-koji-melodic z-20'
                        : 'br-voice-koji-deep z-20'
                  }`}
                >
                  <KojiMascot
                    mode={answers.voiceStyle ? 'voice_active' : 'peek'}
                    talking={isSpeaking || answers.voiceStyle !== null}
                    gesture={voiceGesture.kind}
                    gestureSeq={voiceGesture.seq}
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
                          setVoiceGesture((g) => ({
                            kind: v.id === 'melodic' ? 'waveLeft' : 'yesAnd',
                            seq: g.seq + 1,
                          }))
                          speak(
                            v.id === 'melodic'
                              ? ru
                                ? 'Привет! Давай вместе открывать новые идеи.'
                                : 'Salom! Keling, qiziqarli mavzularni birga kashf qilamiz.'
                              : ru
                                ? 'Привет! Разберём каждую задачу шаг за шагом.'
                                : 'Salom! Har bir masalani qadam-baqadam tahlil qilamiz.',
                            {
                              ru,
                              style: v.id,
                              enabled: answers.voiceEnabled,
                            },
                          )
                        }}
                        className="relative flex h-[224px] w-[142px] cursor-pointer flex-col items-center justify-end overflow-hidden rounded-2xl bg-[#F7F7F8] px-4 py-6 ring-1 ring-black/[0.035] transition-colors duration-200 hover:bg-[#EFEFF2] active:scale-[0.985] focus-visible:outline-none md:h-[228px] md:w-[158px]"
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            backgroundImage:
                              'linear-gradient(200deg, #EEF1FD 0%, #D6ECF2 48%, #9FE2D7 100%)',
                          }}
                          className={`pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500 ease-out ${
                            selected ? 'opacity-100' : 'opacity-0'
                          }`}
                        />

                        <span
                          className={`relative z-10 text-[15px] font-bold transition-colors duration-200 ${
                            selected ? 'text-[#141414]' : 'text-[#52525b]'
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
                <span className="text-[14.5px] font-semibold text-[#141414]">
                  {ru ? 'Озвучка включена' : 'Ovoz yoqilgan'}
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
                  className={`relative inline-flex h-8 w-12 cursor-pointer items-center rounded-full p-1 transition-colors duration-150 ${
                    answers.voiceEnabled ? 'bg-[#61C4B8]' : 'bg-[#d4d4d8]'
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

          {/* 9. AGE INPUT */}
          {currentStep === 'age' && (
            <div className="flex w-full flex-col items-center text-center">
              <div className="flex items-center justify-center gap-2">
                <h1 className="text-[23px] font-bold leading-tight text-[#141414]">
                  {ru ? 'Сколько тебе лет?' : 'Yoshingiz nechada?'}
                </h1>
                <button
                  type="button"
                  onClick={() => setShowAgeInfo((v) => !v)}
                  aria-label={ru ? 'Зачем это нужно' : 'Bu nima uchun kerak'}
                  className="grid size-8 cursor-pointer place-items-center rounded-full text-[#6b7280] hover:bg-[#f3f4f6]"
                >
                  <Info size={18} />
                </button>
              </div>

              {showAgeInfo && (
                <p className="mt-2 max-w-[300px] rounded-xl bg-[#f3f4f6] px-3 py-2 text-xs font-medium text-[#4b5563]">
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
                value={answers.age}
                onChange={(e) => setAnswers((p) => ({ ...p, age: e.target.value.slice(0, 3) }))}
                placeholder={ru ? 'Ваш возраст' : 'Yoshingiz'}
                aria-label={ru ? 'Ваш возраст' : 'Yoshingiz'}
                className="mt-7 h-[52px] w-[280px] rounded-xl border-2 border-[#141414] bg-white px-4 text-center text-[18px] font-bold text-[#141414] placeholder:text-[#9ca3af] focus:outline-none"
              />
            </div>
          )}

          {/* 10. LEVEL SELECTION (Dynamically Math vs CS & Coding!) */}
          {currentStep === 'level' && (
            <div className="flex w-full flex-col items-center">
              <div className="w-full max-w-[420px] text-left md:max-w-[400px]">
                <h1 className="text-[22px] font-bold leading-[28px] text-[#141414] md:text-[24px] md:leading-[30px]">
                  {isCs
                    ? (ru ? 'Какой у тебя опыт в программировании?' : 'Hozirgi dasturlash darajangiz qaysi?')
                    : (ru ? 'Какой у тебя текущий уровень математики?' : 'Hozirgi matematika darajangiz qaysi?')}
                </h1>
              </div>

              <div
                role="radiogroup"
                aria-label={ru ? 'Уровень' : 'Daraja'}
                className="mt-6 grid w-full max-w-[350px] grid-cols-2 gap-3 md:mt-10 md:max-w-[748px] md:grid-cols-4"
              >
                {levelCards.map((card, idx) => (
                  <HueShiftRadioCard
                    key={card.id}
                    selected={answers.level === card.id}
                    wash={card.wash}
                    delayMs={idx * 45}
                    onClick={() => {
                      haptics.selection()
                      playSound('assessment-click-option-1')
                      setAnswers((p) => ({ ...p, level: card.id }))
                    }}
                  >
                    <LevelDiagramSvg id={card.id} />
                    <div className="mt-2">
                      <span
                        className={`block text-[14.5px] font-bold leading-tight transition-colors ${
                          answers.level === card.id ? 'text-[#141414]' : 'text-[#52525b]'
                        }`}
                      >
                        {ru ? card.ru : card.uz}
                      </span>
                      <span className="mt-1.5 block text-[12px] font-normal leading-snug text-[#71717a]">
                        {ru ? card.descRu : card.descUz}
                      </span>
                    </div>
                  </HueShiftRadioCard>
                ))}
              </div>
            </div>
          )}

          {/* 11. OPEN GOAL */}
          {currentStep === 'goal' && (
            <div className="flex w-full max-w-[440px] flex-col items-center text-center">
              <KojiMascot mode="goal" talking={isSpeaking} className="h-[184px] w-[140px]" />
              <h1 className="-mt-2 text-balance text-[22px] font-bold leading-[29px] text-[#141414] md:text-[24px]">
                {ru
                  ? 'Есть ли что-то ещё, над чем нам стоит поработать?'
                  : 'Yana qaysi mavzu ustida birga ishlashimizni xohlaysiz?'}
              </h1>

              <div className="mt-6 flex h-14 w-full max-w-[350px] items-center gap-2 rounded-full border border-[#d4d4d8] bg-white px-3 shadow-xs focus-within:border-[#141414]">
                <span className="grid size-8 shrink-0 place-items-center rounded-full text-[#52525b]" aria-hidden="true">
                  <Plus size={18} />
                </span>
                <input
                  type="text"
                  maxLength={300}
                  value={answers.customGoal}
                  onChange={(e) => setAnswers((p) => ({ ...p, customGoal: e.target.value }))}
                  placeholder={ru ? 'Опишите тему или цель' : 'Mavzu yoki maqsadni yozing'}
                  aria-label={ru ? 'Опишите тему или цель' : 'Mavzu yoki maqsadni yozing'}
                  className="min-w-0 flex-1 bg-transparent text-[14.5px] font-normal text-[#141414] placeholder:text-[#9ca3af] focus:outline-none"
                />
                {answers.customGoal.trim().length > 0 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label={ru ? 'Отправить' : 'Yuborish'}
                    className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-[#141414] text-white transition-transform active:scale-95"
                  >
                    <ArrowUp size={16} strokeWidth={2.6} />
                  </button>
                ) : (
                  <span className="grid size-8 shrink-0 place-items-center rounded-full text-[#52525b]" aria-hidden="true">
                    <Mic size={17} />
                  </span>
                )}
              </div>
            </div>
          )}

          {/* 12. DIAGNOSTIC INTRO (Live `MAIN_AssessmentIntro` Rive animation!) */}
          {currentStep === 'diagnostic_intro' && (
            <div className="flex w-full flex-col items-center text-center">
              <KojiMascot
                mode="diagnostic"
                subject={track}
                talking={isSpeaking}
                className="h-[230px] w-[230px]"
              />
              <h1 className="-mt-3 max-w-[350px] text-balance text-[23px] font-bold leading-[30px] text-[#141414]">
                {ru
                  ? 'Теперь скажи, сможешь ли решить следующие три задачи.'
                  : 'Endi keyingi uchta misolni yecha olasizmi — menga ayting.'}
              </h1>
            </div>
          )}

          {/* 13–15. DIAGNOSTIC PROBLEMS 1, 2, 3 (Dynamically Math vs CS & Coding!) */}
          {currentStep === 'diagnostic_1' && (
            <div className="flex w-full max-w-[420px] flex-col items-center">
              <div className="mb-4 flex w-full items-center gap-2.5">
                <KojiMascot mode="tutor" talking={isSpeaking} className="h-[118px] w-[92px] shrink-0" />
                <h1 className="text-left text-[20px] font-bold leading-[26px] text-[#141414]">
                  {isCs
                    ? ru
                      ? 'Дойдёт ли робот ▲ до звезды ★ после этих команд?'
                      : 'Robot ▲ ushbu buyruqlardan so‘ng ★ katakka yetib borishini aniqlay olasizmi?'
                    : ru
                      ? 'Сможешь найти вертикальное расстояние между этими точками?'
                      : 'Ushbu ikki nuqta orasidagi masofani topa olasizmi?'}
                </h1>
              </div>
              {isCs ? <CsDiagnosticRobotCard ru={ru} /> : <DiagnosticCoordinateCard variant="vertical" ru={ru} />}
            </div>
          )}

          {currentStep === 'diagnostic_2' && (
            <div className="flex w-full max-w-[420px] flex-col items-center">
              <div className="mb-4 flex w-full items-center gap-2.5">
                <KojiMascot mode="tutor" talking={isSpeaking} className="h-[118px] w-[92px] shrink-0" />
                <h1 className="text-left text-[20px] font-bold leading-[26px] text-[#141414]">
                  {isCs
                    ? ru
                      ? 'Сможешь определить, какое число выведет эта программа?'
                      : 'Ushbu dastur bajarilganda qanday son chiqishini topa olasizmi?'
                    : ru
                      ? 'А расстояние по диагонали с помощью формулы?'
                      : 'Formula yordamida (1, 5) va (4, 1) orasidagi masofani-chi?'}
                </h1>
              </div>
              {isCs ? <CsDiagnosticCodeCard ru={ru} /> : <DiagnosticCoordinateCard variant="diagonal" ru={ru} />}
            </div>
          )}

          {currentStep === 'diagnostic_3' && (
            <div className="flex w-full max-w-[420px] flex-col items-center">
              <div className="mb-4 flex w-full items-center gap-2.5">
                <KojiMascot mode="tutor" talking={isSpeaking} className="h-[118px] w-[92px] shrink-0" />
                <h1 className="text-left text-[20px] font-bold leading-[26px] text-[#141414]">
                  {isCs
                    ? ru
                      ? 'Знаешь ли ты, сколько шагов нужно для поиска числа в отсортированном списке?'
                      : 'Tartiblangan ro‘yxatdan sonni eng tez topish uchun necha qadam kerakligini bilasizmi?'
                    : ru
                      ? 'Сможешь определить, сколько решений у этого уравнения?'
                      : 'Ushbu tenglamaning nechta yechimi borligini aniqlay olasizmi?'}
                </h1>
              </div>
              {isCs ? <CsDiagnosticSearchCard ru={ru} /> : <DiagnosticEquationCard ru={ru} />}
            </div>
          )}

          {/* 16. COMPLETE FINALE (Unclipped Localized UZ/RU Math & CS Topic-Cloud Bloom + Live Rive Koji!) */}
          {currentStep === 'complete' && (
            <div className="flex w-full flex-col items-center overflow-x-hidden text-center">
              <h1
                className={`min-h-[62px] max-w-[360px] text-balance text-[24px] font-bold leading-[30px] text-[#141414] transition-opacity duration-300 ${
                  finalePhase === 'fading' ? 'opacity-0' : 'opacity-100'
                }`}
              >
                {finalePhase === 'second'
                  ? (ru ? 'Твоим возможностям нет предела.' : 'Imkoniyatlaringizning chegarasi yo‘q.')
                  : (ru ? 'У нас есть всё необходимое.' : 'Siz uchun hamma narsa tayyor.')}
              </h1>

              <KnowledgeGraphBloomStage track={track} ru={ru} talking={isSpeaking} />
            </div>
          )}
        </div>

        {/* Pinned Bottom Action Bar */}
        <footer className="shrink-0 px-5 pt-3 pb-[calc(1rem+var(--safe-bottom,0px))]">
          {isDiagnosticStep ? (
            <div
              role="radiogroup"
              aria-label={ru ? 'Уверенность' : 'Ishonch'}
              className="mx-auto flex max-w-[312px] items-center justify-center gap-2"
            >
              {(
                [
                  { id: 'no' as const, uz: 'Yo‘q', ru: 'Нет' },
                  { id: 'maybe' as const, uz: 'Balki', ru: 'Возможно' },
                  { id: 'yes' as const, uz: 'Ha', ru: 'Да' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={answers.diagnostics[currentStep] === opt.id}
                  onClick={() => handleDiagnosticPick(currentStep, opt.id)}
                  className="h-[52px] min-w-[96px] flex-1 cursor-pointer rounded-full bg-[#f2f2f5] px-4 text-[15px] font-bold text-[#141414] transition-colors duration-200 hover:bg-[#e5e7eb] active:bg-[#dbeafe]"
                >
                  {ru ? opt.ru : opt.uz}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <BrilliantCtaButton disabled={!canContinue || submitting} onClick={handleNext}>
                {currentStep === 'welcome'
                  ? (ru ? 'Продолжить' : 'Davom etish')
                  : currentStep === 'goal' && answers.customGoal.trim() === ''
                    ? (ru ? 'Пропустить' : 'Hozircha o‘tkazib yuborish')
                    : (ru ? 'Продолжить' : 'Davom etish')}
              </BrilliantCtaButton>

              {currentStep === 'welcome' && (
                <button
                  type="button"
                  onClick={() => {
                    haptics.selection()
                    onDone()
                  }}
                  className="mx-auto min-h-[36px] cursor-pointer px-4 text-[13.5px] font-semibold text-[#6b7280] transition-colors hover:text-[#141414]"
                >
                  {ru ? 'Уже есть аккаунт? Войти' : 'Akkauntingiz bormi? Kirish'}
                </button>
              )}
            </div>
          )}
        </footer>
      </div>
    </main>
  )
}
