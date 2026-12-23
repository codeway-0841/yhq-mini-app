import { useState } from 'react'
import { Dices, RotateCcw } from 'lucide-react'
import { cn } from '../../shared/lib/cn'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import type { BilingualText, LessonAct } from './BrilliantInteractiveEngine'
import type { WidgetEvaluationState } from './BrilliantWidgetEngines'

/* -------------------------------------------------------------------------- */
/*  Spec Types for 6 Additional Brilliant.org Course Widget Engines           */
/* -------------------------------------------------------------------------- */

export interface ProbabilitySimStepSpec {
  kind: 'probability_sim'
  id: string
  act?: LessonAct
  prompt: BilingualText
  /** Outcomes with theoretical weights (e.g., 1..6 for dice or Heads/Tails) */
  outcomes: readonly {
    id: string
    label: string
    weight: number
    highlight?: boolean
  }[]
  /** Question options shown after/during simulation */
  options: readonly {
    id: string
    label: BilingualText
  }[]
  correctOptionId: string
  /** Optional minimum trials before Check unlocks (default 1) */
  minTrials?: number
  whyTitle: BilingualText
  why: BilingualText
}

export interface VectorPlaneStepSpec {
  kind: 'vector_plane'
  id: string
  act?: LessonAct
  prompt: BilingualText
  /** Optional fixed first vector shown from origin */
  baseVector?: { dx: number; dy: number; label?: string }
  min?: number
  max?: number
  initialVector?: { dx: number; dy: number }
  correctVector: { dx: number; dy: number }
  whyTitle: BilingualText
  why: BilingualText
}

export interface MatrixInputStepSpec {
  kind: 'matrix_input'
  id: string
  act?: LessonAct
  prompt: BilingualText
  rowLabels?: readonly string[]
  colLabels?: readonly string[]
  rows: number
  cols: number
  /** Pre-filled locked cells keyed by `${r}:${c}` */
  fixedCells?: Readonly<Record<string, string>>
  /** Value palette shown below the matrix/truth-table */
  palette: readonly string[]
  /** Expected values for every editable cell keyed by `${r}:${c}` */
  correctCells: Readonly<Record<string, string>>
  whyTitle: BilingualText
  why: BilingualText
}

export interface BinaryBitsStepSpec {
  kind: 'binary_bits'
  id: string
  act?: LessonAct
  prompt: BilingualText
  /** Number of bits (default 4 -> 8,4,2,1; or 5 -> 16,8,4,2,1) */
  bitCount?: number
  targetDecimal: number
  showDecimalTotal?: boolean
  whyTitle: BilingualText
  why: BilingualText
}

export interface TokenWeightsStepSpec {
  kind: 'token_weights'
  id: string
  act?: LessonAct
  prompt: BilingualText
  contextText: string
  /** Candidate next tokens with model probabilities (0..100) */
  candidates: readonly {
    id: string
    token: string
    probability: number
    note?: BilingualText
  }[]
  correctId: string
  whyTitle: BilingualText
  why: BilingualText
}

export interface ShapeAreaStepSpec {
  kind: 'shape_area'
  id: string
  act?: LessonAct
  prompt: BilingualText
  shape: 'rectangle' | 'triangle'
  minDim?: number
  maxDim?: number
  initialWidth?: number
  initialHeight?: number
  targetArea: number
  whyTitle: BilingualText
  why: BilingualText
}

/* -------------------------------------------------------------------------- */
/*  1. ProbabilitySimWidget — Live Monte Carlo / Dice / Coin Experiment       */
/* -------------------------------------------------------------------------- */

