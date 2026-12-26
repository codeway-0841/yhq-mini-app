import { useEffect, useState } from 'react'
import { ArrowLeftRight, RotateCcw, Volume2 } from 'lucide-react'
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
import { TruthToggleWidget, type TruthToggleStepSpec } from './BrilliantLogicWidgets'
import {
  PhysicsMotionWidget,
  evaluatePhysicsMotion,
  getInitialPhysicsValues,
  type PhysicsMotionStepSpec,
  type PhysicsMotionValues,
} from './PhysicsMotionWidget'

export type { TruthToggleStepSpec, PhysicsMotionStepSpec }
import {
  AngleDialWidget,
  BalanceScaleWidget,
  BarChartWidget,
  BinaryBitsWidget,
  ChoiceCardsWidget,
  CodeBlocksWidget,
  CoordinatePlaneWidget,
  EquationBuilderWidget,
  evaluateLogicCircuit,
  FractionBarWidget,
  GraphNodesWidget,
  GridToggleWidget,
  KeypadInputWidget,
  LogicCircuitWidget,
  MatrixInputWidget,
  NumberLineWidget,
  OrderSlotsWidget,
  ProbabilitySimWidget,
  ShapeAreaWidget,
  TokenWeightsWidget,
  VectorPlaneWidget,
  VennDiagramWidget,
  type AngleDialStepSpec,
  type BalanceScaleStepSpec,
  type BarChartStepSpec,
  type BinaryBitsStepSpec,
  type ChoiceCardsStepSpec,
  type CodeBlocksStepSpec,
  type CoordinatePlaneStepSpec,
  type EquationBuilderStepSpec,
  type FractionBarStepSpec,
  type GraphNodesStepSpec,
  type GridToggleStepSpec,
  type KeypadInputStepSpec,
  type LogicCircuitStepSpec,
  type MatrixInputStepSpec,
  type NumberLineStepSpec,
  type OrderSlotsStepSpec,
  type ProbabilitySimStepSpec,
  type ShapeAreaStepSpec,
  type TokenWeightsStepSpec,
  type VectorPlaneStepSpec,
  type VennDiagramStepSpec,
  type VennRegionId,
} from './BrilliantWidgetEngines'
import {
  CatalogStepRenderer,
  canCheckCatalogStep,
  evaluateCatalogStep,
  getInitialCatalogValue,
  isCatalogStep,
  type CatalogWidgetStepSpec,
} from './BrilliantCatalogBridge'

export type {
  AngleDialStepSpec,
  BalanceScaleStepSpec,
  BarChartStepSpec,
  BinaryBitsStepSpec,
  ChoiceCardsStepSpec,
  CodeBlocksStepSpec,
  CoordinatePlaneStepSpec,
  EquationBuilderStepSpec,
  FractionBarStepSpec,
  GraphNodesStepSpec,
  GridToggleStepSpec,
  KeypadInputStepSpec,
  LogicCircuitStepSpec,
  MatrixInputStepSpec,
  NumberLineStepSpec,
  OrderSlotsStepSpec,
  ProbabilitySimStepSpec,
  ShapeAreaStepSpec,
  TokenWeightsStepSpec,
  VectorPlaneStepSpec,
  VennDiagramStepSpec,
}

export interface BilingualText {
  uz: string
  ru: string
}

export type LessonAct = 'discovery' | 'rule' | 'practice'
export type HeroMetaphor = 'shield' | 'prism' | 'slicer' | 'pulse' | 'xray' | 'studio'

export interface IntroStepSpec {
  kind: 'intro'
  id: string
  act?: LessonAct
  metaphor: HeroMetaphor
  title: BilingualText
  subtitle: BilingualText
  sampleWord: string
  sampleHint: BilingualText
}

