import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronLeft, Minus, Volume2, VolumeX, X } from 'lucide-react'
import { playSound } from '../../../shared/lib/sounds'
import { haptics } from '../../../platform/haptics'
import { track as trackEvent } from '../../../shared/lib/analytics'
import { requestNotificationPermission, scheduleDailyStreakReminder } from '../../../platform/native'
import { BrilliantCtaButton, BrilliantOptionCard } from '../Onboarding'
import { KojiMascot } from '../KojiMascot'
import { BrilliantSubjectFan, HeroCarouselStage } from '../components/BrilliantSubjectFan'
import {
  EducatorsTrustStage,
  type AnyLevelId,
  KnowledgeGraphBloomStage,
  LevelDiagramSvg,
  MathLadderDiagnosticCard,
  NotificationPrePromptCard,
  ParentRoleIconSvg,
  ParentToolsList,
  ParentTrustCarousel,
  getMathDiagnosticNode,
  getMathDiagnosticPrompt,
  getStartingTopicLabel,
} from '../components/BrilliantWelcomeVisuals'
import {
  getActiveOnboardingSteps,
  getOnboardingSegments,
  isProgressHeaderHidden,
  type DiagnosticConfidence,
  type OnboardingState,
} from '../types'
import { ORIGINAL_COPY } from './original-nux'

