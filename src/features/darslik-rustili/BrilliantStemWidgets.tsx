import { Delete, RotateCcw, Zap } from 'lucide-react'
import { cn } from '../../shared/lib/cn'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import type { BilingualText, LessonAct } from './BrilliantInteractiveEngine'
import type { WidgetEvaluationState } from './BrilliantWidgetEngines'

/* -------------------------------------------------------------------------- */
/*  Spec Types for 7 Brilliant.org STEM / Visual Interactive Widget Engines   */
/* -------------------------------------------------------------------------- */

export interface CoordinatePlaneStepSpec {
  kind: 'coordinate_plane'
  id: string
  act?: LessonAct
  prompt: BilingualText
  hint?: BilingualText
  min?: number
  max?: number
  /** Maximum selectable points; defaults to `correctPoints.length` */
  maxPoints?: number
  /** Draw connecting line between plotted points in order */
  connectLine?: boolean
  /** Point keys formatted as `${x},${y}` */
  correctPoints: readonly string[]
  whyTitle: BilingualText
  why: BilingualText
}

export interface FractionBarStepSpec {
  kind: 'fraction_bar'
  id: string
  act?: LessonAct
  prompt: BilingualText
  /** Total equal segments (denominator) */
  denominator: number
  /** Visual layout: horizontal bar or 2D grid */
  layout?: 'bar' | 'grid'
  /** Grid columns when layout === 'grid' */
  gridCols?: number
  /** Show live percentage badge alongside fraction */
  showPercent?: boolean
  /** Exact number of shaded segments required (numerator) */
  correctNumerator: number
  whyTitle: BilingualText
  why: BilingualText
}

export type VennRegionId = 'left' | 'both' | 'right' | 'outside'

export interface VennDiagramStepSpec {
  kind: 'venn_diagram'
  id: string
  act?: LessonAct
  prompt: BilingualText
  leftLabel: BilingualText
  rightLabel: BilingualText
  showOutside?: boolean
  correctRegions: readonly VennRegionId[]
  whyTitle: BilingualText
  why: BilingualText
}

export type LogicGateKind = 'AND' | 'OR' | 'XOR' | 'NAND'

export interface LogicCircuitStepSpec {
  kind: 'logic_circuit'
  id: string
  act?: LessonAct
  prompt: BilingualText
  gate: LogicGateKind
  /** Invert output with a NOT gate at the end */
  invertOutput?: boolean
  /** Target output state required (1 = ON, 0 = OFF) */
  targetOutput: 0 | 1
  inputs: readonly {
    id: string
    label: string
    initial?: 0 | 1
  }[]
  /** Optional exact input states required (in addition to targetOutput) */
  requiredInputs?: Readonly<Record<string, 0 | 1>>
  whyTitle: BilingualText
  why: BilingualText
}

export interface BarChartStepSpec {
  kind: 'bar_chart'
  id: string
  act?: LessonAct
  prompt: BilingualText
  maxValue: number
  bars: readonly {
    id: string
    label: string
    initial?: number
  }[]
  correctValues: Readonly<Record<string, number>>
  whyTitle: BilingualText
  why: BilingualText
}

export interface AngleDialStepSpec {
  kind: 'angle_dial'
  id: string
  act?: LessonAct
  prompt: BilingualText
  minAngle?: number
  maxAngle?: number
  stepAngle?: number
  initialAngle?: number
  correctAngle: number
  /** Tolerance in degrees (default 0) */
  tolerance?: number
  whyTitle: BilingualText
  why: BilingualText
}

export interface EquationBuilderStepSpec {
  kind: 'equation_builder'
  id: string
  act?: LessonAct
  prompt: BilingualText
  prefix?: string
  tokens: readonly string[]
  /** Expected ordered token sequence */
  correctTokens: readonly string[]
  whyTitle: BilingualText
  why: BilingualText
}

/* -------------------------------------------------------------------------- */
/*  1. CoordinatePlaneWidget — Interactive (x, y) Cartesian Grid Plotter      */
/* -------------------------------------------------------------------------- */