export interface ToggleLabStepSpec {
  kind: 'toggle_lab'
  id: string
  act?: LessonAct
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

export interface RuleCardStepSpec {
  kind: 'rule_card'
  id: string
  act?: LessonAct
  metaphor: HeroMetaphor
  title: BilingualText
  subtitle: BilingualText
  rules: readonly {
    formula: string
    meaning: BilingualText
    example: string
    tone: 'blue' | 'emerald' | 'violet' | 'amber'
  }[]
}

export interface BlankFillStepSpec {
  kind: 'blank_fill'
  id: string
  act?: LessonAct
  prompt: BilingualText
  beforeBlank: string
  afterBlank: string
  /** Meaning or context cue — never spoils the grammatical answer */
  meaningCue?: BilingualText
  speakWord: string
  choices: readonly {
    id: string
    label: string
    /** Visual text rendered inside the word blank when selected */
    insertText?: string
  }[]
  correctChoiceId: string
  whyTitle: BilingualText
  why: BilingualText
}

export interface SorterStepSpec {
  kind: 'sorter'
  id: string
  act?: LessonAct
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
  act?: LessonAct
  mode: 'single' | 'multi' | 'split'
  prompt: BilingualText
  word: string
  speakText?: string
  correctIndices: readonly number[]
  hint?: BilingualText
  why: BilingualText
  whyTitle: BilingualText
}

export interface XrayCountStepSpec {
  kind: 'xray_count'
  id: string
  act?: LessonAct
  prompt: BilingualText
  word: string
  speakText?: string
  breakdown?: readonly { letter: string; sound: string }[]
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
  act?: LessonAct
  metaphor: HeroMetaphor
  title: BilingualText
  points: readonly BilingualText[]
}

export interface SentencePickStepSpec {
  kind: 'sentence_pick'
  id: string
  act?: LessonAct
  mode: 'single' | 'multi'
  prompt: BilingualText
  tokens: readonly string[]
  speakText?: string
  correctIndices: readonly number[]
  hint?: BilingualText
  whyTitle: BilingualText
  why: BilingualText
}

export interface MorphemeBuildStepSpec {
  kind: 'morpheme_build'
  id: string
  act?: LessonAct
  prompt: BilingualText
  meaningCue?: BilingualText
  speakWord?: string
  slots: readonly {
    label: BilingualText
    tone: 'blue' | 'emerald' | 'violet' | 'amber'
  }[]
  bank: readonly {
    id: string
    label: string
  }[]
  /** Ordered bank item IDs matching `slots` */
  correctOrder: readonly string[]
  whyTitle: BilingualText
  why: BilingualText
}

export interface PairMatchStepSpec {
  kind: 'pair_match'
  id: string
  act?: LessonAct
  prompt: BilingualText
  pairs: readonly {
    id: string
    left: string
    right: string
    speakLeft?: string
  }[]
  /** Optional custom right-column display order (pair IDs). Defaults to reversed/shuffled. */
  rightOrder?: readonly string[]
  whyTitle: BilingualText
  why: BilingualText
}

export interface SliderLabStepSpec {
  kind: 'slider_lab'
  id: string
  act?: LessonAct
  prompt: BilingualText
  stops: readonly {
    label: string
    word: string
    phonetic: string
    meaning: BilingualText
  }[]
  initialIndex?: number
  correctIndex: number
  whyTitle: BilingualText
  why: BilingualText
}

export type InteractiveStepSpec =
  | IntroStepSpec
  | ToggleLabStepSpec
  | RuleCardStepSpec
  | BlankFillStepSpec
  | SorterStepSpec
  | LetterTapStepSpec
  | XrayCountStepSpec
  | SentencePickStepSpec
  | MorphemeBuildStepSpec
  | PairMatchStepSpec
  | SliderLabStepSpec
  | OrderSlotsStepSpec
  | GridToggleStepSpec
  | NumberLineStepSpec
  | ChoiceCardsStepSpec
  | KeypadInputStepSpec
  | GraphNodesStepSpec
  | CodeBlocksStepSpec
  | BalanceScaleStepSpec
  | CoordinatePlaneStepSpec
  | FractionBarStepSpec
  | VennDiagramStepSpec
  | LogicCircuitStepSpec
  | BarChartStepSpec
  | AngleDialStepSpec
  | EquationBuilderStepSpec
  | ProbabilitySimStepSpec
  | VectorPlaneStepSpec
  | MatrixInputStepSpec
  | BinaryBitsStepSpec
  | TokenWeightsStepSpec
  | ShapeAreaStepSpec
  | TruthToggleStepSpec
  | PhysicsMotionStepSpec
  | CatalogWidgetStepSpec
  | SummaryStepSpec

export interface InteractiveLessonSpec {
  id: string
  steps: readonly InteractiveStepSpec[]
}

const TONE_CLASSES: Record<'blue' | 'emerald' | 'violet' | 'amber', { active: string; idle: string; badge: string; chip: string; pill: string }> = {
  blue: {
    active: 'border-[#3557ff] bg-[rgb(var(--p-primary-rgb)/0.12)]',
    idle: 'border-pline bg-pcard',
    badge: 'text-[#3557ff]',
    chip: 'border-[#3557ff] bg-[#3557ff] text-white',
    pill: 'bg-[rgb(var(--p-primary-rgb)/0.14)] text-[#3557ff]',
  },
  emerald: {
    active: 'border-emerald-500 bg-emerald-500/12',
    idle: 'border-pline bg-pcard',
    badge: 'text-emerald-600 dark:text-emerald-400',
    chip: 'border-emerald-500 bg-emerald-500 text-white',
    pill: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  },
  violet: {
    active: 'border-violet-500 bg-violet-500/12',
    idle: 'border-pline bg-pcard',
    badge: 'text-violet-600 dark:text-violet-400',
    chip: 'border-violet-500 bg-violet-500 text-white',
    pill: 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
  },
  amber: {
    active: 'border-amber-500 bg-amber-500/12',
    idle: 'border-pline bg-pcard',
    badge: 'text-amber-600 dark:text-amber-400',
    chip: 'border-amber-500 bg-amber-500 text-white',
    pill: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  },
}

const ACT_LABELS: Record<LessonAct, { uz: string; ru: string; cls: string }> = {
  discovery: {
    uz: 'KASHFIYOT',
    ru: 'ОТКРЫТИЕ',
    cls: 'bg-[rgb(var(--p-primary-rgb)/0.14)] text-pprimary',
  },
  rule: {
    uz: 'QOIDA',
    ru: 'ПРАВИЛО',
    cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  },
  practice: {
    uz: 'AMALIYOT',
    ru: 'ПРАКТИКА',
    cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  },
}

/**
 * Brilliant-style Parametric SVG Hero Metaphors.
 * `active` triggers a physically meaningful transformation (e.g., barrier removed, prism collapsed).
 */
function HeroMetaphorArt({ metaphor, active = false }: { metaphor: HeroMetaphor; active?: boolean }) {
  switch (metaphor) {
    case 'shield':
      // active = false: С [Ъ barrier] ЕЛ (separated)
      // active = true:  С Е Л (barrier removed, tiles slide together!)
      return (
        <svg viewBox="0 0 220 104" className="h-[96px] w-[204px] text-pfg" aria-hidden="true">
          <g className="transition-transform duration-300" style={{ transform: active ? 'translateX(22px)' : 'translateX(0px)' }}>
            <rect x="16" y="22" width="62" height="60" rx="16" fill="var(--p-surface)" stroke="var(--p-line)" strokeWidth="2.5" />
            <text x="47" y="61" textAnchor="middle" fill="currentColor" fontSize="25" fontWeight="900">С</text>
          </g>
          <g
            className="transition-all duration-300"
            style={{ opacity: active ? 0 : 1, transform: active ? 'scale(0.5)' : 'scale(1)', transformOrigin: '110px 52px' }}
          >
            <path
              d="M110 12 L132 22 V56 C132 74 110 90 110 90 C110 90 88 74 88 56 V22 Z"
              fill="#f59e0b"
              stroke="#b45309"
              strokeWidth="2.5"
            />
            <text x="110" y="59" textAnchor="middle" fill="#ffffff" fontSize="23" fontWeight="900">Ъ</text>
          </g>
          <g className="transition-transform duration-300" style={{ transform: active ? 'translateX(-22px)' : 'translateX(0px)' }}>
            <rect x="142" y="22" width="62" height="60" rx="16" fill="var(--p-surface)" stroke={active ? '#3557ff' : 'var(--p-line)'} strokeWidth="2.5" />
            <text x="173" y="61" textAnchor="middle" fill="currentColor" fontSize="25" fontWeight="900">Е</text>
          </g>
        </svg>
      )

    case 'prism':
      // active = false: Я splits into 2 beams [й’] + [а]
      // active = true:  single beam [а] (after consonant)
      return (
        <svg viewBox="0 0 220 104" className="h-[96px] w-[204px] text-pfg" aria-hidden="true">
          <line x1="16" y1="52" x2="76" y2="52" stroke="#3557ff" strokeWidth="5" strokeLinecap="round" />
          <polygon
            points="108,14 74,88 142,88"
            fill="var(--p-surface)"
            stroke="#7c3aed"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <text x="108" y="70" textAnchor="middle" fill="currentColor" fontSize="24" fontWeight="900">Я</text>
          {active ? (
            <>
              <line x1="132" y1="52" x2="194" y2="52" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
              <circle cx="198" cy="52" r="11" fill="#f59e0b" />
              <text x="198" y="56" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="900">а</text>
            </>
          ) : (
            <>
              <line x1="130" y1="42" x2="194" y2="26" stroke="#10b981" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="130" y1="62" x2="194" y2="78" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="198" cy="26" r="10" fill="#10b981" />
              <text x="198" y="30" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="900">й’</text>
              <circle cx="198" cy="78" r="10" fill="#f59e0b" />
              <text x="198" y="82" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="900">а</text>
            </>
          )}
        </svg>
      )

    case 'slicer':
      return (
        <svg viewBox="0 0 220 104" className="h-[96px] w-[204px] text-pfg" aria-hidden="true">
          <rect x="14" y="27" width="54" height="50" rx="14" fill="var(--p-surface)" stroke="#3557ff" strokeWidth="2.5" />
          <text x="41" y="59" textAnchor="middle" fill="currentColor" fontSize="19" fontWeight="900">МО</text>
          <line x1="77" y1="15" x2="77" y2="89" stroke="#29cc57" strokeWidth="3" strokeDasharray="5 5" strokeLinecap="round" />
          <rect x="85" y="27" width="52" height="50" rx="14" fill="var(--p-surface)" stroke="#29cc57" strokeWidth="2.5" />
          <text x="111" y="59" textAnchor="middle" fill="currentColor" fontSize="19" fontWeight="900">ЛО</text>
          <line x1="145" y1="15" x2="145" y2="89" stroke="#29cc57" strokeWidth="3" strokeDasharray="5 5" strokeLinecap="round" />
          <rect x="153" y="27" width="54" height="50" rx="14" fill="var(--p-surface)" stroke="#7c3aed" strokeWidth="2.5" />
          <text x="180" y="59" textAnchor="middle" fill="currentColor" fontSize="19" fontWeight="900">КО</text>
        </svg>
      )

    case 'pulse':
      return (
        <svg viewBox="0 0 220 104" className="h-[96px] w-[204px] text-pfg" aria-hidden="true">
          {[28, 56, 84, 112, 140, 168, 192].map((x, idx) => {
            const peakIdx = active ? 2 : 4
            const h = idx === peakIdx ? 60 : Math.abs(idx - peakIdx) === 1 ? 34 : 18
            const y = 84 - h
            const isPeak = idx === peakIdx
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
          <circle cx={active ? 84 : 140} cy="14" r="6" fill="#f59e0b" />
        </svg>
      )

    case 'xray':
      return (
        <svg viewBox="0 0 220 104" className="h-[96px] w-[204px] text-pfg" aria-hidden="true">
          <rect x="18" y="18" width="184" height="68" rx="20" fill="var(--p-surface)" stroke="var(--p-line)" strokeWidth="2.5" />
          <line x1="110" y1="18" x2="110" y2="86" stroke="#3557ff" strokeWidth="2.5" strokeDasharray="4 4" />
          <text x="64" y="52" textAnchor="middle" fill="currentColor" fontSize="22" fontWeight="900">ЁЖ</text>
          <text x="64" y="72" textAnchor="middle" fill="#64748b" fontSize="11" fontWeight="800">2 HARF</text>
          <text x="156" y="52" textAnchor="middle" fill="#29cc57" fontSize="18" fontWeight="900">[й’ош]</text>
          <text x="156" y="72" textAnchor="middle" fill="#10b981" fontSize="11" fontWeight="800">3 TOVUSH</text>
        </svg>
      )

    case 'studio':
      return (
        <svg viewBox="0 0 220 104" className="h-[96px] w-[204px] text-pfg" aria-hidden="true">
          <circle cx="110" cy="52" r="38" fill="var(--p-surface)" stroke={active ? '#29cc57' : '#3557ff'} strokeWidth="2.5" strokeDasharray="6 4" />
          <rect x="97" y="25" width="26" height="38" rx="13" fill={active ? '#29cc57' : '#3557ff'} />
          <path d="M84 53 C84 71 136 71 136 53" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="110" y1="71" x2="110" y2="85" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="94" y1="85" x2="126" y2="85" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M52 38 C42 48 42 58 52 68" fill="none" stroke="#29cc57" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M168 38 C178 48 178 58 168 68" fill="none" stroke="#29cc57" strokeWidth="3.5" strokeLinecap="round" />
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
 * Brilliant 1:1 3-Act Interactive Lesson Engine (Kashfiyot → Qoida → Amaliyot).
 * Supports direct-manipulation toggle labs, rule synthesis cards, interactive word
 * blank fillers, zero-jump sorters, syllable slicers, stress pulses, and phonetic X-rays.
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

  // Step-local interactive states
  const [toggled, setToggled] = useState(false)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [selectedBlankChoice, setSelectedBlankChoice] = useState<string | null>(null)
  const [activeChamber, setActiveChamber] = useState<'left' | 'right'>('left')
  const [placements, setPlacements] = useState<Record<string, 'left' | 'right'>>({})
  const [tappedIndices, setTappedIndices] = useState<number[]>([])
  const [leftCount, setLeftCount] = useState<number | null>(null)
  const [rightCount, setRightCount] = useState<number | null>(null)
  const [activeSlot, setActiveSlot] = useState<'left' | 'right'>('left')
  const [morphemeOrder, setMorphemeOrder] = useState<string[]>([])
  const [activePairLeft, setActivePairLeft] = useState<string | null>(null)
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({})
  const [sliderValue, setSliderValue] = useState<number>(() => {
    const first = spec.steps[0]
    return first?.kind === 'slider_lab' ? (first.initialIndex ?? 0) : 0
  })
  const [orderSlots, setOrderSlots] = useState<(string | null)[]>([])
  const [gridCells, setGridCells] = useState<string[]>([])
  const [numberLineIdx, setNumberLineIdx] = useState<number>(() => {
    const first = spec.steps[0]
    return first?.kind === 'number_line' ? (first.initialIndex ?? 0) : 0
  })
  const [choiceIds, setChoiceIds] = useState<string[]>([])
  const [keypadValue, setKeypadValue] = useState<string>('')
  const [graphNodeIds, setGraphNodeIds] = useState<string[]>([])
  const [codeBlockIds, setCodeBlockIds] = useState<string[]>([])
  const [scaleLeftIds, setScaleLeftIds] = useState<string[]>([])
  const [scaleRightIds, setScaleRightIds] = useState<string[]>([])
  const [coordPoints, setCoordPoints] = useState<string[]>([])
  const [fractionShaded, setFractionShaded] = useState<number[]>([])
  const [vennRegions, setVennRegions] = useState<VennRegionId[]>([])
  const [logicInputs, setLogicInputs] = useState<Record<string, 0 | 1>>(() => {
    const first = spec.steps[0]
    if (first?.kind !== 'logic_circuit') return {}
    return Object.fromEntries(first.inputs.map((i) => [i.id, i.initial ?? 0])) as Record<string, 0 | 1>
  })
  const [barValues, setBarValues] = useState<Record<string, number>>(() => {
    const first = spec.steps[0]
    if (first?.kind !== 'bar_chart') return {}
    return Object.fromEntries(first.bars.map((b) => [b.id, b.initial ?? 0]))
  })
  const [angleValue, setAngleValue] = useState<number>(() => {
    const first = spec.steps[0]
    return first?.kind === 'angle_dial' ? (first.initialAngle ?? 45) : 45
  })
  const [equationTokens, setEquationTokens] = useState<string[]>([])
  const [probOptionId, setProbOptionId] = useState<string | null>(null)
  const [probTrials, setProbTrials] = useState<Record<string, number>>({})
  const [vectorVal, setVectorVal] = useState<{ dx: number; dy: number }>(() => {
    const first = spec.steps[0]
    return first?.kind === 'vector_plane' ? (first.initialVector ?? { dx: 1, dy: 0 }) : { dx: 1, dy: 0 }
  })
  const [matrixCells, setMatrixCells] = useState<Record<string, string>>({})
  const [binaryBits, setBinaryBits] = useState<(0 | 1)[]>([])
  const [tokenWeightId, setTokenWeightId] = useState<string | null>(null)
  const [shapeDims, setShapeDims] = useState<{ width: number; height: number }>(() => {
    const first = spec.steps[0]
    return first?.kind === 'shape_area'
      ? { width: first.initialWidth ?? 2, height: first.initialHeight ?? 2 }
      : { width: 2, height: 2 }
  })
  const [catalogVal, setCatalogVal] = useState<unknown>(() => {
    const first = spec.steps[0]
    return isCatalogStep(first) ? getInitialCatalogValue(first) : null
  })
  const [truthValues, setTruthValues] = useState<Record<string, boolean>>({})
  const [physicsValues, setPhysicsValues] = useState<PhysicsMotionValues>(() => {
    const first = spec.steps[0]
    return first?.kind === 'physics_motion' ? getInitialPhysicsValues(first) : {}
  })

  const step = spec.steps[stepIdx] ?? spec.steps[0]
  const isInfoStep = step.kind === 'intro' || step.kind === 'rule_card' || step.kind === 'summary'
  const isFinalStep = stepIdx === spec.steps.length - 1

  useEffect(() => () => stopSpeaking(), [])

  const resetStepState = (nextStep?: InteractiveStepSpec) => {
    setChecked(null)
    setShowWhy(false)
    setToggled(false)
    setSelectedOption(null)
    setSelectedBlankChoice(null)
    setActiveChamber('left')
    setPlacements({})
    setTappedIndices([])
    setLeftCount(null)
    setRightCount(null)
    setActiveSlot('left')
    setMorphemeOrder([])
    setActivePairLeft(null)
    setMatchedPairs({})
    setSliderValue(nextStep?.kind === 'slider_lab' ? (nextStep.initialIndex ?? 0) : 0)
    setOrderSlots([])
    setGridCells([])
    setNumberLineIdx(nextStep?.kind === 'number_line' ? (nextStep.initialIndex ?? 0) : 0)
    setChoiceIds([])
    setKeypadValue('')
    setGraphNodeIds([])
    setCodeBlockIds([])
    setScaleLeftIds([])
    setScaleRightIds([])
    setCoordPoints([])
    setFractionShaded([])
    setVennRegions([])
    setLogicInputs(
      nextStep?.kind === 'logic_circuit'
        ? (Object.fromEntries(nextStep.inputs.map((i) => [i.id, i.initial ?? 0])) as Record<string, 0 | 1>)
        : {},
    )
    setBarValues(
      nextStep?.kind === 'bar_chart'
        ? Object.fromEntries(nextStep.bars.map((b) => [b.id, b.initial ?? 0]))
        : {},
    )
    setAngleValue(nextStep?.kind === 'angle_dial' ? (nextStep.initialAngle ?? 45) : 45)
    setEquationTokens([])
    setProbOptionId(null)
    setProbTrials({})
    setVectorVal(nextStep?.kind === 'vector_plane' ? (nextStep.initialVector ?? { dx: 1, dy: 0 }) : { dx: 1, dy: 0 })
    setMatrixCells({})
    setBinaryBits([])
    setTokenWeightId(null)
    setShapeDims(
      nextStep?.kind === 'shape_area'
        ? { width: nextStep.initialWidth ?? 2, height: nextStep.initialHeight ?? 2 }
        : { width: 2, height: 2 },
    )
    setCatalogVal(isCatalogStep(nextStep) ? getInitialCatalogValue(nextStep) : null)
    setTruthValues({})
    setPhysicsValues(nextStep?.kind === 'physics_motion' ? getInitialPhysicsValues(nextStep) : {})
  }

  const canCheck = (() => {
    if (isInfoStep) return false
    if (isCatalogStep(step)) return canCheckCatalogStep(step, catalogVal)
    switch (step.kind) {
      case 'toggle_lab':
        return selectedOption !== null
      case 'blank_fill':
        return selectedBlankChoice !== null
      case 'sorter':
        return step.items.every((item) => placements[item.id] !== undefined)
      case 'letter_tap':
      case 'sentence_pick':
        return tappedIndices.length > 0
      case 'xray_count':
        return leftCount !== null && rightCount !== null
      case 'morpheme_build':
        return morphemeOrder.length === step.slots.length
      case 'pair_match':
        return Object.keys(matchedPairs).length === step.pairs.length
      case 'slider_lab':
        return true
      case 'order_slots': {
        const count = step.slotCount ?? step.correctOrder.length
        return (
          orderSlots.length >= count &&
          orderSlots.slice(0, count).every((id) => id !== null)
        )
      }
      case 'grid_toggle':
        return gridCells.length > 0
      case 'number_line':
        return true
      case 'choice_cards':
        return choiceIds.length > 0
      case 'keypad_input':
        return keypadValue.trim().length > 0
      case 'graph_nodes':
        return graphNodeIds.length > 0
      case 'code_blocks':
        return codeBlockIds.length === step.correctOrder.length
      case 'balance_scale':
        return (step.requireAtLeastOneChip ?? true)
          ? scaleLeftIds.length + scaleRightIds.length > 0
          : true
      case 'coordinate_plane':
        return coordPoints.length > 0
      case 'fraction_bar':
        return fractionShaded.length > 0 || step.correctNumerator === 0
      case 'venn_diagram':
        return vennRegions.length > 0
      case 'logic_circuit':
        return true
      case 'bar_chart':
        return true
      case 'angle_dial':
        return true
      case 'equation_builder':
        return equationTokens.length > 0
      case 'probability_sim': {
        const total = Object.values(probTrials).reduce((a, b) => a + b, 0)
        return probOptionId !== null && total >= (step.minTrials ?? 0)
      }
      case 'vector_plane':
        return true
      case 'matrix_input':
        return Object.keys(step.correctCells).every((k) => Boolean(matrixCells[k]))
      case 'binary_bits':
        return true
      case 'token_weights':
        return tokenWeightId !== null
      case 'shape_area':
        return true
      case 'truth_toggle':
        return step.cards.every((c) => truthValues[c.id] !== undefined)
      case 'physics_motion':
        return true
    }
  })()

  const handleCheck = () => {
    if (isInfoStep) return
    let ok = false
    if (isCatalogStep(step)) {
      ok = evaluateCatalogStep(step, catalogVal)
    } else switch (step.kind) {
      case 'toggle_lab':
        ok = selectedOption === step.correctOptionId
        break
      case 'blank_fill':
        ok = selectedBlankChoice === step.correctChoiceId
        break
      case 'sorter':
        ok = step.items.every((item) => placements[item.id] === item.target)
        break
      case 'letter_tap':
      case 'sentence_pick': {
        const expected = [...step.correctIndices].sort((a, b) => a - b)
        const actual = [...tappedIndices].sort((a, b) => a - b)
        ok = expected.length === actual.length && expected.every((v, i) => v === actual[i])
        break
      }
      case 'xray_count':
        ok = leftCount === step.correctLeft && rightCount === step.correctRight
        break
      case 'morpheme_build':
        ok =
          morphemeOrder.length === step.correctOrder.length &&
          step.correctOrder.every((id, i) => morphemeOrder[i] === id)
        break
      case 'pair_match':
        ok = step.pairs.every((p) => matchedPairs[p.id] === p.id)
        break
      case 'slider_lab':
        ok = sliderValue === step.correctIndex
        break
      case 'order_slots':
        ok = step.correctOrder.every((id, i) => orderSlots[i] === id)
        break
      case 'grid_toggle': {
        const expected = [...step.correctCells].sort()
        const actual = [...gridCells].sort()
        ok = expected.length === actual.length && expected.every((v, i) => v === actual[i])
        break
      }
      case 'number_line':
        ok = numberLineIdx === step.correctIndex
        break
      case 'choice_cards': {
        const expected = [...step.correctIds].sort()
        const actual = [...choiceIds].sort()
        ok = expected.length === actual.length && expected.every((v, i) => v === actual[i])
        break
      }
      case 'keypad_input': {
        const actual = keypadValue.trim().toLowerCase()
        const accepted = [step.correctAnswer, ...(step.acceptedAnswers ?? [])].map((a) =>
          a.trim().toLowerCase(),
        )
        ok = accepted.includes(actual)
        break
      }
      case 'graph_nodes': {
        const expected = [...step.correctNodeIds].sort()
        const actual = [...graphNodeIds].sort()
        ok = expected.length === actual.length && expected.every((v, i) => v === actual[i])
        break
      }
      case 'code_blocks':
        ok =
          codeBlockIds.length === step.correctOrder.length &&
          step.correctOrder.every((id, i) => codeBlockIds[i] === id)
        break
      case 'balance_scale': {
        const weightOf = (id: string) => step.chips.find((c) => c.id === id)?.weight ?? 0
        const sumIds = (ids: string[]) => ids.reduce((acc, id) => acc + weightOf(id), 0)
        const leftTotal = (step.fixedLeftWeight ?? 0) + sumIds(scaleLeftIds)
        const rightTotal = (step.fixedRightWeight ?? 0) + sumIds(scaleRightIds)
        if (step.goal.kind === 'balance') {
          ok = leftTotal === rightTotal
        } else {
          ok = leftTotal === step.goal.leftWeight && rightTotal === step.goal.rightWeight
        }
        break
      }
      case 'coordinate_plane': {
        const expected = [...step.correctPoints].sort()
        const actual = [...coordPoints].sort()
        ok = expected.length === actual.length && expected.every((v, i) => v === actual[i])
        break
      }
      case 'fraction_bar':
        ok = fractionShaded.length === step.correctNumerator
        break
      case 'venn_diagram': {
        const expected = [...step.correctRegions].sort()
        const actual = [...vennRegions].sort()
        ok = expected.length === actual.length && expected.every((v, i) => v === actual[i])
        break
      }
      case 'logic_circuit': {
        const out = evaluateLogicCircuit(step, logicInputs)
        const inputsMatch = step.requiredInputs
          ? Object.entries(step.requiredInputs).every(([k, v]) => (logicInputs[k] ?? 0) === v)
          : true
        ok = out === step.targetOutput && inputsMatch
        break
      }
      case 'bar_chart':
        ok = step.bars.every((b) => (barValues[b.id] ?? b.initial ?? 0) === step.correctValues[b.id])
        break
      case 'angle_dial': {
        const tol = step.tolerance ?? 0
        ok = Math.abs(angleValue - step.correctAngle) <= tol
        break
      }
      case 'equation_builder':
        ok =
          equationTokens.length === step.correctTokens.length &&
          step.correctTokens.every((t, i) => equationTokens[i] === t)
        break
      case 'probability_sim':
        ok = probOptionId === step.correctOptionId
        break
      case 'vector_plane':
        ok = vectorVal.dx === step.correctVector.dx && vectorVal.dy === step.correctVector.dy
        break
      case 'matrix_input':
        ok = Object.entries(step.correctCells).every(([k, expected]) => matrixCells[k] === expected)
        break
      case 'binary_bits': {
        const count = step.bitCount ?? 4
        const dec = Array.from({ length: count }, (_, i) => binaryBits[i] ?? 0).reduce<number>(
          (acc, bit, idx) => acc + (bit === 1 ? 2 ** (count - 1 - idx) : 0),
          0,
        )
        ok = dec === step.targetDecimal
        break
      }
      case 'token_weights':
        ok = tokenWeightId === step.correctId
        break
      case 'shape_area': {
        const area =
          step.shape === 'triangle'
            ? (shapeDims.width * shapeDims.height) / 2
            : shapeDims.width * shapeDims.height
        ok = area === step.targetArea
        break
      }
      case 'truth_toggle':
        ok = step.cards.every((c) => truthValues[c.id] === c.correct)
        break
      case 'physics_motion':
        ok = evaluatePhysicsMotion(step, physicsValues)
        break
    }
    setChecked(ok ? 'correct' : 'wrong')
    playSound(ok ? 'correct' : 'incorrect')
    haptics.notify(ok ? 'success' : 'error')
  }

  const handleRetry = () => {
    setChecked(null)
    if (step.kind === 'toggle_lab') setSelectedOption(null)
    if (step.kind === 'blank_fill') setSelectedBlankChoice(null)
    if (step.kind === 'sorter') setPlacements({})
    if (step.kind === 'letter_tap' || step.kind === 'sentence_pick') setTappedIndices([])
    if (step.kind === 'xray_count') {
      setLeftCount(null)
      setRightCount(null)
      setActiveSlot('left')
    }
    if (step.kind === 'morpheme_build') setMorphemeOrder([])
    if (step.kind === 'pair_match') {
      setActivePairLeft(null)
      setMatchedPairs({})
    }
    if (step.kind === 'order_slots') setOrderSlots([])
    if (step.kind === 'grid_toggle') setGridCells([])
    if (step.kind === 'truth_toggle') setTruthValues({})
    if (step.kind === 'choice_cards') setChoiceIds([])
    if (step.kind === 'keypad_input') setKeypadValue('')
    if (step.kind === 'graph_nodes') setGraphNodeIds([])
    if (step.kind === 'code_blocks') setCodeBlockIds([])
    if (step.kind === 'balance_scale') {
      setScaleLeftIds([])
      setScaleRightIds([])
    }
    if (step.kind === 'coordinate_plane') setCoordPoints([])
    if (step.kind === 'fraction_bar') setFractionShaded([])
    if (step.kind === 'venn_diagram') setVennRegions([])
    if (step.kind === 'equation_builder') setEquationTokens([])
    if (step.kind === 'probability_sim') setProbOptionId(null)
    if (step.kind === 'matrix_input') setMatrixCells({})
    if (step.kind === 'binary_bits') setBinaryBits([])
    if (step.kind === 'token_weights') setTokenWeightId(null)
    if (isCatalogStep(step)) setCatalogVal(getInitialCatalogValue(step))
  }

  const handleAdvance = () => {
    stopSpeaking()
    if (isFinalStep) {
      onStartPractice()
      return
    }
    const nextIdx = Math.min(spec.steps.length - 1, stepIdx + 1)
    setStepIdx(nextIdx)
    resetStepState(spec.steps[nextIdx])
  }

  const whyInfo: Phase1WhyInfo = (() => {
    if (step.kind === 'intro' || step.kind === 'rule_card' || step.kind === 'summary') {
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

  const actBadge = step.act ? ACT_LABELS[step.act] : null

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
      {actBadge && (
        <div className="mb-3 flex justify-center">
          <span className={cn('rounded-full px-3 py-1 text-[11px] font-extrabold tracking-widest', actBadge.cls)}>
            {isRu ? actBadge.ru : actBadge.uz}
          </span>
        </div>
      )}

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
        <div className="flex w-full flex-col items-center gap-4">
          <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
            {pick(step.prompt)}
          </h2>

          <div className="flex w-full flex-col items-center gap-2.5 rounded-3xl border-2 border-pline bg-psurface p-4">
            <HeroMetaphorArt metaphor={step.metaphor} active={toggled} />
            <div className="flex items-center gap-2.5">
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
              <span className="rounded-xl bg-[rgb(var(--p-primary-rgb)/0.12)] px-3 py-1 font-mono text-[14.5px] font-extrabold text-pprimary">
                {toggled ? step.afterState.phonetic : step.beforeState.phonetic}
              </span>
            </div>
            <p className="text-center text-[13.5px] font-bold text-pmuted">
              {pick(toggled ? step.afterState.badge : step.beforeState.badge)}
            </p>
            <button
              type="button"
              onClick={() => {
                const next = !toggled
                setToggled(next)
                speak(next ? step.afterState.word : step.beforeState.word, 'ru')
                playSound('assessment-click-option-1')
                haptics.impact('light')
              }}
              className="mt-0.5 inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-pprimary bg-pcard px-4 py-1.5 text-[13px] font-extrabold text-pprimary transition-transform active:scale-95"
            >
              <ArrowLeftRight size={14} />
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
                    'flex w-full cursor-pointer items-center justify-between rounded-2xl border-2 px-4 py-3.5 text-left text-[14.5px] font-bold transition-all active:translate-y-[2px]',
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

      {step.kind === 'rule_card' && (
        <div className="flex w-full flex-col items-center gap-4">
          <div className="space-y-1 text-center">
            <h2 className="font-display text-[21px] font-extrabold leading-snug text-pfg">
              {pick(step.title)}
            </h2>
            <p className="text-[14px] font-medium text-pmuted">
              {pick(step.subtitle)}
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5">
            {step.rules.map((r, idx) => {
              const tone = TONE_CLASSES[r.tone]
              return (
                <div
                  key={idx}
                  className="flex flex-col gap-2 rounded-3xl bg-psurface p-4 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn('rounded-xl px-2.5 py-1 font-display text-[13.5px] font-black', tone.pill)}>
                      {r.formula}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        speak(r.example, 'ru')
                        haptics.impact('light')
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-pcard px-3 py-1 text-[13px] font-extrabold text-pfg shadow-xs active:scale-95"
                    >
                      <Volume2 size={14} className="text-pprimary" />
                      <span>{r.example}</span>
                    </button>
                  </div>
                  <p className="text-[14px] font-semibold leading-snug text-pfg">
                    {pick(r.meaning)}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {step.kind === 'blank_fill' && (() => {
        const chosen = step.choices.find((c) => c.id === selectedBlankChoice)
        const blankDisplay = chosen ? (chosen.insertText ?? chosen.label) : '?'
        return (
          <div className="flex w-full flex-col items-center gap-5">
            <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
              {pick(step.prompt)}
            </h2>

            <div className="flex w-full flex-col items-center gap-3 rounded-3xl border-2 border-pline bg-psurface px-4 py-6">
              <div className="flex flex-wrap items-center justify-center gap-1 font-display text-[28px] font-black tracking-wide text-pfg">
                <span>{step.beforeBlank}</span>
                <span
                  className={cn(
                    'mx-1 inline-grid min-w-[46px] place-items-center rounded-2xl border-2 px-2.5 py-1 transition-all',
                    chosen
                      ? 'border-pprimary bg-pprimary text-white shadow-[0_3px_0_#243fd6]'
                      : 'border-dashed border-pprimary bg-pcard text-pprimary',
                  )}
                >
                  {blankDisplay}
                </span>
                <span>{step.afterBlank}</span>
              </div>

              <div className="flex items-center gap-2.5">
                {step.meaningCue && (
                  <span className="text-[14px] font-bold text-pmuted">
                    {pick(step.meaningCue)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    speak(step.speakWord, 'ru')
                    haptics.impact('light')
                  }}
                  aria-label={isRu ? 'Прослушать слово' : 'So‘zni tinglash'}
                  className="grid size-9 cursor-pointer place-items-center rounded-full bg-pcard text-pprimary shadow-xs active:scale-95"
                >
                  <Volume2 size={16} />
                </button>
              </div>
            </div>

            <div
              className="grid w-full max-w-[330px] gap-2.5"
              style={{ gridTemplateColumns: `repeat(${Math.min(step.choices.length, 3)}, minmax(0, 1fr))` }}
            >
              {step.choices.map((choice) => {
                const selected = selectedBlankChoice === choice.id
                return (
                  <button
                    key={choice.id}
                    type="button"
                    aria-pressed={selected}
                    disabled={checked === 'correct'}
                    onClick={() => {
                      if (checked === 'wrong') setChecked(null)
                      setSelectedBlankChoice(choice.id)
                      playSound('assessment-click-option-1')
                      haptics.impact('light')
                    }}
                    className={cn(
                      'flex h-14 cursor-pointer items-center justify-center rounded-2xl border-2 font-display text-[20px] font-black transition-all active:translate-y-[2px]',
                      selected
                        ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.14)] text-pprimary shadow-[0_3px_0_var(--p-primary)]'
                        : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] hover:bg-psurface',
                    )}
                  >
                    {choice.label}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })()}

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

      {step.kind === 'sentence_pick' && (
        <div className="flex w-full flex-col items-center gap-5">
          <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
            {pick(step.prompt)}
          </h2>

          {step.speakText && (
            <button
              type="button"
              onClick={() => {
                speak(step.speakText!, 'ru')
                haptics.impact('light')
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-psurface px-4 py-1.5 text-[14px] font-bold text-pfg active:scale-95"
            >
              <Volume2 size={16} className="text-pprimary" />
              <span>{isRu ? 'Прослушать' : 'Tinglash'}</span>
            </button>
          )}

          <div className="flex w-full flex-wrap items-center justify-center gap-2 rounded-3xl bg-psurface p-5 shadow-xs">
            {step.tokens.map((tok, idx) => {
              const selected = tappedIndices.includes(idx)
              return (
                <button
                  key={`${tok}-${idx}`}
                  type="button"
                  aria-pressed={selected}
                  disabled={checked === 'correct'}
                  onClick={() => handleTapIndex(idx, step.mode)}
                  className={cn(
                    'cursor-pointer rounded-2xl border-2 px-3.5 py-2 font-display text-[17px] font-extrabold transition-all active:translate-y-[2px]',
                    selected
                      ? 'border-pprimary bg-pprimary text-white shadow-[0_3px_0_#243fd6]'
                      : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] hover:bg-pcanvas',
                  )}
                >
                  {tok}
                </button>
              )
            })}
          </div>

          {step.hint && (
            <p className="text-center text-[13px] font-semibold text-pmuted">
              {pick(step.hint)}
            </p>
          )}
        </div>
      )}

      {step.kind === 'morpheme_build' && (() => {
        const remaining = step.bank.filter((b) => !morphemeOrder.includes(b.id))
        return (
          <div className="flex w-full flex-col items-center gap-4">
            <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
              {pick(step.prompt)}
            </h2>

            {(step.meaningCue || step.speakWord) && (
              <div className="flex items-center gap-2">
                {step.meaningCue && (
                  <span className="text-[14px] font-bold text-pmuted">{pick(step.meaningCue)}</span>
                )}
                {step.speakWord && (
                  <button
                    type="button"
                    onClick={() => {
                      speak(step.speakWord!, 'ru')
                      haptics.impact('light')
                    }}
                    className="grid size-8 cursor-pointer place-items-center rounded-full bg-psurface text-pprimary active:scale-95"
                  >
                    <Volume2 size={15} />
                  </button>
                )}
              </div>
            )}

            <div
              className="grid w-full gap-2"
              style={{ gridTemplateColumns: `repeat(${step.slots.length}, minmax(0, 1fr))` }}
            >
              {step.slots.map((slot, idx) => {
                const placedId = morphemeOrder[idx]
                const placedItem = step.bank.find((b) => b.id === placedId)
                const tone = TONE_CLASSES[slot.tone]
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={!placedItem || checked === 'correct'}
                    onClick={() => {
                      if (!placedId) return
                      if (checked === 'wrong') setChecked(null)
                      playSound('assessment-click-option-1')
                      haptics.impact('light')
                      setMorphemeOrder((prev) => prev.filter((id) => id !== placedId))
                    }}
                    className={cn(
                      'flex min-h-[76px] flex-col items-center justify-center rounded-2xl border-2 px-1.5 py-2 transition-all',
                      placedItem ? cn('cursor-pointer', tone.active) : 'border-dashed border-pline bg-psurface',
                    )}
                  >
                    <span className={cn('text-[10px] font-extrabold uppercase tracking-wide', tone.badge)}>
                      {pick(slot.label)}
                    </span>
                    <span className="mt-1 font-display text-[16px] font-black text-pfg">
                      {placedItem ? placedItem.label : '?'}
                    </span>
                  </button>
                )
              })}
            </div>

            <BrilliantZeroJumpTray
              empty={remaining.length === 0}
              doneLabel={isRu ? 'Слово собрано' : 'So‘z yig‘ildi'}
            >
              <div className="flex flex-wrap justify-center gap-2">
                {remaining.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={checked === 'correct'}
                    onClick={() => {
                      if (morphemeOrder.length >= step.slots.length) return
                      if (checked === 'wrong') setChecked(null)
                      playSound('assessment-click-option-1')
                      haptics.impact('light')
                      setMorphemeOrder((prev) => [...prev, item.id])
                    }}
                    className="cursor-pointer rounded-2xl border-2 border-pline bg-pcard px-3.5 py-2 font-display text-[16px] font-black text-pfg shadow-[0_3px_0_var(--p-line)] transition-transform active:translate-y-[2px] active:shadow-none"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </BrilliantZeroJumpTray>
          </div>
        )
      })()}

      {step.kind === 'pair_match' && (() => {
        const toneOrder: readonly ('blue' | 'emerald' | 'violet' | 'amber')[] = ['blue', 'emerald', 'violet', 'amber']
        const rightIds = step.rightOrder ?? [...step.pairs.map((p) => p.id)].reverse()
        const rightPairs = rightIds
          .map((id) => step.pairs.find((p) => p.id === id))
          .filter((p): p is NonNullable<typeof p> => Boolean(p))
        const leftColorOf = (leftId: string) => {
          const idx = step.pairs.findIndex((p) => p.id === leftId)
          return TONE_CLASSES[toneOrder[idx % toneOrder.length]]
        }
        const matchedLeftForRight = (rightId: string) =>
          Object.entries(matchedPairs).find(([, r]) => r === rightId)?.[0] ?? null

        return (
          <div className="flex w-full flex-col items-center gap-4">
            <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
              {pick(step.prompt)}
            </h2>

            <div className="grid w-full grid-cols-2 gap-3">
              <div className="flex flex-col gap-2.5">
                {step.pairs.map((p) => {
                  const isMatched = matchedPairs[p.id] !== undefined
                  const isActive = activePairLeft === p.id
                  const tone = leftColorOf(p.id)
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={checked === 'correct'}
                      onClick={() => {
                        if (checked === 'wrong') setChecked(null)
                        if (p.speakLeft) speak(p.speakLeft, 'ru')
                        playSound('assessment-click-option-1')
                        haptics.impact('light')
                        if (isMatched) {
                          setMatchedPairs((prev) => {
                            const next = { ...prev }
                            delete next[p.id]
                            return next
                          })
                          setActivePairLeft(p.id)
                        } else {
                          setActivePairLeft(isActive ? null : p.id)
                        }
                      }}
                      className={cn(
                        'min-h-[54px] cursor-pointer rounded-2xl border-2 px-3 py-2.5 text-center font-display text-[15px] font-extrabold transition-all active:translate-y-[2px]',
                        isMatched
                          ? tone.active
                          : isActive
                            ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.14)] text-pprimary shadow-[0_3px_0_var(--p-primary)]'
                            : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)]',
                      )}
                    >
                      {p.left}
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-col gap-2.5">
                {rightPairs.map((p) => {
                  const ownerLeft = matchedLeftForRight(p.id)
                  const tone = ownerLeft ? leftColorOf(ownerLeft) : null
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={checked === 'correct'}
                      onClick={() => {
                        if (checked === 'wrong') setChecked(null)
                        playSound('assessment-click-option-1')
                        haptics.impact('light')
                        if (ownerLeft && !activePairLeft) {
                          setMatchedPairs((prev) => {
                            const next = { ...prev }
                            delete next[ownerLeft]
                            return next
                          })
                          return
                        }
                        if (!activePairLeft) return
                        setMatchedPairs((prev) => {
                          const next = { ...prev }
                          for (const [k, v] of Object.entries(next)) {
                            if (v === p.id) delete next[k]
                          }
                          next[activePairLeft] = p.id
                          return next
                        })
                        setActivePairLeft(null)
                      }}
                      className={cn(
                        'min-h-[54px] cursor-pointer rounded-2xl border-2 px-3 py-2.5 text-center text-[14px] font-bold transition-all active:translate-y-[2px]',
                        tone
                          ? cn(tone.active, 'text-pfg')
                          : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)]',
                      )}
                    >
                      {p.right}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )
      })()}

      {step.kind === 'slider_lab' && (() => {
        const safeIdx = Math.max(0, Math.min(step.stops.length - 1, sliderValue))
        const current = step.stops[safeIdx]
        return (
          <div className="flex w-full flex-col items-center gap-5">
            <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
              {pick(step.prompt)}
            </h2>

            <div className="flex w-full flex-col items-center gap-3 rounded-3xl bg-psurface p-5 shadow-xs">
              <button
                type="button"
                onClick={() => {
                  speak(current.word, 'ru')
                  haptics.impact('light')
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-pcard px-5 py-2 font-display text-[24px] font-black text-pfg shadow-xs active:scale-95"
              >
                <span>{current.word}</span>
                <Volume2 size={18} className="text-pprimary" />
              </button>
              <span className="rounded-xl bg-[rgb(var(--p-primary-rgb)/0.14)] px-3 py-1 font-mono text-[14px] font-extrabold text-pprimary">
                {current.phonetic}
              </span>
              <p className="text-center text-[14.5px] font-bold text-pfg">
                {pick(current.meaning)}
              </p>

              <div className="mt-2 w-full px-1">
                <input
                  type="range"
                  min={0}
                  max={step.stops.length - 1}
                  step={1}
                  value={safeIdx}
                  disabled={checked === 'correct'}
                  onChange={(e) => {
                    if (checked === 'wrong') setChecked(null)
                    const nextVal = Number(e.target.value)
                    setSliderValue(nextVal)
                    playSound('assessment-click-option-1')
                    haptics.impact('light')
                  }}
                  aria-label={pick(step.prompt)}
                  className="h-2.5 w-full cursor-pointer accent-[#3557ff]"
                />
                <div className="mt-2 flex justify-between gap-1">
                  {step.stops.map((s, idx) => (
                    <button
                      key={s.label}
                      type="button"
                      disabled={checked === 'correct'}
                      onClick={() => {
                        if (checked === 'wrong') setChecked(null)
                        setSliderValue(idx)
                        playSound('assessment-click-option-1')
                        haptics.impact('light')
                      }}
                      className={cn(
                        'cursor-pointer rounded-lg px-2 py-1 text-[12px] font-extrabold transition-colors',
                        idx === safeIdx ? 'bg-pprimary text-white' : 'text-pmuted hover:text-pfg',
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )
      })()}

      {step.kind === 'order_slots' && (
        <OrderSlotsWidget
          step={step}
          slots={orderSlots}
          checked={checked}
          isRu={isRu}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setOrderSlots(next)
          }}
        />
      )}

      {step.kind === 'grid_toggle' && (
        <GridToggleWidget
          step={step}
          selectedCells={gridCells}
          checked={checked}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setGridCells(next)
          }}
        />
      )}

      {step.kind === 'number_line' && (
        <NumberLineWidget
          step={step}
          valueIndex={numberLineIdx}
          checked={checked}
          pick={pick}
          onChange={(nextIdx) => {
            if (checked === 'wrong') setChecked(null)
            setNumberLineIdx(nextIdx)
          }}
        />
      )}

      {step.kind === 'choice_cards' && (
        <ChoiceCardsWidget
          step={step}
          selectedIds={choiceIds}
          checked={checked}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setChoiceIds(next)
          }}
        />
      )}

      {step.kind === 'keypad_input' && (
        <KeypadInputWidget
          step={step}
          value={keypadValue}
          checked={checked}
          isRu={isRu}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setKeypadValue(next)
          }}
        />
      )}

      {step.kind === 'graph_nodes' && (
        <GraphNodesWidget
          step={step}
          selectedIds={graphNodeIds}
          checked={checked}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setGraphNodeIds(next)
          }}
        />
      )}

      {step.kind === 'code_blocks' && (
        <CodeBlocksWidget
          step={step}
          placedIds={codeBlockIds}
          checked={checked}
          isRu={isRu}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setCodeBlockIds(next)
          }}
        />
      )}

      {step.kind === 'balance_scale' && (
        <BalanceScaleWidget
          step={step}
          leftIds={scaleLeftIds}
          rightIds={scaleRightIds}
          checked={checked}
          isRu={isRu}
          pick={pick}
          onChange={(nextLeft, nextRight) => {
            if (checked === 'wrong') setChecked(null)
            setScaleLeftIds(nextLeft)
            setScaleRightIds(nextRight)
          }}
        />
      )}

      {step.kind === 'coordinate_plane' && (
        <CoordinatePlaneWidget
          step={step}
          selectedPoints={coordPoints}
          checked={checked}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setCoordPoints(next)
          }}
        />
      )}

      {step.kind === 'fraction_bar' && (
        <FractionBarWidget
          step={step}
          shadedIndices={fractionShaded}
          checked={checked}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setFractionShaded(next)
          }}
        />
      )}

      {step.kind === 'venn_diagram' && (
        <VennDiagramWidget
          step={step}
          selectedRegions={vennRegions}
          checked={checked}
          isRu={isRu}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setVennRegions(next)
          }}
        />
      )}

      {step.kind === 'logic_circuit' && (
        <LogicCircuitWidget
          step={step}
          inputStates={logicInputs}
          checked={checked}
          isRu={isRu}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setLogicInputs(next)
          }}
        />
      )}

      {step.kind === 'bar_chart' && (
        <BarChartWidget
          step={step}
          values={barValues}
          checked={checked}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setBarValues(next)
          }}
        />
      )}

      {step.kind === 'angle_dial' && (
        <AngleDialWidget
          step={step}
          angle={angleValue}
          checked={checked}
          isRu={isRu}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setAngleValue(next)
          }}
        />
      )}

      {step.kind === 'equation_builder' && (
        <EquationBuilderWidget
          step={step}
          builtTokens={equationTokens}
          checked={checked}
          isRu={isRu}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setEquationTokens(next)
          }}
        />
      )}