export function ProbabilitySimWidget({
  step,
  selectedOptionId,
  trials,
  checked,
  isRu,
  pick,
  onSelectOption,
  onRunTrials,
}: {
  step: ProbabilitySimStepSpec
  selectedOptionId: string | null
  trials: Record<string, number>
  checked: WidgetEvaluationState
  isRu: boolean
  pick: (t: BilingualText) => string
  onSelectOption: (id: string) => void
  onRunTrials: (nextTrials: Record<string, number>) => void
}) {
  const locked = checked === 'correct'
  const totalRuns = Object.values(trials).reduce((a, b) => a + b, 0)
  const totalWeight = step.outcomes.reduce((a, o) => a + o.weight, 0) || 1

  const sampleOnce = () => {
    let r = Math.random() * totalWeight
    for (const o of step.outcomes) {
      r -= o.weight
      if (r <= 0) return o.id
    }
    return step.outcomes[step.outcomes.length - 1].id
  }

  const runBatch = (count: number) => {
    if (locked) return
    const next = { ...trials }
    for (let i = 0; i < count; i++) {
      const id = sampleOnce()
      next[id] = (next[id] ?? 0) + 1
    }
    playSound('drag-released')
    haptics.impact('light')
    onRunTrials(next)
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      {/* Live simulation stage */}
      <div className="flex w-full max-w-[360px] flex-col gap-3 rounded-3xl border-2 border-pline bg-psurface p-4">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-extrabold text-pmuted">
            <Dices size={15} className="text-pprimary" />
            {isRu ? `Опытов: ${totalRuns}` : `Tajribalar: ${totalRuns}`}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={locked}
              onClick={() => runBatch(1)}
              className="cursor-pointer rounded-xl border-2 border-pline bg-pcard px-2.5 py-1 text-[12px] font-extrabold text-pfg shadow-[0_2px_0_var(--p-line)] active:translate-y-[1px]"
            >
              +1×
            </button>
            <button
              type="button"
              disabled={locked}
              onClick={() => runBatch(10)}
              className="cursor-pointer rounded-xl border-2 border-pprimary bg-pprimary px-2.5 py-1 text-[12px] font-extrabold text-white shadow-[0_2px_0_#243fd6] active:translate-y-[1px]"
            >
              +10×
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {step.outcomes.map((o) => {
            const count = trials[o.id] ?? 0
            const pct = totalRuns > 0 ? Math.round((count / totalRuns) * 100) : 0
            return (
              <div key={o.id} className="flex items-center gap-2">
                <span className="w-16 shrink-0 truncate text-[12.5px] font-extrabold text-pfg">
                  {o.label}
                </span>
                <div className="h-5 flex-1 overflow-hidden rounded-full bg-pcard">
                  <div
                    style={{ width: `${pct}%` }}
                    className={cn(
                      'h-full rounded-full transition-all duration-200',
                      o.highlight ? 'bg-[#29cc57]' : 'bg-pprimary',
                    )}
                  />
                </div>
                <span className="w-10 shrink-0 text-right font-mono text-[12px] font-extrabold text-pmuted">
                  {pct}%
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Answer choices */}
      <div className="grid w-full max-w-[360px] grid-cols-1 gap-2">
        {step.options.map((opt) => {
          const selected = selectedOptionId === opt.id
          return (
            <button
              key={opt.id}
              type="button"
              disabled={locked}
              aria-pressed={selected}
              onClick={() => {
                playSound('lightweight-choice')
                haptics.impact('light')
                onSelectOption(opt.id)
              }}
              className={cn(
                'flex w-full cursor-pointer items-center justify-center rounded-2xl border-2 px-4 py-3 text-[14.5px] font-bold transition-all active:translate-y-[2px]',
                selected
                  ? checked === 'correct'
                    ? 'border-[#29cc57] bg-[#29cc57]/12 text-pfg shadow-[0_3px_0_#29cc57]'
                    : checked === 'wrong'
                      ? 'border-[#f59e0b] bg-[#f59e0b]/12 text-pfg shadow-[0_3px_0_#f59e0b]'
                      : 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.12)] text-pfg shadow-[0_3px_0_var(--p-primary)]'
                  : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] hover:bg-psurface',
              )}
            >
              {pick(opt.label)}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  2. VectorPlaneWidget — 2D Vector Addition & Displacement Grid             */
/* -------------------------------------------------------------------------- */

export function VectorPlaneWidget({
  step,
  vector,
  checked,
  pick,
  onChange,
}: {
  step: VectorPlaneStepSpec
  vector: { dx: number; dy: number }
  checked: WidgetEvaluationState
  pick: (t: BilingualText) => string
  onChange: (next: { dx: number; dy: number }) => void
}) {
  const locked = checked === 'correct'
  const min = step.min ?? -3
  const max = step.max ?? 3
  const span = max - min
  const pad = 22
  const size = 250
  const inner = size - pad * 2
  const toX = (x: number) => pad + ((x - min) / span) * inner
  const toY = (y: number) => pad + ((max - y) / span) * inner

  const base = step.baseVector ?? { dx: 0, dy: 0 }
  const sumX = base.dx + vector.dx
  const sumY = base.dy + vector.dy

  const nudge = (ddx: number, ddy: number) => {
    if (locked) return
    const nextDx = Math.max(min, Math.min(max, vector.dx + ddx))
    const nextDy = Math.max(min, Math.min(max, vector.dy + ddy))
    playSound('assessment-click-option-1')
    haptics.impact('light')
    onChange({ dx: nextDx, dy: nextDy })
  }

  const ticks: number[] = []
  for (let v = min; v <= max; v++) ticks.push(v)

  return (
    <div className="flex w-full flex-col items-center gap-3.5">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      <div
        className={cn(
          'w-full max-w-[300px] rounded-3xl border-2 bg-psurface p-3 transition-colors',
          checked === 'correct'
            ? 'border-[#29cc57]'
            : checked === 'wrong'
              ? 'border-[#f59e0b]'
              : 'border-pline',
        )}
      >
        <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto aspect-square w-full max-w-[250px]" aria-hidden="true">
          <defs>
            <marker id={`vec-blue-${step.id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#3557ff" />
            </marker>
            <marker id={`vec-green-${step.id}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#29cc57" />
            </marker>
          </defs>

          {ticks.map((v) => (
            <g key={v}>
              <line x1={toX(v)} y1={pad} x2={toX(v)} y2={size - pad} strokeWidth={v === 0 ? 2 : 1} className={v === 0 ? 'stroke-[rgb(var(--p-fg-rgb)/0.5)]' : 'stroke-pline'} />
              <line x1={pad} y1={toY(v)} x2={size - pad} y2={toY(v)} strokeWidth={v === 0 ? 2 : 1} className={v === 0 ? 'stroke-[rgb(var(--p-fg-rgb)/0.5)]' : 'stroke-pline'} />
            </g>
          ))}

          {/* Base vector */}
          {step.baseVector && (
            <line
              x1={toX(0)}
              y1={toY(0)}
              x2={toX(base.dx)}
              y2={toY(base.dy)}
              stroke="#29cc57"
              strokeWidth="3.5"
              strokeLinecap="round"
              markerEnd={`url(#vec-green-${step.id})`}
            />
          )}

          {/* User adjustable vector */}
          <line
            x1={toX(base.dx)}
            y1={toY(base.dy)}
            x2={toX(Math.max(min, Math.min(max, sumX)))}
            y2={toY(Math.max(min, Math.min(max, sumY)))}
            stroke="#3557ff"
            strokeWidth="3.5"
            strokeLinecap="round"
            markerEnd={`url(#vec-blue-${step.id})`}
          />
        </svg>
      </div>

      {/* Live readout + D-pad controls */}
      <div className="flex w-full max-w-[320px] items-center justify-between gap-3 rounded-2xl bg-psurface px-4 py-2.5">
        <div className="flex flex-col">
          <span className="text-[11px] font-extrabold uppercase text-pmuted">Vector</span>
          <span className="font-mono text-[18px] font-black text-pprimary">
            ({vector.dx}, {vector.dy})
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button type="button" disabled={locked} aria-label="x -" onClick={() => nudge(-1, 0)} className="grid size-10 cursor-pointer place-items-center rounded-xl border-2 border-pline bg-pcard font-mono text-[16px] font-black text-pfg shadow-[0_2px_0_var(--p-line)] active:translate-y-[1px]">←</button>
          <button type="button" disabled={locked} aria-label="y +" onClick={() => nudge(0, 1)} className="grid size-10 cursor-pointer place-items-center rounded-xl border-2 border-pline bg-pcard font-mono text-[16px] font-black text-pfg shadow-[0_2px_0_var(--p-line)] active:translate-y-[1px]">↑</button>
          <button type="button" disabled={locked} aria-label="y -" onClick={() => nudge(0, -1)} className="grid size-10 cursor-pointer place-items-center rounded-xl border-2 border-pline bg-pcard font-mono text-[16px] font-black text-pfg shadow-[0_2px_0_var(--p-line)] active:translate-y-[1px]">↓</button>
          <button type="button" disabled={locked} aria-label="x +" onClick={() => nudge(1, 0)} className="grid size-10 cursor-pointer place-items-center rounded-xl border-2 border-pline bg-pcard font-mono text-[16px] font-black text-pfg shadow-[0_2px_0_var(--p-line)] active:translate-y-[1px]">→</button>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  3. MatrixInputWidget — Interactive Matrix & Truth-Table Cell Editor       */
/* -------------------------------------------------------------------------- */

export function MatrixInputWidget({
  step,
  cells,
  checked,
  pick,
  onChange,
}: {
  step: MatrixInputStepSpec
  cells: Record<string, string>
  checked: WidgetEvaluationState
  pick: (t: BilingualText) => string
  onChange: (next: Record<string, string>) => void
}) {
  const locked = checked === 'correct'
  const editableKeys = Object.keys(step.correctCells)
  const [activeKey, setActiveKey] = useState<string>(editableKeys[0] ?? '0:0')

  const fillActive = (val: string) => {
    if (locked || !activeKey || step.fixedCells?.[activeKey] !== undefined) return
    playSound('assessment-click-option-1')
    haptics.impact('light')
    const next = { ...cells, [activeKey]: val }
    onChange(next)
    // Auto-advance to next unfilled editable cell
    const nextEmpty = editableKeys.find((k) => k !== activeKey && !next[k])
    if (nextEmpty) setActiveKey(nextEmpty)
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      <div
        className={cn(
          'w-full max-w-[350px] overflow-x-auto rounded-3xl border-2 bg-psurface p-3.5 transition-colors',
          checked === 'correct'
            ? 'border-[#29cc57]'
            : checked === 'wrong'
              ? 'border-[#f59e0b]'
              : 'border-pline',
        )}
      >
        <div
          className="grid items-center gap-2"
          style={{
            gridTemplateColumns: `${step.rowLabels ? 'minmax(44px, auto) ' : ''}repeat(${step.cols}, minmax(0, 1fr))`,
          }}
        >
          {step.colLabels && (
            <>
              {step.rowLabels && <div />}
              {step.colLabels.map((cl, ci) => (
                <div key={ci} className="text-center font-mono text-[12px] font-extrabold text-pmuted">
                  {cl}
                </div>
              ))}
            </>
          )}

          {Array.from({ length: step.rows }, (_, r) => (
            <div key={r} className="contents">
              {step.rowLabels && (
                <div className="pr-1 font-mono text-[12.5px] font-extrabold text-pmuted">
                  {step.rowLabels[r] ?? ''}
                </div>
              )}
              {Array.from({ length: step.cols }, (_, c) => {
                const key = `${r}:${c}`
                const fixedVal = step.fixedCells?.[key]
                const isFixed = fixedVal !== undefined
                const val = isFixed ? fixedVal : (cells[key] ?? '')
                const isActive = !isFixed && activeKey === key
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={locked || isFixed}
                    aria-label={`cell-${r}-${c}`}
                    onClick={() => {
                      playSound('lightweight-choice')
                      setActiveKey(key)
                    }}
                    className={cn(
                      'flex h-12 w-full items-center justify-center rounded-xl border-2 font-mono text-[17px] font-black transition-all',
                      isFixed
                        ? 'cursor-default border-transparent bg-[rgb(var(--p-card-rgb)/0.6)] text-pmuted'
                        : isActive
                          ? 'cursor-pointer border-pprimary bg-[rgb(var(--p-primary-rgb)/0.14)] text-pprimary ring-2 ring-[rgb(var(--p-primary-rgb)/0.25)]'
                          : val
                            ? 'cursor-pointer border-pline bg-pcard text-pfg shadow-[0_2px_0_var(--p-line)]'
                            : 'cursor-pointer border-dashed border-pline bg-pcard text-pmuted',
                    )}
                  >
                    {val || '?'}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Value palette */}
      <div className="flex w-full max-w-[340px] flex-wrap justify-center gap-2">
        {step.palette.map((val) => (
          <button
            key={val}
            type="button"
            disabled={locked}
            onClick={() => fillActive(val)}
            className="min-h-[46px] min-w-[48px] cursor-pointer rounded-2xl border-2 border-pline bg-pcard px-3.5 font-mono text-[18px] font-black text-pfg shadow-[0_3px_0_var(--p-line)] transition-transform hover:border-pprimary active:translate-y-[2px] active:shadow-none"
          >
            {val}
          </button>
        ))}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  4. BinaryBitsWidget — Interactive Bit-Flip Switches (8-4-2-1)             */
/* -------------------------------------------------------------------------- */

export function BinaryBitsWidget({
  step,
  bits,
  checked,
  isRu,
  pick,
  onChange,
}: {
  step: BinaryBitsStepSpec
  bits: (0 | 1)[]
  checked: WidgetEvaluationState
  isRu: boolean
  pick: (t: BilingualText) => string
  onChange: (next: (0 | 1)[]) => void
}) {
  const locked = checked === 'correct'
  const count = step.bitCount ?? 4
  const normalized: (0 | 1)[] = Array.from({ length: count }, (_, i) => bits[i] ?? 0)
  const decimalTotal = normalized.reduce<number>(
    (acc, bit, idx) => acc + (bit === 1 ? 2 ** (count - 1 - idx) : 0),
    0,
  )

  const flipBit = (idx: number) => {
    if (locked) return
    const next = [...normalized]
    const nextVal: 0 | 1 = next[idx] === 1 ? 0 : 1
    next[idx] = nextVal
    playSound(nextVal === 1 ? 'toggle-on' : 'toggle-off')
    haptics.impact('light')
    onChange(next)
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      {(step.showDecimalTotal ?? true) && (
        <div className="flex items-center gap-2 rounded-2xl bg-psurface px-5 py-2.5">
          <span className="text-[13px] font-bold text-pmuted">
            {isRu ? 'Десятичное:' : 'O‘nlik qiymat:'}
          </span>
          <span
            data-testid="binary-decimal-total"
            className={cn(
              'font-mono text-[24px] font-black',
              decimalTotal === step.targetDecimal ? 'text-[#29cc57]' : 'text-pprimary',
            )}
          >
            {decimalTotal}
          </span>
        </div>
      )}

      <div
        className="grid w-full max-w-[350px] gap-2.5 rounded-3xl border-2 border-pline bg-psurface p-4"
        style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
      >
        {normalized.map((bit, idx) => {
          const placeVal = 2 ** (count - 1 - idx)
          const on = bit === 1
          return (
            <button
              key={idx}
              type="button"
              disabled={locked}
              aria-pressed={on}
              aria-label={`bit-${placeVal}`}
              onClick={() => flipBit(idx)}
              className={cn(
                'flex flex-col items-center justify-center rounded-2xl border-2 py-3 transition-all active:translate-y-[2px]',
                on
                  ? checked === 'correct'
                    ? 'cursor-pointer border-[#29cc57] bg-[#29cc57] text-white shadow-[0_3px_0_#1ea846]'
                    : 'cursor-pointer border-pprimary bg-pprimary text-white shadow-[0_3px_0_#243fd6]'
                  : 'cursor-pointer border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)]',
              )}
            >
              <span className="font-mono text-[24px] font-black leading-none">{bit}</span>
              <span className={cn('mt-1.5 font-mono text-[11px] font-extrabold', on ? 'text-white/85' : 'text-pmuted')}>
                {placeVal}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  5. TokenWeightsWidget — LLM Next-Token Probability Predictor              */
/* -------------------------------------------------------------------------- */

export function TokenWeightsWidget({
  step,
  selectedId,
  checked,
  pick,
  onChange,
}: {
  step: TokenWeightsStepSpec
  selectedId: string | null
  checked: WidgetEvaluationState
  pick: (t: BilingualText) => string
  onChange: (nextId: string) => void
}) {
  const locked = checked === 'correct'
  const chosen = step.candidates.find((c) => c.id === selectedId)

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      {/* Prompt context strip */}
      <div className="flex w-full max-w-[360px] flex-wrap items-center justify-center gap-1.5 rounded-3xl border-2 border-pline bg-psurface px-4 py-4 font-display text-[17px] font-extrabold text-pfg">
        <span>{step.contextText}</span>
        <span className="rounded-xl bg-[rgb(var(--p-primary-rgb)/0.16)] px-2.5 py-0.5 text-pprimary">
          {chosen ? chosen.token : '___'}
        </span>
      </div>

      {/* Candidate next-token probability bars */}
      <div className="flex w-full max-w-[360px] flex-col gap-2">
        {step.candidates.map((cand) => {
          const selected = selectedId === cand.id
          return (
            <button
              key={cand.id}
              type="button"
              disabled={locked}
              aria-pressed={selected}
              onClick={() => {
                playSound('lightweight-choice')
                haptics.impact('light')
                onChange(cand.id)
              }}
              className={cn(
                'relative flex w-full cursor-pointer flex-col gap-1.5 overflow-hidden rounded-2xl border-2 px-4 py-3 text-left transition-all active:translate-y-[2px]',
                selected
                  ? checked === 'correct'
                    ? 'border-[#29cc57] bg-[#29cc57]/10 shadow-[0_3px_0_#29cc57]'
                    : checked === 'wrong'
                      ? 'border-[#f59e0b] bg-[#f59e0b]/10 shadow-[0_3px_0_#f59e0b]'
                      : 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.12)] shadow-[0_3px_0_var(--p-primary)]'
                  : 'border-pline bg-pcard shadow-[0_3px_0_var(--p-line)] hover:bg-psurface',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[15px] font-black text-pfg">{cand.token}</span>
                <span className="font-mono text-[13px] font-extrabold text-pprimary">
                  {cand.probability}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-psurface">
                <div
                  style={{ width: `${Math.max(2, Math.min(100, cand.probability))}%` }}
                  className={cn(
                    'h-full rounded-full',
                    selected ? 'bg-pprimary' : 'bg-[rgb(var(--p-primary-rgb)/0.5)]',
                  )}
                />
              </div>
              {cand.note && (
                <span className="text-[11.5px] font-semibold text-pmuted">{pick(cand.note)}</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  6. ShapeAreaWidget — Dynamic Geometry Area & Dimensions Lab               */
/* -------------------------------------------------------------------------- */

export function ShapeAreaWidget({
  step,
  dims,
  checked,
  isRu,
  pick,
  onChange,
}: {
  step: ShapeAreaStepSpec
  dims: { width: number; height: number }
  checked: WidgetEvaluationState
  isRu: boolean
  pick: (t: BilingualText) => string
  onChange: (next: { width: number; height: number }) => void
}) {
  const locked = checked === 'correct'
  const minD = step.minDim ?? 1
  const maxD = step.maxDim ?? 8
  const w = Math.max(minD, Math.min(maxD, dims.width))
  const h = Math.max(minD, Math.min(maxD, dims.height))
  const area = step.shape === 'triangle' ? (w * h) / 2 : w * h

  const unit = 22
  const svgW = w * unit
  const svgH = h * unit

  const setDim = (key: 'width' | 'height', val: number) => {
    if (locked) return
    const clamped = Math.max(minD, Math.min(maxD, val))
    playSound('assessment-click-option-1')
    haptics.impact('light')
    onChange({ ...dims, [key]: clamped })
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      {/* Dynamic SVG Geometry Stage */}
      <div
        className={cn(
          'flex min-h-[196px] w-full max-w-[340px] flex-col items-center justify-center gap-2 rounded-3xl border-2 bg-psurface p-4 transition-colors',
          checked === 'correct'
            ? 'border-[#29cc57]'
            : checked === 'wrong'
              ? 'border-[#f59e0b]'
              : 'border-pline',
        )}
      >
        <svg
          viewBox={`0 0 ${maxD * unit + 24} ${maxD * unit + 24}`}
          className="h-[156px] w-full max-w-[220px]"
          aria-hidden="true"
        >
          <g transform={`translate(${((maxD * unit + 24) - svgW) / 2}, ${((maxD * unit + 24) - svgH) / 2})`}>
            {step.shape === 'rectangle' ? (
              <rect
                x={0}
                y={0}
                width={svgW}
                height={svgH}
                rx={4}
                strokeWidth="3"
                className={
                  checked === 'correct'
                    ? 'fill-[#29cc57]/25 stroke-[#29cc57]'
                    : 'fill-[rgb(var(--p-primary-rgb)/0.2)] stroke-pprimary'
                }
              />
            ) : (
              <polygon
                points={`0,${svgH} ${svgW},${svgH} 0,0`}
                strokeWidth="3"
                strokeLinejoin="round"
                className={
                  checked === 'correct'
                    ? 'fill-[#29cc57]/25 stroke-[#29cc57]'
                    : 'fill-[rgb(var(--p-primary-rgb)/0.2)] stroke-pprimary'
                }
              />
            )}
          </g>
        </svg>

        <div className="flex items-center gap-3 font-mono text-[15px] font-black">
          <span className="text-pmuted">
            {w} × {h}
            {step.shape === 'triangle' ? ' ÷ 2' : ''} =
          </span>
          <span className={area === step.targetArea ? 'text-[#29cc57]' : 'text-pprimary'}>
            {area}
          </span>
        </div>
      </div>

      {/* Width & Height steppers */}
      <div className="grid w-full max-w-[340px] grid-cols-2 gap-3">
        <div className="flex items-center justify-between rounded-2xl border-2 border-pline bg-pcard px-3 py-2">
          <span className="text-[12.5px] font-extrabold text-pmuted">{isRu ? 'Ширина' : 'Eni'}</span>
          <div className="flex items-center gap-1.5">
            <button type="button" disabled={locked || w <= minD} aria-label="width -" onClick={() => setDim('width', w - 1)} className="grid size-8 cursor-pointer place-items-center rounded-xl bg-psurface font-mono text-[16px] font-black text-pfg disabled:opacity-40">−</button>
            <span className="w-5 text-center font-mono text-[15px] font-black text-pfg">{w}</span>
            <button type="button" disabled={locked || w >= maxD} aria-label="width +" onClick={() => setDim('width', w + 1)} className="grid size-8 cursor-pointer place-items-center rounded-xl bg-psurface font-mono text-[16px] font-black text-pprimary disabled:opacity-40">+</button>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border-2 border-pline bg-pcard px-3 py-2">
          <span className="text-[12.5px] font-extrabold text-pmuted">{isRu ? 'Высота' : 'Bo‘yi'}</span>
          <div className="flex items-center gap-1.5">
            <button type="button" disabled={locked || h <= minD} aria-label="height -" onClick={() => setDim('height', h - 1)} className="grid size-8 cursor-pointer place-items-center rounded-xl bg-psurface font-mono text-[16px] font-black text-pfg disabled:opacity-40">−</button>
            <span className="w-5 text-center font-mono text-[15px] font-black text-pfg">{h}</span>
            <button type="button" disabled={locked || h >= maxD} aria-label="height +" onClick={() => setDim('height', h + 1)} className="grid size-8 cursor-pointer place-items-center rounded-xl bg-psurface font-mono text-[16px] font-black text-pprimary disabled:opacity-40">+</button>
          </div>
        </div>
      </div>

      {!locked && (w !== (step.initialWidth ?? 2) || h !== (step.initialHeight ?? 2)) && (
        <button
          type="button"
          onClick={() => {
            playSound('skip')
            onChange({ width: step.initialWidth ?? 2, height: step.initialHeight ?? 2 })
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-bold text-pmuted hover:text-pfg"
        >
          <RotateCcw size={13} />
          <span>{isRu ? 'Сбросить' : 'Qaytarish'}</span>
        </button>
      )}
    </div>
  )
}