const INITIAL: OnboardingState = {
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

interface Props {
  onDone: () => void
}

/**
 * «Original 1:1 (English)» rejimi:
 * matnlar va qaror daraxti aynan Brilliant Web NUX (1b_zp4opr9ln.js) + Android ADB
 * yozuvlaridan olingan; vizual komponentlar KIVVI ning Android-parity komponentlari.
 */
export function OriginalOnboarding({ onDone }: Props) {
  const [answers, setAnswers] = useState<OnboardingState>(INITIAL)
  const [index, setIndex] = useState(0)
  const [summaryPhase, setSummaryPhase] = useState<'reviewing' | 'result'>('reviewing')
  const [finalePhase, setFinalePhase] = useState(0)
  const [muted, setMuted] = useState(false)

  const activeSteps = useMemo(() => getActiveOnboardingSteps(answers), [answers])
  const step = activeSteps[Math.min(index, activeSteps.length - 1)]!
  const isCs = answers.subject === 'cs'
  const track: 'math' | 'cs' = isCs ? 'cs' : 'math'
  const isDiagnostic = step === 'diagnostic_1' || step === 'diagnostic_2' || step === 'diagnostic_3'
  const showHeader = !isProgressHeaderHidden(step, answers.subject)
  const segments = getOnboardingSegments(step, activeSteps)
  const cta = ORIGINAL_COPY.common.continue

  const goTo = (nextIndex: number) => {
    haptics.selection()
    playSound('continue')
    setIndex(nextIndex)
    setSummaryPhase('reviewing')
    setFinalePhase(0)
    trackEvent('onboarding_step_view', { step: activeSteps[nextIndex] ?? 'done', mode: 'original' })
  }
  const next = () => {
    if (index + 1 >= activeSteps.length) {
      trackEvent('onboarding_complete', { mode: 'original' })
      onDone()
      return
    }
    goTo(index + 1)
  }
  const back = () => {
    if (index > 0) goTo(index - 1)
  }

  const canContinue = (() => {
    switch (step) {
      case 'hero': return true
      case 'welcome': return true
      case 'subject': return Boolean(answers.subject)
      case 'motivation': return Boolean(answers.motivation)
      case 'sub_goal': return Boolean(answers.subGoal)
      case 'parent_role': return Boolean(answers.parentRole)
      case 'voice': return Boolean(answers.voiceStyle)
      case 'age': return /^\d{1,3}$/.test(answers.age) && Number(answers.age) >= 5 && Number(answers.age) <= 120
      case 'level': return Boolean(answers.level)
      case 'calculus_start': return Boolean(answers.calculusStart)
      case 'daily_goal': return Boolean(answers.dailyGoalMinutes)
      case 'daily_routine': return Boolean(answers.studyRoutine)
      case 'diagnostic_summary': return summaryPhase === 'result'
      case 'complete': return finalePhase >= 2
      case 'goal': return true
      default: return true
    }
  })()

  // Auto-phases: diagnostic summary review -> result; finale 3 beats
  useEffect(() => {
    if (step === 'diagnostic_summary' && summaryPhase === 'reviewing') {
      const timer = window.setTimeout(() => setSummaryPhase('result'), 1800)
      return () => window.clearTimeout(timer)
    }
    if (step === 'complete' && finalePhase < 3) {
      const timer = window.setTimeout(() => setFinalePhase(p => Math.min(3, p + 1)), 2200)
      return () => window.clearTimeout(timer)
    }
  }, [step, summaryPhase, finalePhase])

  const pickDiagnostic = (confidence: DiagnosticConfidence) => {
    haptics.selection()
    playSound('assessment-click-option-1')
    setAnswers(p => ({ ...p, diagnostics: { ...p.diagnostics, [step]: confidence } }))
    const current = activeSteps.indexOf(step)
    if (current + 1 < activeSteps.length) {
      const nextStep = activeSteps[current + 1]
      if (nextStep?.startsWith('diagnostic_') || nextStep === 'diagnostic_summary' || nextStep === 'complete') {
        goTo(current + 1)
      } else {
        setAnswers(p => ({ ...p, diagnostics: { ...p.diagnostics, [step]: confidence } }))
        next()
      }
    }
  }

  const renderChoices = (
    options: readonly string[],
    selected: string | null,
    onSelect: (v: string) => void,
    isCsCards = false,
  ) => (
    <div
      role="radiogroup"
      className="mt-5 grid w-full max-w-[356px] grid-cols-2 gap-3 md:mt-10 md:max-w-[748px] md:grid-cols-4"
    >
      {options.map((label, idx) => {
        const value = label.split('\n')[0] ?? label
        const isSelected = selected === value
        return (
          <BrilliantOptionCard
            key={label}
            selected={isSelected}
            dimmed={Boolean(selected && !isSelected)}
            dark={false}
            isCs={isCsCards}
            delayMs={idx * 40}
            onClick={() => {
              haptics.selection()
              playSound('assessment-click-option-1')
              onSelect(value)
            }}
          >
            <div className="my-auto flex flex-col items-center gap-3 text-center">
              <span className="whitespace-pre-line text-[14.5px] font-bold leading-snug">{label}</span>
            </div>
          </BrilliantOptionCard>
        )
      })}
    </div>
  )

  const renderBody = () => {
    switch (step) {
      case 'hero':
        return (
          <div className="flex w-full flex-1 flex-col items-center justify-evenly text-center">
            <div className="ob-hero-video flex w-full justify-center"><HeroCarouselStage ru={false} dark={false} /></div>
            <div className="flex flex-col items-center">
              <h1 className="ob-hero-title max-w-[330px] text-balance font-serif text-[32px] font-medium leading-[39px] sm:max-w-[440px] sm:text-[38px]">
                {ORIGINAL_COPY.landing.title}
              </h1>
              <p className="ob-hero-sub mt-3 max-w-[290px] text-[15px]">{ORIGINAL_COPY.landing.subtitle}</p>
            </div>
          </div>
        )
      case 'welcome':
        return (
          <div className="flex w-full flex-col items-center text-center">
            <KojiMascot mode="welcome" dark={false} talking={false} className="h-[196px] w-[150px]" />
            <h1 className="-mt-3 text-[25px] font-bold">{ORIGINAL_COPY.welcome.title}</h1>
            <p className="mt-1.5 text-[20px] font-bold">{ORIGINAL_COPY.welcome.subtitle}</p>
          </div>
        )
      case 'subject':
        return (
          <div className="flex w-full flex-col items-center">
            <div className="flex w-full max-w-[540px] items-center gap-3">
              <KojiMascot mode="tutor" dark={false} talking={false} className="h-[112px] w-[88px] shrink-0" />
              <div>
                <h1 className="text-[22px] font-bold">{ORIGINAL_COPY.subject.title}</h1>
                <p className="mt-1 text-[14px]">{ORIGINAL_COPY.subject.subtitle}</p>
              </div>
            </div>
            <BrilliantSubjectFan
              selected={answers.subject}
              ru={false}
              dark={false}
              lang="en"
              onSelect={subject => setAnswers(p => ({ ...p, subject }))}
            />
          </div>
        )
      case 'motivation':
        return (
          <div className="flex w-full flex-col items-center">
            <h1 className="text-[22px] font-bold">{ORIGINAL_COPY.motivation.title}</h1>
            {renderChoices(ORIGINAL_COPY.motivation.options, answers.motivation, motivation => {
              setAnswers(p => ({ ...p, motivation }))
              next()
            })}
          </div>
        )
      case 'sub_goal':
        return (
          <div className="flex w-full flex-col items-center">
            <h1 className="text-[22px] font-bold">{ORIGINAL_COPY.subGoal.title}</h1>
            {renderChoices(ORIGINAL_COPY.subGoal.options, answers.subGoal, subGoal => {
              setAnswers(p => ({ ...p, subGoal }))
              next()
            })}
          </div>
        )
      case 'interstitial_plan':
      case 'interstitial_tiles':
      case 'interstitial_area':
      case 'interstitial_ask': {
        const idx = {
          interstitial_plan: 0,
          interstitial_tiles: 1,
          interstitial_area: 2,
          interstitial_ask: 3,
        }[step]
        return (
          <div className="flex w-full max-w-[440px] flex-col items-center text-center">
            <h1 className="mb-4 text-balance text-[22px] font-bold leading-[28px] md:text-[24px]">
              {ORIGINAL_COPY.interstitials[idx]}
            </h1>
            <KojiMascot mode="tutor" dark={false} talking={false} className="h-[168px] w-[130px]" />
          </div>
        )
      }
      case 'educators':
        return (
          <div className="flex w-full flex-col items-center text-center">
            <h1 className="text-[22px] font-bold">{ORIGINAL_COPY.interstitials[4]}</h1>
            <EducatorsTrustStage track={track} ru={false} dark={false} />
          </div>
        )
      case 'parent_trust':
        return (
          <div className="flex w-full flex-col items-center text-center">
            <h1 className="text-[24px] font-bold">{ORIGINAL_COPY.parentTrust.title}</h1>
            <p className="mt-2 text-[14.5px]">{ORIGINAL_COPY.parentTrust.subtitle}</p>
            <ParentTrustCarousel ru={false} dark={false} talking={false} />
          </div>
        )
      case 'parent_tools':
        return (
          <div className="flex w-full flex-col items-center text-center">
            <h1 className="text-[23px] font-bold">Brilliant provides you with the best tools for your child’s learning</h1>
            <ParentToolsList ru={false} dark={false} />
          </div>
        )
      case 'parent_role':
        return (
          <div className="flex w-full flex-col items-center">
            <h1 className="text-[22px] font-bold">First, what brings you to Brilliant?</h1>
            <div role="radiogroup" className="mt-5 grid w-full max-w-[356px] grid-cols-2 gap-3 md:max-w-[748px] md:grid-cols-4">
              {(['parent', 'homeschool', 'teacher', 'self'] as const).map((role, idx) => {
                const labels = ['I’m a parent', 'I’m homeschooling', 'I’m a teacher', 'I’m learning for myself']
                return (
                  <BrilliantOptionCard
                    key={role}
                    selected={answers.parentRole === role}
                    dimmed={Boolean(answers.parentRole && answers.parentRole !== role)}
                    dark={false}
                    isCs={false}
                    delayMs={idx * 40}
                    onClick={() => { haptics.selection(); setAnswers(p => ({ ...p, parentRole: role })) }}
                  >
                    <div className="my-auto flex flex-col items-center gap-4">
                      <ParentRoleIconSvg id={role} dark={false} />
                      <span className="text-[14.5px] font-bold">{labels[idx]}</span>
                    </div>
                  </BrilliantOptionCard>
                )
              })}
            </div>
          </div>
        )
      case 'voice':
        return (
          <div className="flex w-full flex-col items-center text-center">
            <h1 className="text-[23px] font-bold">{ORIGINAL_COPY.voice.title}</h1>
            <p className="mt-2 text-[15px]">{ORIGINAL_COPY.voice.subtitle}</p>
            {renderChoices(ORIGINAL_COPY.voice.options, answers.voiceStyle, voiceStyle => {
              setAnswers(p => ({ ...p, voiceStyle: voiceStyle as 'melodic' | 'deep' }))
              playSound('router-koji-recommendation')
            })}
            <button
              type="button"
              role="switch"
              aria-checked={answers.voiceEnabled}
              onClick={() => setAnswers(p => ({ ...p, voiceEnabled: !p.voiceEnabled }))}
              className="mt-8 flex items-center gap-3 text-[14.5px] font-semibold"
            >
              <span>{answers.voiceEnabled ? ORIGINAL_COPY.voice.switchOn : ORIGINAL_COPY.voice.switchOff}</span>
              {answers.voiceEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
          </div>
        )
      case 'age':
        return (
          <div className="flex w-full max-w-[380px] flex-col items-center text-center">
            <div className="flex items-center gap-2.5">
              <KojiMascot mode="tutor" dark={false} talking={false} className="h-[108px] w-[86px] shrink-0" />
              <h1 className="text-[23px] font-bold">{ORIGINAL_COPY.age.title}</h1>
            </div>
            <input
              type="number"
              inputMode="numeric"
              min={5}
              max={120}
              value={answers.age}
              onChange={e => setAnswers(p => ({ ...p, age: e.target.value.slice(0, 3) }))}
              placeholder={ORIGINAL_COPY.age.placeholder}
              aria-label={ORIGINAL_COPY.age.placeholder}
              className="mt-7 h-[54px] w-full max-w-[312px] rounded-xl border-2 border-[#141414] px-4 text-[17px]"
            />
            <p className="mt-4 text-[12px] opacity-70">{ORIGINAL_COPY.age.policy}</p>
          </div>
        )
      case 'level': {
        const copy = isCs ? ORIGINAL_COPY.levelCs : ORIGINAL_COPY.levelMath
        return (
          <div className="flex w-full flex-col items-center">
            <h1 className="text-[22px] font-bold">{copy.title}</h1>
            <div role="radiogroup" className="mt-5 grid w-full max-w-[356px] grid-cols-2 gap-3 md:mt-10 md:max-w-[748px] md:grid-cols-4">
              {copy.options.map((label, idx) => {
                const value = label.split('\n')[0] ?? label
                const selected = answers.level === value
                return (
                  <BrilliantOptionCard
                    key={label}
                    selected={selected}
                    dimmed={Boolean(answers.level && !selected)}
                    dark={false}
                    isCs={isCs}
                    delayMs={idx * 40}
                    onClick={() => { haptics.selection(); playSound('assessment-click-option-1'); setAnswers(p => ({ ...p, level: value })) }}
                  >
                    <LevelDiagramSvg id={value as AnyLevelId} dark={false} />
                    <span className="whitespace-pre-line text-[14.5px] font-bold leading-snug">{label}</span>
                  </BrilliantOptionCard>
                )
              })}
            </div>
          </div>
        )
      }
      case 'goal':
        return (
          <div className="flex w-full max-w-[440px] flex-col items-center text-center">
            <KojiMascot mode="goal" dark={false} talking={false} className="h-[176px] w-[136px]" />
            <h1 className="text-[22px] font-bold">{ORIGINAL_COPY.goal.subtitle}</h1>
            <input
              type="text"
              maxLength={300}
              value={answers.customGoal}
              onChange={e => setAnswers(p => ({ ...p, customGoal: e.target.value }))}
              placeholder={ORIGINAL_COPY.goal.placeholder}
              aria-label={ORIGINAL_COPY.goal.subtitle}
              className="mt-6 h-[52px] w-full max-w-[356px] rounded-full border border-[#D4D4D8] px-4 text-[14.5px]"
            />
            <p className="mt-3 text-[12px] opacity-70">{ORIGINAL_COPY.goal.attachPhoto} · {ORIGINAL_COPY.goal.recordVoice}</p>
          </div>
        )
      case 'diagnostic_intro':
        return (
          <div className="flex w-full flex-col items-center text-center">
            <KojiMascot mode="diagnostic" dark={false} subject={track} talking={false} className="h-[228px] w-[228px]" />
            <h1 className="text-[23px] font-bold">{ORIGINAL_COPY.diagnosticIntro}</h1>
          </div>
        )
      case 'diagnostic_1':
      case 'diagnostic_2':
      case 'diagnostic_3': {
        const stepNum = step === 'diagnostic_1' ? 1 : step === 'diagnostic_2' ? 2 : 3
        const nodeId = getMathDiagnosticNode(answers.level, stepNum, answers.diagnostics)
        return (
          <div className="flex w-full max-w-[364px] flex-col items-center">
            <h1 className="mb-4 w-full max-w-[344px] text-left text-[18.5px] font-medium">
              {getMathDiagnosticPrompt(nodeId, 'en')}
            </h1>
            <MathLadderDiagnosticCard nodeId={nodeId} ru={false} lang="en" dark={true} />
          </div>
        )
      }
      case 'diagnostic_summary': {
        const finalNodeId = getMathDiagnosticNode(answers.level, 3, answers.diagnostics)
        const topic = getStartingTopicLabel(track, answers.level, answers.diagnostics, false)
        return (
          <div className="flex w-full max-w-[364px] flex-col items-center">
            <h1 className="mb-3 w-full max-w-[344px] text-left text-[18px] font-medium opacity-65">
              {getMathDiagnosticPrompt(finalNodeId, 'en')}
            </h1>
            <MathLadderDiagnosticCard nodeId={finalNodeId} ru={false} lang="en" dark={true} dimmed />
            <div role="status" className="mt-3 w-full rounded-2xl border border-white/15 bg-[#112423] px-4 py-3.5 text-left text-[15px] font-semibold">
              {summaryPhase === 'reviewing'
                ? ORIGINAL_COPY.summaryReviewing
                : ORIGINAL_COPY.summaryResult(topic)}
            </div>
          </div>
        )
      }
      case 'complete': {
        const stageMap = ['solo', 'topics', 'stars', 'constellation'] as const
        const stage = stageMap[Math.min(finalePhase, 3)]!
        const text =
          stage === 'constellation'
            ? ORIGINAL_COPY.complete[2]!
            : stage === 'stars'
              ? ORIGINAL_COPY.complete[1]!
              : ORIGINAL_COPY.complete[0]!
        return (
          <div className="flex w-full flex-col items-center text-center">
            <h1 className="text-[24px] font-bold">{text}</h1>
            <KnowledgeGraphBloomStage
              track={track}
              ru={false}
              dark={true}
              stage={stage}
              level={answers.level}
              diagnostics={answers.diagnostics}
              talking={false}
            />
          </div>
        )
      }
      case 'daily_goal':
        return (
          <div className="flex w-full flex-col items-center">
            <h1 className="text-[22px] font-bold">{ORIGINAL_COPY.dailyGoal.title}</h1>
            {renderChoices(ORIGINAL_COPY.dailyGoal.options, answers.dailyGoalMinutes?.toString() ?? null, v => {
              setAnswers(p => ({ ...p, dailyGoalMinutes: Number(v.replace(' min', '')) as 10 | 20 | 30 | 60 }))
            }, true)}
          </div>
        )
      case 'daily_routine':
        return (
          <div className="flex w-full flex-col items-center">
            <h1 className="text-[22px] font-bold">{ORIGINAL_COPY.dailyRoutine.title}</h1>
            {renderChoices(ORIGINAL_COPY.dailyRoutine.options, answers.studyRoutine ?? null, v => {
              const map: Record<string, 'morning' | 'afternoon' | 'night' | 'other'> = {
                'Morning routine': 'morning',
                'Afternoon break': 'afternoon',
                'Nightly ritual': 'night',
                'Another time': 'other',
              }
              setAnswers(p => ({ ...p, studyRoutine: map[v] ?? 'other' }))
            }, true)}
          </div>
        )
      case 'notifications':
        return (
          <div className="flex w-full max-w-[380px] flex-col items-center text-center">
            <NotificationPrePromptCard ru={false} dark={false} track={track} talking={false} />
            <h1 className="mt-9 text-[25px] font-bold">{ORIGINAL_COPY.notifications.title}</h1>
            <p className="mt-2.5 text-[14.5px]">{ORIGINAL_COPY.notifications.subtitle}</p>
          </div>
        )
      case 'signup':
        return (
          <div className="flex w-full max-w-[348px] flex-col items-center text-center">
            <KojiMascot mode="welcome" dark={false} talking={false} className="h-[144px] w-[116px]" />
            <h1 className="text-[25px] font-bold">{ORIGINAL_COPY.signup.title}</h1>
            <p className="mt-3 text-[14px] opacity-75">{ORIGINAL_COPY.signup.terms}</p>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <main className="first-launch-screen flex min-h-dvh flex-col bg-[#121212] text-white">
      {showHeader ? (
        <header className="mx-auto flex w-full max-w-[780px] items-center gap-2.5 px-3 pt-[calc(var(--safe-top,0px)+14px)] pb-1.5">
          <button type="button" onClick={back} aria-label={ORIGINAL_COPY.common.goBack} className="grid size-9 place-items-center">
            <ChevronLeft size={24} />
          </button>
          <div
            role="progressbar"
            aria-label="Onboarding progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round((segments[0] + segments[1] + segments[2]) / 3)}
            className="flex flex-1 items-center gap-1.5"
          >
            {segments.map((pct, i) => (
              <div key={i} className="h-[7px] flex-1 overflow-hidden rounded-full bg-white/20">
                <div className="h-full rounded-full bg-[#8FD5CE] transition-[width] duration-250" style={{ width: `${pct}%` }} />
              </div>
            ))}
          </div>
          <button
            type="button"
            aria-label={muted ? ORIGINAL_COPY.common.unmute : ORIGINAL_COPY.common.mute}
            onClick={() => setMuted(m => !m)}
            className="grid size-9 place-items-center"
          >
            {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
        </header>
      ) : <div className="pt-[calc(var(--safe-top,0px)+14px)]" />}

      <div className="flex flex-1 flex-col items-center px-5 pt-5 sm:justify-center sm:pt-0">{renderBody()}</div>

      <footer className="shrink-0 px-5 pt-3 pb-[calc(1rem+var(--safe-bottom,0px))]">
        {step === 'hero' ? (
          <div className="flex flex-col gap-2">
            <BrilliantCtaButton onClick={() => {
              setAnswers(p => ({ ...p, persona: 'learner' }))
              goTo(1)
            }}>{ORIGINAL_COPY.landing.learner}</BrilliantCtaButton>
            <BrilliantCtaButton onClick={() => {
              setAnswers(p => ({ ...p, persona: 'parent_teacher' }))
              goTo(1)
            }}>{ORIGINAL_COPY.landing.parentOrTeacher}</BrilliantCtaButton>
            <button type="button" onClick={onDone} className="mx-auto py-2 text-[14.5px] font-semibold underline">
              {ORIGINAL_COPY.landing.existingUser} {ORIGINAL_COPY.landing.signIn}
            </button>
          </div>
        ) : isDiagnostic ? (
          <div className="mx-auto flex w-full max-w-[364px] items-center gap-2.5">
            <KojiMascot mode="tutor" dark={false} talking={false} className="h-[62px] w-[56px] shrink-0" />
            <div role="radiogroup" aria-label="Confidence" className="flex flex-1 items-center gap-2">
              {(['no', 'maybe', 'yes'] as const).map((id, idx) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={answers.diagnostics[step] === id}
                  onClick={() => pickDiagnostic(id)}
                  className="flex h-[50px] flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-white/10 text-[15px] font-semibold"
                >
                  {answers.diagnostics[step] === id && (idx === 0 ? <X size={14} /> : idx === 1 ? <Minus size={14} /> : <Check size={14} />)}
                  {ORIGINAL_COPY.diagnosticOptions[idx]}
                </button>
              ))}
            </div>
          </div>
        ) : step === 'notifications' ? (
          <div className="flex flex-col gap-2">
            <BrilliantCtaButton onClick={async () => {
              await requestNotificationPermission().catch(() => {})
              scheduleDailyStreakReminder('20:00', 'uz').catch(() => {})
              setAnswers(p => ({ ...p, notificationsAllowed: true }))
              next()
            }}>{ORIGINAL_COPY.notifications.allow}</BrilliantCtaButton>
            <BrilliantCtaButton onClick={() => { setAnswers(p => ({ ...p, notificationsAllowed: false })); next() }}>
              {ORIGINAL_COPY.notifications.deny}
            </BrilliantCtaButton>
          </div>
        ) : step === 'signup' ? (
          <div className="flex flex-col gap-2">
            <BrilliantCtaButton onClick={onDone}>{ORIGINAL_COPY.signup.google}</BrilliantCtaButton>
            <BrilliantCtaButton onClick={onDone}>{ORIGINAL_COPY.signup.apple}</BrilliantCtaButton>
            <button type="button" onClick={onDone} className="mx-auto py-2 text-[14px] font-semibold">
              {ORIGINAL_COPY.signup.existingUser} {ORIGINAL_COPY.signup.signIn}
            </button>
          </div>
        ) : step === 'goal' ? (
          <BrilliantCtaButton disabled={!canContinue} onClick={next}>
            {answers.customGoal.trim() === '' ? ORIGINAL_COPY.goal.skip : cta}
          </BrilliantCtaButton>
        ) : step === 'diagnostic_summary' && summaryPhase === 'reviewing' ? null : (
          <BrilliantCtaButton disabled={!canContinue} onClick={next}>{cta}</BrilliantCtaButton>
        )}
      </footer>
    </main>
  )
}
