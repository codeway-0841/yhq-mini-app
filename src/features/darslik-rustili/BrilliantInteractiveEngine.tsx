import { useEffect, useState } from 'react'
import { RotateCcw, Sparkles, Volume2 } from 'lucide-react'
import { useAppStore } from '../../shared/store/useAppStore'
import { cn } from '../../shared/lib/cn'
import { speak, stopSpeaking } from '../../shared/lib/speech'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import {
  BrilliantPhase1Shell,
  BrilliantZeroJumpTray,
  type Phase1WhyInfo,
} from './BrilliantPhase1Shell'

export interface BilingualText {
  uz: string
  ru: string
}

export type HeroMetaphor = 'shield' | 'prism' | 'slicer' | 'pulse' | 'xray' | 'studio'

export interface IntroStepSpec {
  kind: 'intro'
  id: string
  metaphor: HeroMetaphor
  title: BilingualText
  subtitle: BilingualText
  sampleWord: string
  sampleHint: BilingualText
}

export interface ToggleLabStepSpec {
  kind: 'toggle_lab'
  id: string
  metaphor: HeroMetaphor
  prompt: BilingualText
  toggleLabel: BilingualText
  beforeState: {
    word: string
    phonetic: string
    badge: BilingualText
  }
  afterState: {
    word: string
    phonetic: string
    badge: BilingualText
  }
  options: readonly {
    id: string
    label: BilingualText
  }[]
  correctOptionId: string
  why: BilingualText
  whyTitle: BilingualText
}

export interface SorterStepSpec {
  kind: 'sorter'
  id: string
  prompt: BilingualText
  leftChamber: {
    label: BilingualText
    sub: BilingualText
    tone: 'blue' | 'emerald' | 'violet' | 'amber'
  }
  rightChamber: {
    label: BilingualText
    sub: BilingualText
    tone: 'blue' | 'emerald' | 'violet' | 'amber'
  }
  items: readonly {
    id: string
    label: string
    speakText?: string
    target: 'left' | 'right'
  }[]
  why: BilingualText
  whyTitle: BilingualText
}

export interface LetterTapStepSpec {
  kind: 'letter_tap'
  id: string
  mode: 'single' | 'multi' | 'split'
  prompt: BilingualText
  word: string
  speakText?: string
  /** For 'single'/'multi': indices into word characters (0..word.length-1). For 'split': gap indices (0..word.length-2). */
  correctIndices: readonly number[]
  /** Optional subtitle shown under the word */
  hint?: BilingualText
  why: BilingualText
  whyTitle: BilingualText
}

export interface XrayCountStepSpec {
  kind: 'xray_count'
  id: string
  prompt: BilingualText
  word: string
  speakText?: string
  breakdown?: readonly { letter: string; sound: string; accent?: 'blue' | 'emerald' | 'amber' | 'violet' }[]
  leftLabel: BilingualText
  rightLabel: BilingualText
  correctLeft: number
  correctRight: number
  bank?: readonly number[]
  why: BilingualText
  whyTitle: BilingualText
}

export interface SummaryStepSpec {
  kind: 'summary'
  id: string
  metaphor: HeroMetaphor
  title: BilingualText
  points: readonly BilingualText[]
  exampleWord?: string
}

export type InteractiveStepSpec =
  | IntroStepSpec
  | ToggleLabStepSpec
  | SorterStepSpec
  | LetterTapStepSpec
  | XrayCountStepSpec
  | SummaryStepSpec

export interface InteractiveLessonSpec {
  id: string
  steps: readonly InteractiveStepSpec[]
}