      {step.kind === 'probability_sim' && (
        <ProbabilitySimWidget
          step={step}
          selectedOptionId={probOptionId}
          trials={probTrials}
          checked={checked}
          isRu={isRu}
          pick={pick}
          onSelectOption={(id) => {
            if (checked === 'wrong') setChecked(null)
            setProbOptionId(id)
          }}
          onRunTrials={(nextTrials) => setProbTrials(nextTrials)}
        />
      )}

      {step.kind === 'vector_plane' && (
        <VectorPlaneWidget
          step={step}
          vector={vectorVal}
          checked={checked}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setVectorVal(next)
          }}
        />
      )}

      {step.kind === 'matrix_input' && (
        <MatrixInputWidget
          step={step}
          cells={matrixCells}
          checked={checked}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setMatrixCells(next)
          }}
        />
      )}

      {step.kind === 'binary_bits' && (
        <BinaryBitsWidget
          step={step}
          bits={binaryBits}
          checked={checked}
          isRu={isRu}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setBinaryBits(next)
          }}
        />
      )}

      {step.kind === 'token_weights' && (
        <TokenWeightsWidget
          step={step}
          selectedId={tokenWeightId}
          checked={checked}
          pick={pick}
          onChange={(nextId) => {
            if (checked === 'wrong') setChecked(null)
            setTokenWeightId(nextId)
          }}
        />
      )}

      {step.kind === 'shape_area' && (
        <ShapeAreaWidget
          step={step}
          dims={shapeDims}
          checked={checked}
          isRu={isRu}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setShapeDims(next)
          }}
        />
      )}

      {step.kind === 'truth_toggle' && (
        <TruthToggleWidget
          step={step}
          values={truthValues}
          checked={checked}
          isRu={isRu}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setTruthValues(next)
          }}
        />
      )}

      {step.kind === 'physics_motion' && (
        <PhysicsMotionWidget
          step={step}
          values={physicsValues}
          checked={checked}
          isRu={isRu}
          pick={pick}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setPhysicsValues(next)
          }}
        />
      )}

      {isCatalogStep(step) && (
        <CatalogStepRenderer
          step={step}
          value={catalogVal}
          checked={checked}
          lang={isRu ? 'ru' : 'uz'}
          onChange={(next) => {
            if (checked === 'wrong') setChecked(null)
            setCatalogVal(next)
          }}
        />
      )}

      {step.kind === 'summary' && (
        <div className="flex w-full flex-col items-center gap-5 text-center">
          <HeroMetaphorArt metaphor={step.metaphor} active={false} />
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