export function CoordinatePlaneWidget({
  step,
  selectedPoints,
  checked,
  pick,
  onChange,
}: {
  step: CoordinatePlaneStepSpec
  selectedPoints: string[]
  checked: WidgetEvaluationState
  pick: (t: BilingualText) => string
  onChange: (next: string[]) => void
}) {
  const locked = checked === 'correct'
  const min = step.min ?? -3
  const max = step.max ?? 3
  const span = max - min
  const maxPoints = step.maxPoints ?? Math.max(1, step.correctPoints.length)

  const pad = 26
  const size = 280
  const inner = size - pad * 2
  const toSvgX = (x: number) => pad + ((x - min) / span) * inner
  const toSvgY = (y: number) => pad + ((max - y) / span) * inner

  const coords: number[] = []
  for (let v = min; v <= max; v++) coords.push(v)

  const togglePoint = (x: number, y: number) => {
    if (locked) return
    const key = `${x},${y}`
    const exists = selectedPoints.includes(key)
    if (exists) {
      playSound('toggle-off')
      haptics.impact('light')
      onChange(selectedPoints.filter((p) => p !== key))
      return
    }
    playSound('highlight-node')
    haptics.impact('light')
    if (maxPoints === 1) {
      onChange([key])
    } else if (selectedPoints.length >= maxPoints) {
      onChange([...selectedPoints.slice(1), key])
    } else {
      onChange([...selectedPoints, key])
    }
  }

  const parsedSelected = selectedPoints.map((k) => {
    const [x, y] = k.split(',').map(Number)
    return { key: k, x, y }
  })

  return (
    <div className="flex w-full flex-col items-center gap-3.5">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      <div
        className={cn(
          'w-full max-w-[320px] rounded-3xl border-2 bg-psurface p-3 transition-colors',
          checked === 'correct'
            ? 'border-[#29cc57]'
            : checked === 'wrong'
              ? 'border-[#f59e0b]'
              : 'border-pline',
        )}
      >
        <div className="relative mx-auto aspect-square w-full max-w-[280px]">
          <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full" aria-hidden="true">
            {coords.map((v) => {
              const px = toSvgX(v)
              const py = toSvgY(v)
              const isAxis = v === 0
              return (
                <g key={v}>
                  <line
                    x1={px}
                    y1={pad}
                    x2={px}
                    y2={size - pad}
                    strokeWidth={isAxis ? 2.2 : 1}
                    className={isAxis ? 'stroke-[rgb(var(--p-fg-rgb)/0.55)]' : 'stroke-pline'}
                  />
                  <line
                    x1={pad}
                    y1={py}
                    x2={size - pad}
                    y2={py}
                    strokeWidth={isAxis ? 2.2 : 1}
                    className={isAxis ? 'stroke-[rgb(var(--p-fg-rgb)/0.55)]' : 'stroke-pline'}
                  />
                  {v !== 0 && (
                    <>
                      <text
                        x={px}
                        y={toSvgY(0) + 14}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        className="fill-pmuted"
                      >
                        {v}
                      </text>
                      <text
                        x={toSvgX(0) - 10}
                        y={py + 3.5}
                        textAnchor="end"
                        fontSize="10"
                        fontWeight="700"
                        className="fill-pmuted"
                      >
                        {v}
                      </text>
                    </>
                  )}
                </g>
              )
            })}

            <text x={size - pad + 10} y={toSvgY(0) + 4} fontSize="11" fontWeight="900" className="fill-pfg">
              x
            </text>
            <text x={toSvgX(0) - 4} y={pad - 10} fontSize="11" fontWeight="900" className="fill-pfg">
              y
            </text>

            {step.connectLine && parsedSelected.length >= 2 && (
              <polyline
                fill="none"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={checked === 'correct' ? 'stroke-[#29cc57]' : 'stroke-pprimary'}
                points={parsedSelected.map((p) => `${toSvgX(p.x)},${toSvgY(p.y)}`).join(' ')}
              />
            )}
          </svg>

          {coords.map((x) =>
            coords.map((y) => {
              const key = `${x},${y}`
              const active = selectedPoints.includes(key)
              const leftPct = (toSvgX(x) / size) * 100
              const topPct = (toSvgY(y) / size) * 100
              return (
                <button
                  key={key}
                  type="button"
                  disabled={locked}
                  aria-pressed={active}
                  aria-label={`(${x}, ${y})`}
                  onClick={() => togglePoint(x, y)}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className="group absolute grid size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full"
                >
                  <span
                    className={cn(
                      'block rounded-full transition-all',
                      active
                        ? checked === 'correct'
                          ? 'size-4 bg-[#29cc57] ring-4 ring-[#29cc57]/30'
                          : checked === 'wrong'
                            ? 'size-4 bg-[#f59e0b] ring-4 ring-[#f59e0b]/30'
                            : 'size-4 bg-pprimary ring-4 ring-[rgb(var(--p-primary-rgb)/0.28)]'
                        : 'size-2 bg-transparent group-hover:bg-[rgb(var(--p-primary-rgb)/0.4)]',
                    )}
                  />
                </button>
              )
            }),
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {parsedSelected.length === 0 ? (
          <span className="text-[13px] font-semibold text-pmuted">
            {step.hint ? pick(step.hint) : '(x, y)'}
          </span>
        ) : (
          parsedSelected.map((p) => (
            <span
              key={p.key}
              className="rounded-xl bg-[rgb(var(--p-primary-rgb)/0.14)] px-2.5 py-1 font-mono text-[13px] font-extrabold text-pprimary"
            >
              ({p.x}, {p.y})
            </span>
          ))
        )}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  2. FractionBarWidget — Interactive Segmented Fraction & Area Model        */
/* -------------------------------------------------------------------------- */

export function FractionBarWidget({
  step,
  shadedIndices,
  checked,
  pick,
  onChange,
}: {
  step: FractionBarStepSpec
  shadedIndices: number[]
  checked: WidgetEvaluationState
  pick: (t: BilingualText) => string
  onChange: (next: number[]) => void
}) {
  const locked = checked === 'correct'
  const denom = Math.max(1, step.denominator)
  const numer = shadedIndices.length
  const pct = Math.round((numer / denom) * 100)
  const isGrid = step.layout === 'grid'
  const cols = isGrid ? (step.gridCols ?? Math.ceil(Math.sqrt(denom))) : denom

  const toggleCell = (idx: number) => {
    if (locked) return
    const exists = shadedIndices.includes(idx)
    playSound(exists ? 'toggle-off' : 'toggle-on')
    haptics.impact('light')
    onChange(exists ? shadedIndices.filter((i) => i !== idx) : [...shadedIndices, idx])
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      {/* Live fraction readout */}
      <div className="flex items-center gap-3 rounded-2xl bg-psurface px-5 py-2.5">
        <div className="flex flex-col items-center font-mono text-[20px] font-black leading-none text-pfg">
          <span className="text-pprimary">{numer}</span>
          <span className="my-1 h-[2.5px] w-7 rounded-full bg-pfg" />
          <span>{denom}</span>
        </div>
        {step.showPercent && (
          <span className="rounded-xl bg-pcard px-3 py-1 font-mono text-[15px] font-extrabold text-pmuted">
            {pct}%
          </span>
        )}
      </div>

      {/* Interactive segmented bar or grid */}
      <div
        className={cn(
          'grid w-full max-w-[350px] gap-1.5 rounded-3xl border-2 bg-psurface p-3 transition-colors',
          checked === 'correct'
            ? 'border-[#29cc57]'
            : checked === 'wrong'
              ? 'border-[#f59e0b]'
              : 'border-pline',
        )}
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: denom }, (_, idx) => {
          const active = shadedIndices.includes(idx)
          return (
            <button
              key={idx}
              type="button"
              disabled={locked}
              aria-pressed={active}
              aria-label={`${idx + 1}/${denom}`}
              onClick={() => toggleCell(idx)}
              className={cn(
                'cursor-pointer rounded-xl border-2 transition-all active:scale-95',
                isGrid ? 'aspect-square min-h-[48px]' : 'h-20',
                active
                  ? checked === 'correct'
                    ? 'border-[#29cc57] bg-[#29cc57] shadow-[0_3px_0_#1ea846]'
                    : checked === 'wrong'
                      ? 'border-[#f59e0b] bg-[#f59e0b] shadow-[0_3px_0_#d97706]'
                      : 'border-pprimary bg-pprimary shadow-[0_3px_0_#243fd6]'
                  : 'border-pline bg-pcard hover:border-[rgb(var(--p-primary-rgb)/0.6)]',
              )}
            />
          )
        })}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  3. VennDiagramWidget — Interactive Set / Logic Region Picker              */
/* -------------------------------------------------------------------------- */

export function VennDiagramWidget({
  step,
  selectedRegions,
  checked,
  isRu,
  pick,
  onChange,
}: {
  step: VennDiagramStepSpec
  selectedRegions: VennRegionId[]
  checked: WidgetEvaluationState
  isRu: boolean
  pick: (t: BilingualText) => string
  onChange: (next: VennRegionId[]) => void
}) {
  const locked = checked === 'correct'
  const regions: readonly { id: VennRegionId; label: string }[] = [
    { id: 'left', label: `${pick(step.leftLabel)} \\ ${pick(step.rightLabel)}` },
    { id: 'both', label: `${pick(step.leftLabel)} ∩ ${pick(step.rightLabel)}` },
    { id: 'right', label: `${pick(step.rightLabel)} \\ ${pick(step.leftLabel)}` },
    ...(step.showOutside
      ? [{ id: 'outside' as const, label: isRu ? 'Снаружи' : 'Tashqarida' }]
      : []),
  ]

  const toggleRegion = (id: VennRegionId) => {
    if (locked) return
    const exists = selectedRegions.includes(id)
    playSound(exists ? 'toggle-off' : 'highlight-node')
    haptics.impact('light')
    onChange(exists ? selectedRegions.filter((r) => r !== id) : [...selectedRegions, id])
  }

  const has = (id: VennRegionId) => selectedRegions.includes(id)
  const fillClass =
    checked === 'correct'
      ? 'fill-[#29cc57]/45'
      : checked === 'wrong'
        ? 'fill-[#f59e0b]/45'
        : 'fill-[rgb(var(--p-primary-rgb)/0.4)]'

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      {/* Interactive SVG Venn visualization */}
      <div
        className={cn(
          'w-full max-w-[340px] rounded-3xl border-2 p-3 transition-colors',
          has('outside') ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.14)]' : 'border-pline bg-psurface',
        )}
      >
        <svg viewBox="0 0 320 185" className="h-[175px] w-full" aria-hidden="true">
          <defs>
            <clipPath id={`venn-left-${step.id}`}>
              <circle cx="118" cy="98" r="68" />
            </clipPath>
            <clipPath id={`venn-right-${step.id}`}>
              <circle cx="202" cy="98" r="68" />
            </clipPath>
          </defs>

          {/* Left-only highlight */}
          {has('left') && <circle cx="118" cy="98" r="68" className={fillClass} />}
          {/* Right-only highlight */}
          {has('right') && <circle cx="202" cy="98" r="68" className={fillClass} />}
          {/* Mask overlap when only one side is active */}
          {!has('both') && (has('left') || has('right')) && (
            <circle
              cx="202"
              cy="98"
              r="68"
              clipPath={`url(#venn-left-${step.id})`}
              className="fill-psurface"
            />
          )}
          {/* Intersection highlight */}
          {has('both') && (
            <circle
              cx="202"
              cy="98"
              r="68"
              clipPath={`url(#venn-left-${step.id})`}
              className={
                checked === 'correct'
                  ? 'fill-[#29cc57]/70'
                  : checked === 'wrong'
                    ? 'fill-[#f59e0b]/70'
                    : 'fill-[rgb(var(--p-primary-rgb)/0.7)]'
              }
            />
          )}

          {/* Circle outlines */}
          <circle cx="118" cy="98" r="68" fill="none" strokeWidth="3" className="stroke-pprimary" />
          <circle cx="202" cy="98" r="68" fill="none" strokeWidth="3" className="stroke-emerald-500" />

          <text x="92" y="22" textAnchor="middle" fontSize="13" fontWeight="900" className="fill-pprimary">
            {pick(step.leftLabel)}
          </text>
          <text x="228" y="22" textAnchor="middle" fontSize="13" fontWeight="900" className="fill-emerald-600 dark:fill-emerald-400">
            {pick(step.rightLabel)}
          </text>
        </svg>
      </div>

      {/* Accessible region selector pills */}
      <div className="grid w-full max-w-[350px] grid-cols-2 gap-2">
        {regions.map((reg) => {
          const active = has(reg.id)
          return (
            <button
              key={reg.id}
              type="button"
              disabled={locked}
              aria-pressed={active}
              onClick={() => toggleRegion(reg.id)}
              className={cn(
                'flex h-12 cursor-pointer items-center justify-center rounded-2xl border-2 px-3 text-[13.5px] font-extrabold transition-all active:translate-y-[2px]',
                active
                  ? checked === 'correct'
                    ? 'border-[#29cc57] bg-[#29cc57] text-white shadow-[0_3px_0_#1ea846]'
                    : checked === 'wrong'
                      ? 'border-[#f59e0b] bg-[#f59e0b] text-white shadow-[0_3px_0_#d97706]'
                      : 'border-pprimary bg-pprimary text-white shadow-[0_3px_0_#243fd6]'
                  : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] hover:bg-psurface',
              )}
            >
              {reg.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  4. LogicCircuitWidget — Live Boolean Gate Simulator                       */
/* -------------------------------------------------------------------------- */

export function evaluateLogicCircuit(
  step: LogicCircuitStepSpec,
  inputStates: Record<string, 0 | 1>,
): 0 | 1 {
  const vals = step.inputs.map((inp) => inputStates[inp.id] ?? inp.initial ?? 0)
  let raw: boolean
  switch (step.gate) {
    case 'AND':
      raw = vals.every((v) => v === 1)
      break
    case 'OR':
      raw = vals.some((v) => v === 1)
      break
    case 'XOR':
      raw = vals.filter((v) => v === 1).length % 2 === 1
      break
    case 'NAND':
      raw = !vals.every((v) => v === 1)
      break
  }
  const finalVal = step.invertOutput ? !raw : raw
  return finalVal ? 1 : 0
}

export function LogicCircuitWidget({
  step,
  inputStates,
  checked,
  isRu,
  pick,
  onChange,
}: {
  step: LogicCircuitStepSpec
  inputStates: Record<string, 0 | 1>
  checked: WidgetEvaluationState
  isRu: boolean
  pick: (t: BilingualText) => string
  onChange: (next: Record<string, 0 | 1>) => void
}) {
  const locked = checked === 'correct'
  const out = evaluateLogicCircuit(step, inputStates)

  const toggleInput = (id: string) => {
    if (locked) return
    const cur = inputStates[id] ?? step.inputs.find((i) => i.id === id)?.initial ?? 0
    const nextVal: 0 | 1 = cur === 1 ? 0 : 1
    playSound(nextVal === 1 ? 'toggle-on' : 'toggle-off')
    haptics.impact('light')
    onChange({ ...inputStates, [id]: nextVal })
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      <div className="flex w-full max-w-[360px] items-center justify-between gap-2 rounded-3xl border-2 border-pline bg-psurface px-3.5 py-5">
        {/* Input switches */}
        <div className="flex flex-col gap-3">
          {step.inputs.map((inp) => {
            const val = inputStates[inp.id] ?? inp.initial ?? 0
            const on = val === 1
            return (
              <button
                key={inp.id}
                type="button"
                disabled={locked}
                aria-pressed={on}
                aria-label={`${inp.label}: ${val}`}
                onClick={() => toggleInput(inp.id)}
                className={cn(
                  'flex h-12 min-w-[76px] cursor-pointer items-center justify-between gap-2 rounded-2xl border-2 px-3 font-mono text-[15px] font-black transition-all active:translate-y-[2px]',
                  on
                    ? 'border-[#29cc57] bg-[#29cc57] text-white shadow-[0_3px_0_#1ea846]'
                    : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)]',
                )}
              >
                <span>{inp.label}</span>
                <span>{val}</span>
              </button>
            )
          })}
        </div>

        {/* Wire + Gate block */}
        <div className="flex flex-1 flex-col items-center">
          <div className="flex w-full items-center">
            <div
              className={cn(
                'h-1 flex-1 rounded-full transition-colors',
                step.inputs.some((i) => (inputStates[i.id] ?? i.initial ?? 0) === 1)
                  ? 'bg-[#29cc57]'
                  : 'bg-pline',
              )}
            />
            <div className="flex flex-col items-center rounded-2xl border-2 border-pprimary bg-pcard px-3.5 py-2.5 shadow-xs">
              <span className="font-mono text-[14px] font-black text-pprimary">
                {step.gate}
              </span>
              {step.invertOutput && (
                <span className="text-[10px] font-extrabold text-pmuted">+ NOT</span>
              )}
            </div>
            <div
              className={cn(
                'h-1 flex-1 rounded-full transition-colors',
                out === 1 ? 'bg-[#29cc57]' : 'bg-pline',
              )}
            />
          </div>
        </div>

        {/* Live Output Bulb */}
        <div className="flex flex-col items-center gap-1">
          <div
            data-testid="logic-output-bulb"
            className={cn(
              'grid size-14 place-items-center rounded-full border-2 font-mono text-[18px] font-black transition-all',
              out === 1
                ? 'border-[#29cc57] bg-[#29cc57] text-white shadow-[0_0_18px_rgba(41,204,87,0.55)]'
                : 'border-pline bg-pcard text-pmuted',
            )}
          >
            <Zap size={20} className={out === 1 ? 'fill-white' : ''} />
          </div>
          <span className="text-[11px] font-extrabold text-pmuted">
            {isRu ? `Выход: ${out}` : `Chiqish: ${out}`}
          </span>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  5. BarChartWidget — Interactive Histogram / Bar Height Builder            */
/* -------------------------------------------------------------------------- */

export function BarChartWidget({
  step,
  values,
  checked,
  pick,
  onChange,
}: {
  step: BarChartStepSpec
  values: Record<string, number>
  checked: WidgetEvaluationState
  pick: (t: BilingualText) => string
  onChange: (next: Record<string, number>) => void
}) {
  const locked = checked === 'correct'
  const maxVal = Math.max(1, step.maxValue)

  const setBarValue = (id: string, nextVal: number) => {
    if (locked) return
    const clamped = Math.max(0, Math.min(maxVal, nextVal))
    playSound('assessment-click-option-1')
    haptics.impact('light')
    onChange({ ...values, [id]: clamped })
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      <div
        className={cn(
          'w-full max-w-[360px] rounded-3xl border-2 bg-psurface p-4 transition-colors',
          checked === 'correct'
            ? 'border-[#29cc57]'
            : checked === 'wrong'
              ? 'border-[#f59e0b]'
              : 'border-pline',
        )}
      >
        <div
          className="grid items-end gap-3"
          style={{ gridTemplateColumns: `repeat(${step.bars.length}, minmax(0, 1fr))` }}
        >
          {step.bars.map((bar) => {
            const val = values[bar.id] ?? bar.initial ?? 0
            const pct = Math.round((val / maxVal) * 100)
            return (
              <div key={bar.id} className="flex flex-col items-center gap-2">
                <span className="font-mono text-[14px] font-black text-pfg">{val}</span>

                {/* Bar column track */}
                <div className="relative flex h-32 w-full max-w-[54px] items-end overflow-hidden rounded-2xl border-2 border-pline bg-pcard p-1">
                  <div
                    style={{ height: `${pct}%` }}
                    className={cn(
                      'w-full rounded-xl transition-all duration-200',
                      checked === 'correct'
                        ? 'bg-[#29cc57]'
                        : checked === 'wrong'
                          ? 'bg-[#f59e0b]'
                          : 'bg-pprimary',
                    )}
                  />
                </div>

                {/* +/- tactile controls */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={locked || val <= 0}
                    aria-label={`${bar.label} -`}
                    onClick={() => setBarValue(bar.id, val - 1)}
                    className="grid size-8 cursor-pointer place-items-center rounded-xl border-2 border-pline bg-pcard font-mono text-[16px] font-black text-pfg shadow-[0_2px_0_var(--p-line)] active:translate-y-[1px] disabled:opacity-40"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    disabled={locked || val >= maxVal}
                    aria-label={`${bar.label} +`}
                    onClick={() => setBarValue(bar.id, val + 1)}
                    className="grid size-8 cursor-pointer place-items-center rounded-xl border-2 border-pline bg-pcard font-mono text-[16px] font-black text-pprimary shadow-[0_2px_0_var(--p-line)] active:translate-y-[1px] disabled:opacity-40"
                  >
                    +
                  </button>
                </div>

                <span className="text-center text-[12px] font-extrabold text-pmuted">
                  {bar.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  6. AngleDialWidget — Interactive Geometry Protractor / Angle Dial         */
/* -------------------------------------------------------------------------- */

export function AngleDialWidget({
  step,
  angle,
  checked,
  isRu,
  pick,
  onChange,
}: {
  step: AngleDialStepSpec
  angle: number
  checked: WidgetEvaluationState
  isRu: boolean
  pick: (t: BilingualText) => string
  onChange: (nextAngle: number) => void
}) {
  const locked = checked === 'correct'
  const minA = step.minAngle ?? 0
  const maxA = step.maxAngle ?? 180
  const stepA = step.stepAngle ?? 15
  const clamped = Math.max(minA, Math.min(maxA, angle))

  const cx = 140
  const cy = 128
  const r = 92
  const rad = (clamped * Math.PI) / 180
  const rayX = cx + r * Math.cos(rad)
  const rayY = cy - r * Math.sin(rad)
  const arcR = 38
  const arcX = cx + arcR * Math.cos(rad)
  const arcY = cy - arcR * Math.sin(rad)
  const largeArc = clamped > 180 ? 1 : 0

  const angleType =
    clamped === 90
      ? isRu
        ? 'Прямой'
        : 'To‘g‘ri burchak'
      : clamped < 90
        ? isRu
          ? 'Острый'
          : 'O‘tkir burchak'
        : clamped === 180
          ? isRu
            ? 'Развёрнутый'
            : 'Yoyiq burchak'
          : isRu
            ? 'Тупой'
            : 'O‘tmas burchak'

  const setNext = (val: number) => {
    if (locked) return
    playSound('assessment-click-option-1')
    haptics.impact('light')
    onChange(val)
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      <div
        className={cn(
          'flex w-full max-w-[340px] flex-col items-center gap-2 rounded-3xl border-2 bg-psurface p-4 transition-colors',
          checked === 'correct'
            ? 'border-[#29cc57]'
            : checked === 'wrong'
              ? 'border-[#f59e0b]'
              : 'border-pline',
        )}
      >
        <svg viewBox="0 0 280 148" className="h-[144px] w-full" aria-hidden="true">
          {/* Protractor semicircle */}
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none"
            strokeWidth="2"
            strokeDasharray="4 4"
            className="stroke-pline"
          />
          {/* Base ray (0 deg) */}
          <line x1={cx} y1={cy} x2={cx + r} y2={cy} strokeWidth="3.5" strokeLinecap="round" className="stroke-[rgb(var(--p-fg-rgb)/0.7)]" />
          {/* Filled wedge arc */}
          {clamped > 0 && (
            <path
              d={`M ${cx} ${cy} L ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${arcX} ${arcY} Z`}
              className={
                checked === 'correct'
                  ? 'fill-[#29cc57]/25'
                  : checked === 'wrong'
                    ? 'fill-[#f59e0b]/25'
                    : 'fill-[rgb(var(--p-primary-rgb)/0.2)]'
              }
            />
          )}
          {/* Active rotating ray */}
          <line
            x1={cx}
            y1={cy}
            x2={rayX}
            y2={rayY}
            strokeWidth="4"
            strokeLinecap="round"
            className={checked === 'correct' ? 'stroke-[#29cc57]' : 'stroke-pprimary'}
          />
          <circle cx={cx} cy={cy} r="5.5" className="fill-pfg" />
          <circle
            cx={rayX}
            cy={rayY}
            r="7"
            className={checked === 'correct' ? 'fill-[#29cc57]' : 'fill-pprimary'}
          />
        </svg>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[24px] font-black text-pfg">{clamped}°</span>
          <span className="rounded-xl bg-pcard px-2.5 py-1 text-[12px] font-extrabold text-pprimary">
            {angleType}
          </span>
        </div>

        <input
          type="range"
          min={minA}
          max={maxA}
          step={stepA}
          value={clamped}
          disabled={locked}
          onChange={(e) => setNext(Number(e.target.value))}
          aria-label={pick(step.prompt)}
          className="mt-1 h-2.5 w-full cursor-pointer accent-[#3557ff]"
        />

        <div className="mt-1 flex w-full justify-between gap-1">
          {[30, 45, 60, 90, 120, 150]
            .filter((v) => v >= minA && v <= maxA)
            .map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={locked}
                onClick={() => setNext(preset)}
                className={cn(
                  'cursor-pointer rounded-lg px-2 py-1 font-mono text-[12px] font-extrabold transition-colors',
                  clamped === preset ? 'bg-pprimary text-white' : 'text-pmuted hover:text-pfg',
                )}
              >
                {preset}°
              </button>
            ))}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  7. EquationBuilderWidget — MathLive-style Visual Expression Composer      */
/* -------------------------------------------------------------------------- */

export function EquationBuilderWidget({
  step,
  builtTokens,
  checked,
  isRu,
  pick,
  onChange,
}: {
  step: EquationBuilderStepSpec
  builtTokens: string[]
  checked: WidgetEvaluationState
  isRu: boolean
  pick: (t: BilingualText) => string
  onChange: (next: string[]) => void
}) {
  const locked = checked === 'correct'

  const pushToken = (tok: string) => {
    if (locked) return
    playSound('assessment-click-option-1')
    haptics.impact('light')
    onChange([...builtTokens, tok])
  }

  const popToken = () => {
    if (locked || builtTokens.length === 0) return
    playSound('skip')
    haptics.impact('light')
    onChange(builtTokens.slice(0, -1))
  }

  const clearAll = () => {
    if (locked || builtTokens.length === 0) return
    playSound('skip')
    haptics.impact('light')
    onChange([])
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      {/* Live formula strip */}
      <div
        className={cn(
          'flex min-h-[70px] w-full max-w-[360px] flex-wrap items-center justify-center gap-1.5 rounded-3xl border-2 bg-psurface px-4 py-3.5 font-mono text-[20px] font-black transition-colors',
          checked === 'correct'
            ? 'border-[#29cc57] bg-[#29cc57]/10'
            : checked === 'wrong'
              ? 'border-[#f59e0b] bg-[#f59e0b]/10'
              : 'border-pline',
        )}
      >
        {step.prefix && <span className="mr-1 text-pmuted">{step.prefix}</span>}
        {builtTokens.length === 0 ? (
          <span className="text-[14px] font-bold text-pmuted">
            {isRu ? 'Соберите формулу ниже' : 'Quyidagi belgilardan formula yig‘ing'}
          </span>
        ) : (
          builtTokens.map((tok, idx) => (
            <span
              key={`${tok}-${idx}`}
              className="rounded-xl bg-pcard px-2.5 py-1 text-pprimary shadow-xs"
            >
              {tok}
            </span>
          ))
        )}
      </div>

      {/* Math token palette */}
      <div className="flex w-full max-w-[350px] flex-wrap justify-center gap-2">
        {step.tokens.map((tok, idx) => (
          <button
            key={`${tok}-${idx}`}
            type="button"
            disabled={locked}
            onClick={() => pushToken(tok)}
            className="min-h-[46px] min-w-[46px] cursor-pointer rounded-2xl border-2 border-pline bg-pcard px-3 font-mono text-[17px] font-black text-pfg shadow-[0_3px_0_var(--p-line)] transition-transform hover:border-pprimary active:translate-y-[2px] active:shadow-none disabled:opacity-60"
          >
            {tok}
          </button>
        ))}
      </div>

      <div className="grid w-full max-w-[300px] grid-cols-2 gap-2">
        <button
          type="button"
          disabled={locked || builtTokens.length === 0}
          onClick={popToken}
          className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 border-pline bg-psurface text-[13.5px] font-extrabold text-pfg shadow-[0_2px_0_var(--p-line)] active:translate-y-[1px] disabled:opacity-45"
        >
          <Delete size={15} />
          <span>{isRu ? 'Назад' : 'Orqaga'}</span>
        </button>
        <button
          type="button"
          disabled={locked || builtTokens.length === 0}
          onClick={clearAll}
          className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 border-pline bg-psurface text-[13.5px] font-extrabold text-pmuted shadow-[0_2px_0_var(--p-line)] hover:text-pfg active:translate-y-[1px] disabled:opacity-45"
        >
          <RotateCcw size={14} />
          <span>{isRu ? 'Очистить' : 'Tozalash'}</span>
        </button>
      </div>
    </div>
  )
}