const TONE_CLASSES: Record<'blue' | 'emerald' | 'violet' | 'amber', { active: string; idle: string; badge: string; chip: string }> = {
  blue: {
    active: 'border-[#3557ff] bg-[rgb(var(--p-primary-rgb)/0.12)]',
    idle: 'border-pline bg-pcard',
    badge: 'text-[#3557ff]',
    chip: 'border-[#3557ff] bg-[#3557ff] text-white',
  },
  emerald: {
    active: 'border-emerald-500 bg-emerald-500/12',
    idle: 'border-pline bg-pcard',
    badge: 'text-emerald-600 dark:text-emerald-400',
    chip: 'border-emerald-500 bg-emerald-500 text-white',
  },
  violet: {
    active: 'border-violet-500 bg-violet-500/12',
    idle: 'border-pline bg-pcard',
    badge: 'text-violet-600 dark:text-violet-400',
    chip: 'border-violet-500 bg-violet-500 text-white',
  },
  amber: {
    active: 'border-amber-500 bg-amber-500/12',
    idle: 'border-pline bg-pcard',
    badge: 'text-amber-600 dark:text-amber-400',
    chip: 'border-amber-500 bg-amber-500 text-white',
  },
}

/**
 * Brilliant-style Parametric SVG Hero Metaphors.
 * Every topic gets a distinctive, animated, Light+Dark-safe geometric visual.
 */
