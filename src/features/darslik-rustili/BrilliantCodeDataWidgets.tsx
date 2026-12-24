import { useState } from 'react'
import { StepForward, RotateCcw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react'
import { cn } from '../../shared/lib/cn'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import type { BilingualText, LessonAct } from './BrilliantInteractiveEngine'
import type { WidgetEvaluationState } from './BrilliantWidgetEngines'
import {
  BrilliantReadoutPill,
  BrilliantSliderRow,
  BrilliantStageCard,
  BrilliantTileButton,
} from './BrilliantWidgetPrimitives'

/* -------------------------------------------------------------------------- */
/*  Spec Types — Coding, Python, Pixel, Robot, Algorithms, ML & NN (7)        */
/* -------------------------------------------------------------------------- */

export interface PythonTracerStepSpec {
  kind: 'python_tracer'
  id: string
  act?: LessonAct
  prompt: BilingualText
  lines: readonly string[]
  trace: readonly { lineIndex: number; vars: Readonly<Record<string, string>>; output?: string }[]
  options: readonly { id: string; label: string }[]
  correctOptionId: string
  whyTitle: BilingualText
  why: BilingualText
}

export type PixelFilterId = 'original' | 'invert' | 'threshold' | 'red_only'

export interface PixelPusherStepSpec {
  kind: 'pixel_pusher'
  id: string
  act?: LessonAct
  prompt: BilingualText
  pixels: readonly { r: number; g: number; b: number }[]
  correctFilter: PixelFilterId
  whyTitle: BilingualText
  why: BilingualText
}

export type RobotDir = 'U' | 'R' | 'D' | 'L'

export interface RobotGridStepSpec {
  kind: 'robot_grid'
  id: string
  act?: LessonAct
  prompt: BilingualText
  size: number
  start: { r: number; c: number }
  goal: { r: number; c: number }
  walls: readonly { r: number; c: number }[]
  maxSteps?: number
  whyTitle: BilingualText
  why: BilingualText
}

export interface AlgorithmStepSpec {
  kind: 'algorithm_step'
  id: string
  act?: LessonAct
  prompt: BilingualText
  values: readonly number[]
  targetValue: number
  correctIndex: number
  whyTitle: BilingualText
  why: BilingualText
}

export interface RegressionFitterStepSpec {
  kind: 'regression_fitter'
  id: string
  act?: LessonAct
  prompt: BilingualText
  points: readonly { x: number; y: number }[]
  initialSlope?: number
  initialIntercept?: number
  maxMse: number
  whyTitle: BilingualText
  why: BilingualText
}

export interface ClusterCanvasStepSpec {
  kind: 'cluster_canvas'
  id: string
  act?: LessonAct
  prompt: BilingualText
  points: readonly { x: number; y: number; cluster: 0 | 1 }[]
  initialSplitX?: number
  correctMinX: number
  correctMaxX: number
  whyTitle: BilingualText
  why: BilingualText
}

export interface NeuralNetStepSpec {
  kind: 'neural_net'
  id: string
  act?: LessonAct
  prompt: BilingualText
  inputs: readonly [number, number]
  initialWeights?: readonly [number, number]
  bias?: number
  targetOutput: 0 | 1
  whyTitle: BilingualText
  why: BilingualText
}

/* -------------------------------------------------------------------------- */
/*  1. PythonTracerWidget — Step-by-Step Python Execution & Variable Memory   */
/* -------------------------------------------------------------------------- */

export function PythonTracerWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: PythonTracerStepSpec
  value: string | null
  onChange: (id: string) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const [stepIdx, setStepIdx] = useState(0)
  const snap = spec.trace[stepIdx] ?? spec.trace[0]

  return (
    <BrilliantStageCard checked={checked}>
      <div className="rounded-2xl bg-[#111827] p-3.5 font-mono text-[13px] text-slate-100 space-y-1 shadow-inner">
        {spec.lines.map((line, i) => (
          <div
            key={i}
            className={cn(
              'flex items-center gap-2.5 rounded-lg px-2.5 py-1 transition-colors',
              snap && snap.lineIndex === i ? 'bg-[#3557ff]/35 text-white font-bold ring-1 ring-[#5b78ff]' : '',
            )}
          >
            <span className="w-4 text-slate-500 select-none">{i + 1}</span>
            <span>{line}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2 rounded-2xl bg-pcard px-3 py-2.5">
        <div className="flex flex-wrap gap-1.5 font-mono text-xs">
          {snap &&
            Object.entries(snap.vars).map(([k, v]) => (
              <BrilliantReadoutPill key={k} tone="primary" className="py-0.5 text-xs">
                {k} = {v}
              </BrilliantReadoutPill>
            ))}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <BrilliantTileButton
            tone="solid"
            onClick={() => {
              playSound('click')
              setStepIdx((prev) => (prev + 1) % spec.trace.length)
            }}
            className="px-2.5 py-1.5 text-xs"
          >
            <StepForward className="h-3.5 w-3.5" />
            {lang === 'ru' ? 'Шаг' : 'Qadam'} {stepIdx + 1}/{spec.trace.length}
          </BrilliantTileButton>
          <BrilliantTileButton
            ariaLabel="Reset trace"
            onClick={() => setStepIdx(0)}
            className="p-1.5 text-pmuted"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </BrilliantTileButton>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {spec.options.map((opt) => (
          <BrilliantTileButton
            key={opt.id}
            active={value === opt.id}
            checked={checked}
            disabled={locked}
            onClick={() => {
              playSound('lightweight-choice')
              haptics.impact('light')
              onChange(opt.id)
            }}
            className="font-mono text-base"
          >
            {opt.label}
          </BrilliantTileButton>
        ))}
      </div>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  2. PixelPusherWidget — RGB Pixel Image Filter Playground                  */
/* -------------------------------------------------------------------------- */

function applyPixelFilter(px: { r: number; g: number; b: number }, filter: PixelFilterId) {
  if (filter === 'invert') return { r: 255 - px.r, g: 255 - px.g, b: 255 - px.b }
  if (filter === 'red_only') return { r: px.r, g: 0, b: 0 }
  if (filter === 'threshold') {
    const avg = (px.r + px.g + px.b) / 3
    const v = avg > 128 ? 255 : 20
    return { r: v, g: v, b: v }
  }
  return px
}

const PIXEL_FILTERS: readonly { id: PixelFilterId; labelUz: string; labelRu: string }[] = [
  { id: 'original', labelUz: 'Asl', labelRu: 'Оригинал' },
  { id: 'invert', labelUz: 'Inversiya', labelRu: 'Инверсия' },
  { id: 'red_only', labelUz: 'Faqat Qizil', labelRu: 'Только R' },
  { id: 'threshold', labelUz: 'Oq-Qora', labelRu: 'Порог Ч/Б' },
]

export function PixelPusherWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: PixelPusherStepSpec
  value: PixelFilterId
  onChange: (next: PixelFilterId) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const cols = Math.round(Math.sqrt(spec.pixels.length)) || 4

  return (
    <BrilliantStageCard checked={checked}>
      <div className="brilliant-canvas-well flex items-center justify-center gap-6 py-4">
        <div className="text-center">
          <div className="mb-1.5 text-[11px] font-extrabold uppercase text-pmuted">
            {lang === 'ru' ? 'Результат' : 'Natija'}
          </div>
          <div
            className="grid gap-1 rounded-2xl bg-psurface p-2 border-2 border-pline"
            style={{ gridTemplateColumns: `repeat(${cols}, 26px)` }}
          >
            {spec.pixels.map((p, i) => {
              const out = applyPixelFilter(p, value)
              return (
                <div
                  key={i}
                  className="h-[26px] w-[26px] rounded-md transition-colors duration-200"
                  style={{ backgroundColor: `rgb(${out.r}, ${out.g}, ${out.b})` }}
                />
              )
            })}
          </div>
        </div>

        <div className="text-center">
          <div className="mb-1.5 text-[11px] font-extrabold uppercase text-pprimary">
            {lang === 'ru' ? 'Цель' : 'Nishon'}
          </div>
          <div
            className="grid gap-1 rounded-2xl bg-psurface p-2 border-2 border-[rgb(var(--p-primary-rgb)/0.5)]"
            style={{ gridTemplateColumns: `repeat(${cols}, 26px)` }}
          >
            {spec.pixels.map((p, i) => {
              const out = applyPixelFilter(p, spec.correctFilter)
              return (
                <div
                  key={i}
                  className="h-[26px] w-[26px] rounded-md"
                  style={{ backgroundColor: `rgb(${out.r}, ${out.g}, ${out.b})` }}
                />
              )
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {PIXEL_FILTERS.map((f) => (
          <BrilliantTileButton
            key={f.id}
            active={value === f.id}
            checked={checked}
            disabled={locked}
            onClick={() => {
              playSound('lightweight-choice')
              haptics.impact('light')
              onChange(f.id)
            }}
          >
            {lang === 'ru' ? f.labelRu : f.labelUz}
          </BrilliantTileButton>
        ))}
      </div>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  3. RobotGridWidget — Visual Path Coding on a Grid Maze                    */
/* -------------------------------------------------------------------------- */

export function simulateRobotPath(
  spec: Pick<RobotGridStepSpec, 'size' | 'start' | 'goal' | 'walls'>,
  cmds: readonly RobotDir[],
) {
  let r = spec.start.r
  let c = spec.start.c
  const trail: { r: number; c: number }[] = [{ r, c }]
  const wallSet = new Set(spec.walls.map((w) => `${w.r}:${w.c}`))
  for (const d of cmds) {
    const nr = d === 'U' ? r - 1 : d === 'D' ? r + 1 : r
    const nc = d === 'L' ? c - 1 : d === 'R' ? c + 1 : c
    if (nr >= 0 && nr < spec.size && nc >= 0 && nc < spec.size && !wallSet.has(`${nr}:${nc}`)) {
      r = nr
      c = nc
      trail.push({ r, c })
    }
  }
  return { r, c, reached: r === spec.goal.r && c === spec.goal.c, trail }
}

const DIR_LABELS: Record<RobotDir, string> = { U: '↑', R: '→', D: '↓', L: '←' }

export function RobotGridWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: RobotGridStepSpec
  value: readonly RobotDir[]
  onChange: (next: RobotDir[]) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const maxSteps = spec.maxSteps ?? 8
  const sim = simulateRobotPath(spec, value)
  const wallSet = new Set(spec.walls.map((w) => `${w.r}:${w.c}`))

  const cell = 54
  const gap = 6
  const pad = 10
  const boardPx = pad * 2 + spec.size * cell + (spec.size - 1) * gap
  const cellXY = (r: number, c: number) => ({
    x: pad + c * (cell + gap),
    y: pad + r * (cell + gap),
  })
  const botPos = cellXY(sim.r, sim.c)
  const trailPts = sim.trail
    .map((pt) => {
      const p = cellXY(pt.r, pt.c)
      return `${p.x + cell / 2},${p.y + cell / 2}`
    })
    .join(' ')

  const pushCmd = (d: RobotDir) => {
    if (locked || value.length >= maxSteps) return
    playSound('click')
    haptics.impact('light')
    onChange([...value, d])
  }

  const removeAt = (idx: number) => {
    if (locked) return
    playSound('click')
    onChange(value.filter((_, i) => i !== idx))
  }

  return (
    <BrilliantStageCard checked={checked} className="space-y-3">
      {/* Frameless SVG Rover Maze Arena */}
      <svg viewBox={`0 0 ${boardPx} ${boardPx}`} className="mx-auto w-full max-w-[262px] block select-none overflow-visible">
        {/* Board base */}
        <rect x={2} y={2} width={boardPx - 4} height={boardPx - 4} rx={18} fill="rgba(116,145,255,0.07)" stroke="rgba(116,145,255,0.22)" strokeWidth={1.5} />

        {/* Grid tiles & 3D stone walls */}
        {Array.from({ length: spec.size * spec.size }, (_, idx) => {
          const r = Math.floor(idx / spec.size)
          const c = idx % spec.size
          const { x, y } = cellXY(r, c)
          const isWall = wallSet.has(`${r}:${c}`)
          const isGoal = spec.goal.r === r && spec.goal.c === c
          if (isWall) {
            return (
              <g key={idx}>
                <rect x={x} y={y + 4} width={cell} height={cell - 4} rx={12} fill="#1e293b" />
                <rect x={x} y={y} width={cell} height={cell - 4} rx={12} fill="#475569" stroke="#94a3b8" strokeWidth={1.8} />
                <line x1={x + 12} y1={y + 14} x2={x + cell - 12} y2={y + cell - 18} stroke="rgba(255,255,255,0.28)" strokeWidth={2.2} strokeLinecap="round" />
                <line x1={x + cell - 12} y1={y + 14} x2={x + 12} y2={y + cell - 18} stroke="rgba(255,255,255,0.28)" strokeWidth={2.2} strokeLinecap="round" />
              </g>
            )
          }
          if (isGoal) {
            return (
              <g key={idx}>
                <rect
                  x={x}
                  y={y}
                  width={cell}
                  height={cell}
                  rx={12}
                  fill="rgba(41,204,87,0.16)"
                  stroke="#29cc57"
                  strokeWidth={2}
                />
                {/* Flag icon */}
                <line x1={x + 20} y1={y + 14} x2={x + 20} y2={y + 41} stroke="#29cc57" strokeWidth={2.6} strokeLinecap="round" />
                <polygon points={`${x + 21},${y + 15} ${x + 39},${y + 22} ${x + 21},${y + 29}`} fill="#29cc57" />
              </g>
            )
          }
          return (
            <rect
              key={idx}
              x={x}
              y={y}
              width={cell}
              height={cell}
              rx={12}
              fill="rgba(148,163,184,0.08)"
              stroke="rgba(148,163,184,0.18)"
              strokeWidth={1.2}
            />
          )
        })}

        {/* Breadcrumb path trail */}
        {sim.trail.length > 1 && (
          <polyline
            points={trailPts}
            fill="none"
            stroke="#61c4b8"
            strokeWidth={3.2}
            strokeDasharray="5 5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Smoothly gliding 3D Rover Robot */}
        <g
          style={{
            transform: `translate(${botPos.x}px, ${botPos.y}px)`,
            transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Antenna */}
          <line x1={27} y1={6} x2={27} y2={13} stroke="#9bb1ff" strokeWidth={2.2} />
          <circle cx={27} cy={5} r={3.5} fill={sim.reached ? '#29cc57' : '#ffa95a'} />
          {/* Rover shadow + head */}
          <rect x={8} y={16} width={38} height={31} rx={11} fill="#243fd6" />
          <rect x={8} y={13} width={38} height={30} rx={11} fill="#3557ff" stroke="#9bb1ff" strokeWidth={1.4} />
          {/* Visor + glowing eyes */}
          <rect x={13} y={20} width={28} height={13} rx={6} fill="#141624" />
          <circle cx={21} cy={26.5} r={3} fill="#61c4b8" />
          <circle cx={33} cy={26.5} r={3} fill="#61c4b8" />
        </g>
      </svg>

      {/* Interactive Command Tape (tap any chip to delete it) */}
      <div className="flex min-h-[44px] flex-wrap items-center gap-1.5 rounded-2xl bg-[rgb(var(--p-surface-rgb)/0.7)] px-3 py-2">
        {value.length === 0 ? (
          <span className="text-xs font-semibold text-pmuted">
            {lang === 'ru' ? 'Добавьте шаги для робота…' : 'Robot uchun qadamlarni tanlang…'}
          </span>
        ) : (
          value.map((d, i) => (
            <button
              key={i}
              type="button"
              disabled={locked}
              onClick={() => removeAt(i)}
              className="cursor-pointer rounded-xl bg-[#3557ff] px-2.5 py-1 font-mono text-sm font-black text-white shadow-[0_2px_0_#243fd6] active:translate-y-[1px]"
            >
              {DIR_LABELS[d]}
            </button>
          ))
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {(
            [
              { d: 'L', Icon: ArrowLeft, uz: 'Chapga yurish', ru: 'Шаг влево' },
              { d: 'U', Icon: ArrowUp, uz: 'Tepaga yurish', ru: 'Шаг вверх' },
              { d: 'D', Icon: ArrowDown, uz: 'Pastga yurish', ru: 'Шаг вниз' },
              { d: 'R', Icon: ArrowRight, uz: 'O‘ngga yurish', ru: 'Шаг вправо' },
            ] as const
          ).map(({ d, Icon, uz, ru: ruLabel }) => (
            <BrilliantTileButton
              key={d}
              disabled={locked || value.length >= maxSteps}
              onClick={() => pushCmd(d)}
              ariaLabel={lang === 'ru' ? ruLabel : uz}
              className="grid min-h-[44px] min-w-[44px] place-items-center p-2.5"
            >
              <Icon className="h-4 w-4" />
            </BrilliantTileButton>
          ))}
        </div>
        <BrilliantTileButton
          disabled={locked || value.length === 0}
          onClick={() => {
            playSound('click')
            onChange([])
          }}
          className="min-h-[44px] px-3 py-2 text-xs text-pmuted"
        >
          <RotateCcw className="h-3.5 w-3.5" /> {lang === 'ru' ? 'Сброс' : 'Tozalash'}
        </BrilliantTileButton>
      </div>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  4. AlgorithmStepWidget — Binary Search / Sorting Step Visualizer          */
/* -------------------------------------------------------------------------- */

export function AlgorithmStepWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: AlgorithmStepSpec
  value: number | null
  onChange: (idx: number) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const maxVal = Math.max(...spec.values, 1)

  return (
    <BrilliantStageCard checked={checked}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-pmuted">
          {lang === 'ru' ? 'Ищем элемент:' : 'Qidirilayotgan qiymat:'}
        </span>
        <BrilliantReadoutPill tone="primary">target = {spec.targetValue}</BrilliantReadoutPill>
      </div>

      <div className="brilliant-canvas-well flex items-end justify-center gap-2 p-3.5 pt-6">
        {spec.values.map((v, idx) => {
          const active = value === idx
          const hPx = Math.max(28, Math.round((v / maxVal) * 92))
          return (
            <button
              key={idx}
              type="button"
              disabled={locked}
              onClick={() => {
                playSound('lightweight-choice')
                haptics.impact('light')
                onChange(idx)
              }}
              className="flex flex-1 cursor-pointer flex-col items-center gap-1.5 transition-transform active:translate-y-[2px]"
            >
              <span className="font-mono text-xs font-extrabold text-pfg">{v}</span>
              <div
                className={cn(
                  'w-full rounded-t-xl border-2 transition-all',
                  active
                    ? checked === 'correct'
                      ? 'border-[#1ea846] bg-[#29cc57] shadow-[0_3px_0_#1ea846]'
                      : 'border-[#243fd6] bg-pprimary shadow-[0_3px_0_#243fd6]'
                    : 'border-pline bg-psurface shadow-[0_3px_0_var(--p-line)]',
                )}
                style={{ height: `${hPx}px` }}
              />
              <span className="font-mono text-[10.5px] font-bold text-pmuted">[{idx}]</span>
            </button>
          )
        })}
      </div>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  5. RegressionFitterWidget — Scatter Plot + Live Residual Error Line       */
/* -------------------------------------------------------------------------- */

export interface RegressionValue {
  slope: number
  intercept: number
}

export function computeRegressionMse(
  points: readonly { x: number; y: number }[],
  val: RegressionValue,
): number {
  if (points.length === 0) return 0
  const sum = points.reduce((acc, p) => {
    const pred = val.slope * p.x + val.intercept
    return acc + (p.y - pred) ** 2
  }, 0)
  return sum / points.length
}

export function RegressionFitterWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: RegressionFitterStepSpec
  value: RegressionValue
  onChange: (next: RegressionValue) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const [activeHandle, setActiveHandle] = useState<'left' | 'right' | null>(null)
  const W = 336
  const H = 236
  const pad = 26
  const toX = (x: number) => pad + (x / 10) * (W - pad * 2)
  const toY = (y: number) => H - pad - (y / 12) * (H - pad * 2)

  const mse = computeRegressionMse(spec.points, value)
  const goodFit = mse <= spec.maxMse
  const lineColor = goodFit ? '#61c4b8' : '#7491ff'

  // Two draggable anchor points on the line at x1 = 1 and x2 = 9
  const yAt1 = value.slope * 1 + value.intercept
  const yAt9 = value.slope * 9 + value.intercept

  const updateFromHandle = (e: React.PointerEvent<SVGSVGElement>, which?: 'left' | 'right') => {
    const handle = which ?? activeHandle
    if (locked || !handle || e.buttons === 0) return
    const rect = e.currentTarget.getBoundingClientRect()
    const sy = ((e.clientY - rect.top) / rect.height) * H
    const rawY = ((H - pad - sy) / (H - pad * 2)) * 12
    const clampedY = Math.max(0.5, Math.min(11.5, Math.round(rawY * 2) / 2))

    const nextY1 = handle === 'left' ? clampedY : yAt1
    const nextY9 = handle === 'right' ? clampedY : yAt9
    const nextSlope = Number(((nextY9 - nextY1) / 8).toFixed(2))
    const nextIntercept = Number((nextY1 - nextSlope * 1).toFixed(2))
    if (nextSlope !== value.slope || nextIntercept !== value.intercept) {
      playSound('click')
      haptics.impact('light')
      onChange({ slope: nextSlope, intercept: nextIntercept })
    }
  }

  return (
    <BrilliantStageCard checked={checked} className="space-y-2">
      <div className="flex items-center justify-between gap-2 px-1">
        <BrilliantReadoutPill>
          y = {value.slope.toFixed(2)}x + {value.intercept.toFixed(1)}
        </BrilliantReadoutPill>
        <BrilliantReadoutPill tone={goodFit ? 'emerald' : 'amber'}>
          MSE = {mse.toFixed(2)}
        </BrilliantReadoutPill>
      </div>

      {/* Frameless 1:1 Direct-Drag Regression Canvas (drag either handle on the line!) */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onPointerDown={(e) => {
          if (locked) return
          const rect = e.currentTarget.getBoundingClientRect()
          const sx = ((e.clientX - rect.left) / rect.width) * W
          const chosen: 'left' | 'right' = Math.abs(sx - toX(1)) <= Math.abs(sx - toX(9)) ? 'left' : 'right'
          setActiveHandle(chosen)
          e.currentTarget.setPointerCapture(e.pointerId)
          updateFromHandle(e, chosen)
        }}
        onPointerMove={(e) => updateFromHandle(e)}
        onPointerUp={() => setActiveHandle(null)}
        onPointerCancel={() => setActiveHandle(null)}
        className="w-full block touch-none select-none overflow-visible"
      >
        {/* Brilliant 1px subtle grid + 1.5px axes */}
        {[2, 4, 6, 8, 10].map((gx) => (
          <line key={`gx-${gx}`} x1={toX(gx)} y1={pad} x2={toX(gx)} y2={H - pad} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.15)]" strokeWidth={1} />
        ))}
        {[2, 4, 6, 8, 10].map((gy) => (
          <line key={`gy-${gy}`} x1={pad} y1={toY(gy)} x2={W - pad} y2={toY(gy)} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.15)]" strokeWidth={1} />
        ))}
        <line x1={pad} y1={H - pad} x2={W - pad} y2={H - pad} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.8)]" strokeWidth={1.6} />
        <line x1={pad} y1={pad} x2={pad} y2={H - pad} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.8)]" strokeWidth={1.6} />

        {/* Residual error bars (#ff8871 Brilliant Coral) */}
        {spec.points.map((p, i) => {
          const predY = value.slope * p.x + value.intercept
          return (
            <line
              key={`r-${i}`}
              x1={toX(p.x)}
              y1={toY(p.y)}
              x2={toX(p.x)}
              y2={toY(predY)}
              stroke="#ff8871"
              strokeWidth={2.2}
              strokeDasharray="4 3"
            />
          )
        })}

        {/* Fitted regression line */}
        <line
          x1={toX(0)}
          y1={toY(value.intercept)}
          x2={toX(10)}
          y2={toY(value.slope * 10 + value.intercept)}
          stroke={lineColor}
          strokeWidth={3.2}
          strokeLinecap="round"
        />

        {/* Scatter data points */}
        {spec.points.map((p, i) => (
          <circle key={i} cx={toX(p.x)} cy={toY(p.y)} r={5.5} fill="#ffa95a" stroke="#ffffff" strokeWidth={1.8} />
        ))}

        {/* Two glowing direct-drag handles on the line */}
        {(
          [
            { x: 1, y: yAt1 },
            { x: 9, y: yAt9 },
          ] as const
        ).map((h, idx) => (
          <g key={idx} className={locked ? 'cursor-default' : 'cursor-ns-resize'}>
            <circle cx={toX(h.x)} cy={toY(h.y)} r={17} fill={lineColor} fillOpacity={0.22} />
            <circle cx={toX(h.x)} cy={toY(h.y)} r={8} fill="#ffffff" stroke={lineColor} strokeWidth={3} />
          </g>
        ))}

        <text x={W / 2} y={H - 4} textAnchor="middle" fontSize={10.5} fill="currentColor" className="text-pmuted font-semibold">
          {lang === 'ru' ? 'Тяните левую и правую точки прямой вверх/вниз' : 'Chiziqning chap va o‘ng nuqtalarini yuqori/pastga suring'}
        </text>
      </svg>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  6. ClusterCanvasWidget — Decision Boundary & Cluster Separator            */
/* -------------------------------------------------------------------------- */

export function ClusterCanvasWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: ClusterCanvasStepSpec
  value: number
  onChange: (splitX: number) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const W = 280
  const H = 170
  const pad = 20
  const toX = (x: number) => pad + (x / 10) * (W - pad * 2)
  const toY = (y: number) => H - pad - (y / 10) * (H - pad * 2)
  const splitPx = toX(value)

  return (
    <BrilliantStageCard checked={checked}>
      <div className="brilliant-canvas-well">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full block">
          <rect x={0} y={0} width={splitPx} height={H} fill="rgba(53,87,255,0.10)" />
          <rect x={splitPx} y={0} width={W - splitPx} height={H} fill="rgba(245,158,11,0.10)" />
          <line x1={splitPx} y1={0} x2={splitPx} y2={H} stroke="#3557ff" strokeWidth={2.8} strokeDasharray="6 4" />

          {spec.points.map((p, i) => (
            <circle
              key={i}
              cx={toX(p.x)}
              cy={toY(p.y)}
              r={6.5}
              fill={p.cluster === 0 ? '#3557ff' : '#f59e0b'}
              stroke="#fff"
              strokeWidth={2}
            />
          ))}
        </svg>
      </div>

      <BrilliantSliderRow
        label={lang === 'ru' ? 'Граница' : 'Chegara'}
        value={value}
        displayValue={value.toFixed(1)}
        min={1}
        max={9}
        step={0.5}
        disabled={locked}
        onChange={(v) => {
          playSound('click')
          onChange(v)
        }}
      />
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  7. NeuralNetWidget — Interactive Perceptron Weights & Activation          */
/* -------------------------------------------------------------------------- */

export function evaluatePerceptron(
  inputs: readonly [number, number],
  weights: readonly [number, number],
  bias = 0,
): { sum: number; output: 0 | 1 } {
  const sum = inputs[0] * weights[0] + inputs[1] * weights[1] + bias
  return { sum, output: sum >= 1 ? 1 : 0 }
}

export function NeuralNetWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: NeuralNetStepSpec
  value: readonly [number, number]
  onChange: (next: [number, number]) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const { sum, output } = evaluatePerceptron(spec.inputs, value, spec.bias ?? 0)

  const setWeight = (idx: 0 | 1, val: number) => {
    if (locked) return
    playSound('click')
    const next: [number, number] = [value[0], value[1]]
    next[idx] = val
    onChange(next)
  }

  return (
    <BrilliantStageCard checked={checked}>
      <div className="brilliant-canvas-well">
        <svg viewBox="0 0 280 130" className="w-full block">
          <line
            x1={56}
            y1={36}
            x2={212}
            y2={65}
            stroke={value[0] >= 0 ? '#3557ff' : '#ef4444'}
            strokeWidth={Math.max(1.8, Math.abs(value[0]) * 2.6)}
            strokeLinecap="round"
          />
          <line
            x1={56}
            y1={94}
            x2={212}
            y2={65}
            stroke={value[1] >= 0 ? '#3557ff' : '#ef4444'}
            strokeWidth={Math.max(1.8, Math.abs(value[1]) * 2.6)}
            strokeLinecap="round"
          />

          <text x={128} y={40} fontSize={11.5} fontWeight={800} fill="#9bb1ff">w₁={value[0]}</text>
          <text x={128} y={96} fontSize={11.5} fontWeight={800} fill="#9bb1ff">w₂={value[1]}</text>

          <circle cx={46} cy={36} r={19} fill="#334155" stroke="#94a3b8" strokeWidth={1.6} />
          <text x={46} y={40} textAnchor="middle" fill="#fff" fontSize={12} fontWeight={700}>x₁={spec.inputs[0]}</text>
          <circle cx={46} cy={94} r={19} fill="#334155" stroke="#94a3b8" strokeWidth={1.6} />
          <text x={46} y={98} textAnchor="middle" fill="#fff" fontSize={12} fontWeight={700}>x₂={spec.inputs[1]}</text>

          <circle
            cx={224}
            cy={65}
            r={25}
            fill={output === 1 ? '#29cc57' : '#64748b'}
            stroke="#fff"
            strokeWidth={2.5}
          />
          <text x={224} y={63} textAnchor="middle" fill="#fff" fontSize={11} fontWeight={800}>
            Σ={sum.toFixed(1)}
          </text>
          <text x={224} y={76} textAnchor="middle" fill="#fff" fontSize={10} fontWeight={700}>
            out={output}
          </text>
        </svg>
      </div>

      <div className="space-y-2">
        <BrilliantSliderRow label="w₁" value={value[0]} min={-2} max={2} step={0.5} disabled={locked} onChange={(v) => setWeight(0, v)} />
        <BrilliantSliderRow label="w₂" value={value[1]} min={-2} max={2} step={0.5} disabled={locked} onChange={(v) => setWeight(1, v)} />
      </div>
      <p className="text-center text-[11.5px] font-semibold text-pmuted">
        {lang === 'ru'
          ? 'Активация: если Σ ≥ 1.0 → выход 1, иначе 0'
          : 'Aktivatsiya: agar Σ ≥ 1.0 → chiqish 1, aks holda 0'}
      </p>
    </BrilliantStageCard>
  )
}