function HeroMetaphorArt({ metaphor, active = false }: { metaphor: HeroMetaphor; active?: boolean }) {
  switch (metaphor) {
    case 'shield':
      return (
        <svg viewBox="0 0 220 110" className="h-[104px] w-[210px] text-pfg" aria-hidden="true">
          <rect x="20" y="24" width="66" height="62" rx="16" fill="var(--p-surface)" stroke="var(--p-line)" strokeWidth="2.5" />
          <text x="53" y="63" textAnchor="middle" fill="currentColor" fontSize="26" fontWeight="900">С</text>
          <g className={cn('transition-transform duration-300', active ? 'translate-y-0 scale-105' : 'translate-y-0')}>
            <path
              d="M110 14 L132 24 V58 C132 76 110 92 110 92 C110 92 88 76 88 58 V24 Z"
              fill={active ? '#3557ff' : '#f59e0b'}
              stroke={active ? '#1d4ed8' : '#b45309'}
              strokeWidth="2.5"
            />
            <text x="110" y="61" textAnchor="middle" fill="#ffffff" fontSize="24" fontWeight="900">
              {active ? 'Ь' : 'Ъ'}
            </text>
          </g>
          <rect x="134" y="24" width="66" height="62" rx="16" fill="var(--p-surface)" stroke="var(--p-line)" strokeWidth="2.5" />
          <text x="167" y="63" textAnchor="middle" fill="currentColor" fontSize="26" fontWeight="900">Е</text>
        </svg>
      )

    case 'prism':
      return (
        <svg viewBox="0 0 220 110" className="h-[104px] w-[210px] text-pfg" aria-hidden="true">
          <line x1="16" y1="55" x2="76" y2="55" stroke="#3557ff" strokeWidth="5" strokeLinecap="round" />
          <polygon
            points="108,16 74,90 142,90"
            fill="var(--p-surface)"
            stroke="#7c3aed"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <text x="108" y="72" textAnchor="middle" fill="currentColor" fontSize="24" fontWeight="900">Я</text>
          <line x1="130" y1="45" x2="196" y2="28" stroke="#10b981" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="130" y1="66" x2="196" y2="82" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="198" cy="28" r="10" fill="#10b981" />
          <text x="198" y="32" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="900">й’</text>
          <circle cx="198" cy="82" r="10" fill="#f59e0b" />
          <text x="198" y="86" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="900">а</text>
        </svg>
      )

    case 'slicer':
      return (
        <svg viewBox="0 0 220 110" className="h-[104px] w-[210px] text-pfg" aria-hidden="true">
          <rect x="14" y="30" width="54" height="50" rx="14" fill="var(--p-surface)" stroke="#3557ff" strokeWidth="2.5" />
          <text x="41" y="62" textAnchor="middle" fill="currentColor" fontSize="19" fontWeight="900">МО</text>
          <line x1="77" y1="18" x2="77" y2="92" stroke="#29cc57" strokeWidth="3" strokeDasharray="5 5" strokeLinecap="round" />
          <rect x="85" y="30" width="52" height="50" rx="14" fill="var(--p-surface)" stroke="#29cc57" strokeWidth="2.5" />
          <text x="111" y="62" textAnchor="middle" fill="currentColor" fontSize="19" fontWeight="900">ЛО</text>
          <line x1="145" y1="18" x2="145" y2="92" stroke="#29cc57" strokeWidth="3" strokeDasharray="5 5" strokeLinecap="round" />
          <rect x="153" y="30" width="54" height="50" rx="14" fill="var(--p-surface)" stroke="#7c3aed" strokeWidth="2.5" />
          <text x="180" y="62" textAnchor="middle" fill="currentColor" fontSize="19" fontWeight="900">КО</text>
        </svg>
      )

    case 'pulse':
      return (
        <svg viewBox="0 0 220 110" className="h-[104px] w-[210px] text-pfg" aria-hidden="true">
          {[28, 56, 84, 112, 140, 168, 192].map((x, idx) => {
            const h = idx === 4 ? 64 : idx === 3 || idx === 5 ? 36 : 20
            const y = 86 - h
            const isPeak = idx === 4
            return (
              <rect
                key={x}
                x={x - 8}
                y={y}
                width="16"
                height={h}
                rx="8"
                fill={isPeak ? '#3557ff' : 'var(--p-line)'}
              />
            )
          })}
          <circle cx="140" cy="14" r="6" fill="#f59e0b" />
        </svg>
      )

    case 'xray':
      return (
        <svg viewBox="0 0 220 110" className="h-[104px] w-[210px] text-pfg" aria-hidden="true">
          <rect x="20" y="20" width="180" height="70" rx="20" fill="var(--p-surface)" stroke="var(--p-line)" strokeWidth="2.5" />
          <line x1="110" y1="20" x2="110" y2="90" stroke="#3557ff" strokeWidth="2.5" strokeDasharray="4 4" />
          <text x="65" y="54" textAnchor="middle" fill="currentColor" fontSize="22" fontWeight="900">ЁЖ</text>
          <text x="65" y="75" textAnchor="middle" fill="#64748b" fontSize="11" fontWeight="800">2 HARF</text>
          <text x="155" y="54" textAnchor="middle" fill="#29cc57" fontSize="18" fontWeight="900">[й’ош]</text>
          <text x="155" y="75" textAnchor="middle" fill="#10b981" fontSize="11" fontWeight="800">3 TOVUSH</text>
        </svg>
      )

    case 'studio':
      return (
        <svg viewBox="0 0 220 110" className="h-[104px] w-[210px] text-pfg" aria-hidden="true">
          <circle cx="110" cy="55" r="40" fill="var(--p-surface)" stroke="#3557ff" strokeWidth="2.5" strokeDasharray="6 4" />
          <rect x="97" y="28" width="26" height="40" rx="13" fill="#3557ff" />
          <path d="M84 56 C84 74 136 74 136 56" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="110" y1="74" x2="110" y2="88" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="94" y1="88" x2="126" y2="88" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M52 40 C42 50 42 60 52 70" fill="none" stroke="#29cc57" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M168 40 C178 50 178 60 168 70" fill="none" stroke="#29cc57" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      )
  }
}

interface BrilliantInteractiveEngineProps {
  spec: InteractiveLessonSpec
  onClose: () => void
  onStartPractice: () => void
}

/**
 * Senior-grade reusable Brilliant 1:1 Interactive Lesson Engine.
 * Drives data-defined visual steps with direct-manipulation SVGs,
 * zero-jump sorting trays, syllable slicers, stress pulses, and phonetic X-rays.
 */
export function BrilliantInteractiveEngine({
  spec,
  onClose,
  onStartPractice,
}: BrilliantInteractiveEngineProps) {
  const lang = useAppStore((s) => s.settings.language)
  const isRu = lang === 'ru'
  const pick = (text: BilingualText) => (isRu ? text.ru : text.uz)

  const [stepIdx, setStepIdx] = useState(0)
  const [checked, setChecked] = useState<'correct' | 'wrong' | null>(null)
  const [showExit, setShowExit] = useState(false)
  const [showWhy, setShowWhy] = useState(false)

  // Step-local interactive states (reset cleanly on step change)
  const [toggled, setToggled] = useState(false)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [activeChamber, setActiveChamber] = useState<'left' | 'right'>('left')
  const [placements, setPlacements] = useState<Record<string, 'left' | 'right'>>({})
  const [tappedIndices, setTappedIndices] = useState<number[]>([])
  const [leftCount, setLeftCount] = useState<number | null>(null)
  const [rightCount, setRightCount] = useState<number | null>(null)
  const [activeSlot, setActiveSlot] = useState<'left' | 'right'>('left')

  const step = spec.steps[stepIdx] ?? spec.steps[0]
  const isInfoStep = step.kind === 'intro' || step.kind === 'summary'
  const isFinalStep = stepIdx === spec.steps.length - 1

  useEffect(() => () => stopSpeaking(), [])

  const resetStepState = () => {
    setChecked(null)
    setShowWhy(false)
    setToggled(false)
    setSelectedOption(null)
    setActiveChamber('left')
    setPlacements({})
    setTappedIndices([])
    setLeftCount(null)
    setRightCount(null)
    setActiveSlot('left')
  }

  const canCheck = (() => {
    if (isInfoStep) return false
    switch (step.kind) {
      case 'toggle_lab':
        return selectedOption !== null
      case 'sorter':
        return step.items.every((item) => placements[item.id] !== undefined)
      case 'letter_tap':
        return tappedIndices.length > 0
      case 'xray_count':
        return leftCount !== null && rightCount !== null
    }
  })()

  const handleCheck = () => {
    if (isInfoStep) return
    let ok = false
    switch (step.kind) {
      case 'toggle_lab':
        ok = selectedOption === step.correctOptionId
        break
      case 'sorter':
        ok = step.items.every((item) => placements[item.id] === item.target)
        break
      case 'letter_tap': {
        const expected = [...step.correctIndices].sort((a, b) => a - b)
        const actual = [...tappedIndices].sort((a, b) => a - b)
        ok = expected.length === actual.length && expected.every((v, i) => v === actual[i])
        break
      }
      case 'xray_count':
        ok = leftCount === step.correctLeft && rightCount === step.correctRight
        break
    }
    setChecked(ok ? 'correct' : 'wrong')
    playSound(ok ? 'correct' : 'incorrect')
    haptics.notify(ok ? 'success' : 'error')
  }

  const handleRetry = () => {
    setChecked(null)
    if (step.kind === 'toggle_lab') setSelectedOption(null)
    if (step.kind === 'sorter') setPlacements({})
    if (step.kind === 'letter_tap') setTappedIndices([])
    if (step.kind === 'xray_count') {
      setLeftCount(null)
      setRightCount(null)
      setActiveSlot('left')
    }
  }

  const handleAdvance = () => {
    stopSpeaking()
    if (isFinalStep) {
      onStartPractice()
      return
    }
    setStepIdx((i) => Math.min(spec.steps.length - 1, i + 1))
    resetStepState()
  }

  const whyInfo: Phase1WhyInfo = (() => {
    if (step.kind === 'intro' || step.kind === 'summary') {
      return { prompt: '', answer: '', explanation: '' }
    }
    return {
      prompt: pick(step.prompt),
      answer: pick(step.whyTitle),
      explanation: pick(step.why),
    }
  })()

  const handleTapIndex = (idx: number, mode: 'single' | 'multi' | 'split') => {
    if (checked === 'correct') return
    if (checked === 'wrong') setChecked(null)
    playSound('assessment-click-option-1')
    haptics.impact('light')
    if (mode === 'single') {
      setTappedIndices([idx])
    } else {
      setTappedIndices((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]))
    }
  }

  const handlePlaceItem = (itemId: string, speakText?: string) => {
    if (checked === 'correct') return
    if (checked === 'wrong') setChecked(null)
    if (speakText) speak(speakText, 'ru')
    playSound('assessment-click-option-1')
    haptics.impact('light')
    setPlacements((prev) => ({ ...prev, [itemId]: activeChamber }))
  }

  const handleRemoveItem = (itemId: string) => {
    if (checked === 'correct') return
    if (checked === 'wrong') setChecked(null)
    playSound('assessment-click-option-1')
    haptics.impact('light')
    setPlacements((prev) => {
      const next = { ...prev }
      delete next[itemId]
      return next
    })
  }

  const handleNumberPick = (n: number) => {
    if (checked === 'correct') return
    if (checked === 'wrong') setChecked(null)
    playSound('assessment-click-option-1')
    haptics.impact('light')
    if (activeSlot === 'left') {
      setLeftCount(n)
      if (rightCount === null) setActiveSlot('right')
    } else {
      setRightCount(n)
    }
  }

  return (
    <BrilliantPhase1Shell
      stepIndex={stepIdx}
      totalSteps={spec.steps.length}
      isInfoStep={isInfoStep}
      isFinalStep={isFinalStep}
      canCheck={canCheck}
      checked={checked}
      showExit={showExit}
      setShowExit={setShowExit}
      showWhy={showWhy}
      setShowWhy={setShowWhy}
      whyInfo={whyInfo}
      onCheck={handleCheck}
      onRetry={handleRetry}
      onAdvance={handleAdvance}
      onClose={onClose}
    >
      {step.kind === 'intro' && (
        <div className="flex w-full flex-col items-center gap-5 text-center">
          <HeroMetaphorArt metaphor={step.metaphor} />
          <div className="space-y-2">
            <h1 className="font-display text-[22px] font-extrabold leading-snug text-pfg">
              {pick(step.title)}
            </h1>
            <p className="mx-auto max-w-[320px] text-[15px] leading-relaxed text-pmuted">
              {pick(step.subtitle)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              speak(step.sampleWord, 'ru')
              haptics.impact('light')
            }}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 border-pline bg-psurface px-5 py-3 text-pfg shadow-[0_3px_0_var(--p-line)] transition-transform active:translate-y-[2px] active:shadow-none"
          >
            <Volume2 size={18} className="text-pprimary" />
            <span className="font-display text-[19px] font-black tracking-wide">{step.sampleWord}</span>
            <span className="text-[12.5px] font-bold text-pmuted">— {pick(step.sampleHint)}</span>
          </button>
        </div>
      )}

      {step.kind === 'toggle_lab' && (
        <div className="flex w-full flex-col items-center gap-5">
          <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
            {pick(step.prompt)}
          </h2>

          <div className="flex w-full flex-col items-center gap-3 rounded-3xl border-2 border-pline bg-psurface p-4">
            <HeroMetaphorArt metaphor={step.metaphor} active={toggled} />
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const word = toggled ? step.afterState.word : step.beforeState.word
                  speak(word, 'ru')
                  haptics.impact('light')
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-pcard px-4 py-1.5 font-display text-[20px] font-black text-pfg shadow-xs active:scale-95"
              >
                <span>{toggled ? step.afterState.word : step.beforeState.word}</span>
                <Volume2 size={16} className="text-pprimary" />
              </button>
              <span className="rounded-xl bg-[rgb(var(--p-primary-rgb)/0.12)] px-3 py-1 font-mono text-[15px] font-extrabold text-pprimary">
                {toggled ? step.afterState.phonetic : step.beforeState.phonetic}
              </span>
            </div>
            <p className="text-center text-[13px] font-bold text-pmuted">
              {pick(toggled ? step.afterState.badge : step.beforeState.badge)}
            </p>
            <button
              type="button"
              onClick={() => {
                setToggled((v) => !v)
                playSound('assessment-click-option-1')
                haptics.impact('light')
              }}
              className="mt-1 inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-pprimary bg-pcard px-4 py-1.5 text-[13px] font-extrabold text-pprimary transition-transform active:scale-95"
            >
              <Sparkles size={14} />
              <span>{pick(step.toggleLabel)}</span>
            </button>
          </div>

          <div className="grid w-full grid-cols-1 gap-2.5">
            {step.options.map((opt) => {
              const selected = selectedOption === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  disabled={checked === 'correct'}
                  onClick={() => {
                    if (checked === 'wrong') setChecked(null)
                    setSelectedOption(opt.id)
                    playSound('assessment-click-option-1')
                    haptics.impact('light')
                  }}
                  className={cn(
                    'flex w-full cursor-pointer items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left text-[15px] font-bold transition-all active:translate-y-[2px]',
                    selected
                      ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.12)] text-pfg shadow-[0_3px_0_var(--p-primary)]'
                      : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] hover:bg-psurface',
                  )}
                >
                  <span>{pick(opt.label)}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {step.kind === 'sorter' && (() => {
        const leftTone = TONE_CLASSES[step.leftChamber.tone]
        const rightTone = TONE_CLASSES[step.rightChamber.tone]
        const leftItems = step.items.filter((i) => placements[i.id] === 'left')
        const rightItems = step.items.filter((i) => placements[i.id] === 'right')
        const remaining = step.items.filter((i) => placements[i.id] === undefined)

        return (
          <div className="flex w-full flex-col items-center gap-4">
            <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
              {pick(step.prompt)}
            </h2>

            <div className="grid w-full grid-cols-2 gap-3">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setActiveChamber('left')}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setActiveChamber('left') }}
                className={cn(
                  'flex min-h-[128px] cursor-pointer flex-col rounded-3xl border-2 p-3 transition-colors',
                  activeChamber === 'left' ? leftTone.active : leftTone.idle,
                )}
              >
                <span className={cn('text-center text-[13px] font-extrabold', leftTone.badge)}>
                  {pick(step.leftChamber.label)}
                </span>
                <span className="mb-2 text-center text-[11px] font-semibold text-pmuted">
                  {pick(step.leftChamber.sub)}
                </span>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {leftItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemoveItem(item.id)
                      }}
                      className={cn('cursor-pointer rounded-xl border px-2.5 py-1 text-[13.5px] font-extrabold', leftTone.chip)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => setActiveChamber('right')}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setActiveChamber('right') }}
                className={cn(
                  'flex min-h-[128px] cursor-pointer flex-col rounded-3xl border-2 p-3 transition-colors',
                  activeChamber === 'right' ? rightTone.active : rightTone.idle,
                )}
              >
                <span className={cn('text-center text-[13px] font-extrabold', rightTone.badge)}>
                  {pick(step.rightChamber.label)}
                </span>
                <span className="mb-2 text-center text-[11px] font-semibold text-pmuted">
                  {pick(step.rightChamber.sub)}
                </span>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {rightItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemoveItem(item.id)
                      }}
                      className={cn('cursor-pointer rounded-xl border px-2.5 py-1 text-[13.5px] font-extrabold', rightTone.chip)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <BrilliantZeroJumpTray
              empty={remaining.length === 0}
              doneLabel={isRu ? 'Все распределены' : 'Barchasi joylandi'}
            >
              <div className="flex flex-wrap justify-center gap-2">
                {remaining.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePlaceItem(item.id, item.speakText ?? item.label)}
                    className="cursor-pointer rounded-2xl border-2 border-pline bg-pcard px-3.5 py-2 font-display text-[15px] font-extrabold text-pfg shadow-[0_3px_0_var(--p-line)] transition-transform active:translate-y-[2px] active:shadow-none"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </BrilliantZeroJumpTray>
          </div>
        )
      })()}

      {step.kind === 'letter_tap' && (() => {
        const chars = Array.from(step.word)
        return (
          <div className="flex w-full flex-col items-center gap-5">
            <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
              {pick(step.prompt)}
            </h2>

            <button
              type="button"
              onClick={() => {
                speak(step.speakText ?? step.word, 'ru')
                haptics.impact('light')
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-psurface px-4 py-1.5 text-[14px] font-bold text-pfg active:scale-95"
            >
              <Volume2 size={16} className="text-pprimary" />
              <span>{isRu ? 'Прослушать' : 'Tinglash'}</span>
            </button>

            {step.mode === 'split' ? (
              <div className="flex w-full flex-wrap items-center justify-center gap-y-2 rounded-3xl border-2 border-pline bg-psurface px-3 py-5">
                {chars.map((ch, idx) => {
                  const splitAfter = tappedIndices.includes(idx)
                  return (
                    <div key={`${ch}-${idx}`} className="flex items-center">
                      <span className="grid size-10 place-items-center rounded-xl bg-pcard font-display text-[20px] font-black text-pfg shadow-xs">
                        {ch}
                      </span>
                      {idx < chars.length - 1 && (
                        <button
                          type="button"
                          aria-label={`split-${idx}`}
                          aria-pressed={splitAfter}
                          onClick={() => handleTapIndex(idx, 'split')}
                          className={cn(
                            'mx-0.5 flex h-12 w-6 cursor-pointer items-center justify-center rounded-lg transition-all',
                            splitAfter
                              ? 'bg-[#29cc57]/15 text-[#29cc57]'
                              : 'text-pmuted hover:bg-pcard',
                          )}
                        >
                          <span
                            className={cn(
                              'block h-8 w-1 rounded-full transition-all',
                              splitAfter ? 'bg-[#29cc57]' : 'bg-pline',
                            )}
                          />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            ) : (
              <div
                className="grid w-full max-w-[332px] gap-1.5"
                style={{ gridTemplateColumns: `repeat(${Math.min(chars.length, 7)}, minmax(0, 1fr))` }}
              >
                {chars.map((ch, idx) => {
                  const selected = tappedIndices.includes(idx)
                  return (
                    <button
                      key={`${ch}-${idx}`}
                      type="button"
                      aria-label={`${ch}-${idx}`}
                      aria-pressed={selected}
                      onClick={() => handleTapIndex(idx, step.mode)}
                      className={cn(
                        'relative flex h-14 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 font-display text-[20px] font-black transition-all active:translate-y-[2px]',
                        selected
                          ? 'border-pprimary bg-pprimary text-white shadow-[0_3px_0_#243fd6]'
                          : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] hover:bg-psurface',
                      )}
                    >
                      {selected && step.mode === 'single' && (
                        <span className="absolute -top-2.5 text-[14px] font-black text-amber-500">́</span>
                      )}
                      <span>{ch}</span>
                    </button>
                  )
                })}
              </div>
            )}

            {step.hint && (
              <p className="text-center text-[13px] font-semibold text-pmuted">
                {pick(step.hint)}
              </p>
            )}
          </div>
        )
      })()}

      {step.kind === 'xray_count' && (() => {
        const bank = step.bank ?? [1, 2, 3, 4, 5]
        const diff = (rightCount ?? 0) - (leftCount ?? 0)
        const tilt = leftCount !== null && rightCount !== null ? (diff > 0 ? 10 : diff < 0 ? -10 : 0) : 0
        return (
          <div className="flex w-full flex-col items-center gap-4">
            <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
              {pick(step.prompt)}
            </h2>

            <button
              type="button"
              onClick={() => {
                speak(step.speakText ?? step.word, 'ru')
                haptics.impact('light')
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-psurface px-5 py-2 font-display text-[22px] font-black tracking-wide text-pfg active:scale-95"
            >
              <span>{step.word}</span>
              <Volume2 size={18} className="text-pprimary" />
            </button>

            {step.breakdown && (
              <div className="flex flex-wrap justify-center gap-2">
                {step.breakdown.map((b, i) => (
                  <div
                    key={`${b.letter}-${i}`}
                    className="flex flex-col items-center rounded-2xl bg-psurface px-3 py-2 shadow-xs"
                  >
                    <span className="font-display text-[16px] font-black text-pfg">{b.letter}</span>
                    <span className="text-[12px] font-extrabold text-pprimary">{b.sound}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="relative flex w-full max-w-[290px] flex-col items-center py-2">
              <div
                className="flex w-full items-center justify-between transition-transform duration-300"
                style={{ transform: `rotate(${tilt}deg)` }}
              >
                <button
                  type="button"
                  onClick={() => setActiveSlot('left')}
                  className={cn(
                    'flex w-[124px] cursor-pointer flex-col items-center rounded-2xl border-2 px-3 py-2.5 transition-colors',
                    activeSlot === 'left'
                      ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.12)]'
                      : 'border-pline bg-pcard',
                  )}
                >
                  <span className="text-[11px] font-extrabold uppercase tracking-wide text-pmuted">
                    {pick(step.leftLabel)}
                  </span>
                  <span className="mt-0.5 font-display text-[24px] font-black text-pfg">
                    {leftCount ?? '?'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSlot('right')}
                  className={cn(
                    'flex w-[124px] cursor-pointer flex-col items-center rounded-2xl border-2 px-3 py-2.5 transition-colors',
                    activeSlot === 'right'
                      ? 'border-emerald-500 bg-emerald-500/12'
                      : 'border-pline bg-pcard',
                  )}
                >
                  <span className="text-[11px] font-extrabold uppercase tracking-wide text-pmuted">
                    {pick(step.rightLabel)}
                  </span>
                  <span className="mt-0.5 font-display text-[24px] font-black text-pfg">
                    {rightCount ?? '?'}
                  </span>
                </button>
              </div>
              <div className="mt-2 h-1.5 w-36 rounded-full bg-pline" />
            </div>

            <div className="grid w-full max-w-[300px] grid-cols-5 gap-2">
              {bank.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleNumberPick(n)}
                  className="h-12 cursor-pointer rounded-2xl border-2 border-pline bg-pcard font-display text-[18px] font-black text-pfg shadow-[0_3px_0_var(--p-line)] transition-transform active:translate-y-[2px] active:shadow-none"
                >
                  {n}
                </button>
              ))}
            </div>

            {(leftCount !== null || rightCount !== null) && checked !== 'correct' && (
              <button
                type="button"
                onClick={() => {
                  setLeftCount(null)
                  setRightCount(null)
                  setActiveSlot('left')
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-bold text-pmuted hover:text-pfg"
              >
                <RotateCcw size={13} />
                <span>{isRu ? 'Сбросить' : 'Tozalash'}</span>
              </button>
            )}
          </div>
        )
      })()}

      {step.kind === 'summary' && (
        <div className="flex w-full flex-col items-center gap-5 text-center">
          <HeroMetaphorArt metaphor={step.metaphor} active />
          <h2 className="font-display text-[21px] font-extrabold leading-snug text-pfg">
            {pick(step.title)}
          </h2>
          <div className="flex w-full flex-col gap-2.5 text-left">
            {step.points.map((pt, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 rounded-2xl bg-psurface px-4 py-3 shadow-xs"
              >
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#29cc57] text-[12px] font-black text-white">
                  {idx + 1}
                </span>
                <p className="text-[14.5px] font-semibold leading-snug text-pfg">
                  {pick(pt)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </BrilliantPhase1Shell>
  )
}
