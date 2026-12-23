import {
  RotateCw,
  FlipHorizontal2,
  FlipVertical2,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
} from 'lucide-react'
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
/*  Spec Types — Calculus, Functions, Trig, Polar, Complex & Geometry (7)     */
/* -------------------------------------------------------------------------- */

export interface FunctionCurveStepSpec {
  kind: 'function_curve'
  id: string
  act?: LessonAct
  prompt: BilingualText
  targetA: number
  targetB: number
  targetC: number
  initialA?: number
  initialB?: number
  initialC?: number
  whyTitle: BilingualText
  why: BilingualText
}

export interface DerivativeTangentStepSpec {
  kind: 'derivative_tangent'
  id: string
  act?: LessonAct
  prompt: BilingualText
  a: number
  b: number
  c: number
  minX?: number
  maxX?: number
  initialX?: number
  correctX: number
  tolerance?: number
  whyTitle: BilingualText
  why: BilingualText
}

export interface IntegralRiemannStepSpec {
  kind: 'integral_riemann'
  id: string
  act?: LessonAct
  prompt: BilingualText
  a: number
  b: number
  c: number
  xStart: number
  xEnd: number
  minRects?: number
  maxRects?: number
  initialRects?: number
  targetRects: number
  rule?: 'left' | 'mid' | 'right'
  whyTitle: BilingualText
  why: BilingualText
}

export interface UnitCircleTrigStepSpec {
  kind: 'unit_circle_trig'
  id: string
  act?: LessonAct
  prompt: BilingualText
  stepDeg?: number
  initialDeg?: number
  correctDeg: number
  wave?: 'sin' | 'cos'
  whyTitle: BilingualText
  why: BilingualText
}

export interface PolarPlaneStepSpec {
  kind: 'polar_plane'
  id: string
  act?: LessonAct
  prompt: BilingualText
  maxR?: number
  angleStepDeg?: number
  initialR?: number
  initialDeg?: number
  correctR: number
  correctDeg: number
  whyTitle: BilingualText
  why: BilingualText
}

export interface ComplexPlaneStepSpec {
  kind: 'complex_plane'
  id: string
  act?: LessonAct
  prompt: BilingualText
  initialRe: number
  initialIm: number
  correctRe: number
  correctIm: number
  range?: number
  whyTitle: BilingualText
  why: BilingualText
}

export interface GeometryTransformStepSpec {
  kind: 'geometry_transform'
  id: string
  act?: LessonAct
  prompt: BilingualText
  initialPoints: readonly { x: number; y: number }[]
  targetPoints: readonly { x: number; y: number }[]
  whyTitle: BilingualText
  why: BilingualText
}

/* -------------------------------------------------------------------------- */
/*  1. FunctionCurveWidget — Live y = ax² + bx + c Curve Fitter               */
/* -------------------------------------------------------------------------- */

export interface FunctionCurveValue {
  a: number
  b: number
  c: number
}

export function FunctionCurveWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: FunctionCurveStepSpec
  value: FunctionCurveValue
  onChange: (next: FunctionCurveValue) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const W = 280
  const H = 196
  const xMin = -4
  const xMax = 4
  const yMin = -4
  const yMax = 6

  const toX = (x: number) => ((x - xMin) / (xMax - xMin)) * W
  const toY = (y: number) => H - ((y - yMin) / (yMax - yMin)) * H

  const buildPath = (a: number, b: number, c: number) => {
    const pts: string[] = []
    for (let i = 0; i <= 64; i++) {
      const x = xMin + (i / 64) * (xMax - xMin)
      const y = a * x * x + b * x + c
      const clampedY = Math.max(yMin - 1, Math.min(yMax + 1, y))
      pts.push(`${i === 0 ? 'M' : 'L'}${toX(x).toFixed(1)},${toY(clampedY).toFixed(1)}`)
    }
    return pts.join(' ')
  }

  const update = (key: keyof FunctionCurveValue, val: number) => {
    if (locked) return
    playSound('click')
    onChange({ ...value, [key]: val })
  }

  const fmtTerm = (coef: number, suffix: string, first = false) => {
    if (coef === 0) return ''
    const sign = coef > 0 ? (first ? '' : ' + ') : first ? '-' : ' - '
    const abs = Math.abs(coef)
    const num = abs === 1 && suffix ? '' : String(abs)
    return `${sign}${num}${suffix}`
  }

  const rhs =
    `${fmtTerm(value.a, 'x²', true)}${fmtTerm(value.b, 'x', value.a === 0)}${fmtTerm(value.c, '', value.a === 0 && value.b === 0)}` ||
    '0'
  const formula = `y = ${rhs}`

  return (
    <BrilliantStageCard checked={checked}>
      <div className="flex items-center justify-between gap-2">
        <BrilliantReadoutPill tone="primary">{formula}</BrilliantReadoutPill>
        <span className="text-[11.5px] font-bold text-pmuted">
          {lang === 'ru' ? 'Пунктир = цель' : 'Chiziqcha = nishon'}
        </span>
      </div>

      <div className="brilliant-canvas-well">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full block">
          {Array.from({ length: 9 }, (_, i) => xMin + i).map((gx) => (
            <line
              key={`gx-${gx}`}
              x1={toX(gx)}
              y1={0}
              x2={toX(gx)}
              y2={H}
              stroke="currentColor"
              className={gx === 0 ? 'text-[rgb(var(--p-muted-rgb)/0.6)]' : 'text-[rgb(var(--p-line-rgb)/0.45)]'}
              strokeWidth={gx === 0 ? 1.6 : 0.9}
            />
          ))}
          {Array.from({ length: 11 }, (_, i) => yMin + i).map((gy) => (
            <line
              key={`gy-${gy}`}
              x1={0}
              y1={toY(gy)}
              x2={W}
              y2={toY(gy)}
              stroke="currentColor"
              className={gy === 0 ? 'text-[rgb(var(--p-muted-rgb)/0.6)]' : 'text-[rgb(var(--p-line-rgb)/0.45)]'}
              strokeWidth={gy === 0 ? 1.6 : 0.9}
            />
          ))}
          <path
            d={buildPath(spec.targetA, spec.targetB, spec.targetC)}
            fill="none"
            stroke="#94a3b8"
            strokeWidth={2.5}
            strokeDasharray="6 5"
          />
          <path
            d={buildPath(value.a, value.b, value.c)}
            fill="none"
            stroke={checked === 'correct' ? '#29cc57' : checked === 'wrong' ? '#f59e0b' : '#3557ff'}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="space-y-2">
        <BrilliantSliderRow label="a (x²)" value={value.a} min={-2} max={2} step={0.5} disabled={locked} onChange={(v) => update('a', v)} />
        <BrilliantSliderRow label="b (x)" value={value.b} min={-3} max={3} step={1} disabled={locked} onChange={(v) => update('b', v)} />
        <BrilliantSliderRow label="c" value={value.c} min={-3} max={4} step={1} disabled={locked} onChange={(v) => update('c', v)} />
      </div>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  2. DerivativeTangentWidget — Interactive Slope & Tangent Line             */
/* -------------------------------------------------------------------------- */

export function DerivativeTangentWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: DerivativeTangentStepSpec
  value: number
  onChange: (nextX: number) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const minX = spec.minX ?? -3
  const maxX = spec.maxX ?? 3
  const f = (x: number) => spec.a * x * x + spec.b * x + spec.c
  const df = (x: number) => 2 * spec.a * x + spec.b

  const W = 340
  const H = 264
  const padX = 28
  const padY = 22
  const yMin = -2.5
  const yMax = 4.5
  const toX = (x: number) => padX + ((x - minX) / (maxX - minX)) * (W - padX * 2)
  const toY = (y: number) => H - padY - ((y - yMin) / (yMax - yMin)) * (H - padY * 2)

  const pts: string[] = []
  for (let i = 0; i <= 64; i++) {
    const x = minX + (i / 64) * (maxX - minX)
    pts.push(`${i === 0 ? 'M' : 'L'}${toX(x).toFixed(1)},${toY(Math.max(yMin - 0.5, Math.min(yMax + 0.5, f(x)))).toFixed(1)}`)
  }

  const slope = df(value)
  const y0 = f(value)
  const isFlat = Math.abs(slope) < 0.05
  const tx1 = value - 1.35
  const tx2 = value + 1.35
  const ty1 = y0 + slope * (tx1 - value)
  const ty2 = y0 + slope * (tx2 - value)
  // Exact Brilliant.org Visualizing Change (aroc-1) colors: #7491ff curve + #ffa95a tangent
  const curveColor = '#7491ff'
  const tangentColor = checked === 'correct' || isFlat ? '#61c4b8' : '#ffa95a'

  const handleDrag = (e: React.PointerEvent<SVGSVGElement>) => {
    if (locked || e.buttons === 0) return
    const rect = e.currentTarget.getBoundingClientRect()
    const svgX = ((e.clientX - rect.left) / rect.width) * W
    const rawX = minX + ((svgX - padX) / (W - padX * 2)) * (maxX - minX)
    const snapped = Math.round(rawX * 2) / 2
    const clamped = Math.max(minX, Math.min(maxX, snapped))
    if (clamped !== value) {
      playSound('click')
      haptics.impact('light')
      onChange(clamped)
    }
  }

  return (
    <BrilliantStageCard checked={checked} className="space-y-2">
      <div className="flex items-center justify-between gap-2 px-1">
        <BrilliantReadoutPill>({value.toFixed(1)}, {y0.toFixed(1)})</BrilliantReadoutPill>
        <BrilliantReadoutPill tone={isFlat ? 'emerald' : 'amber'}>
          {lang === 'ru' ? 'Наклон' : 'Og‘ish'} f&apos;(x) = {slope.toFixed(1)}
        </BrilliantReadoutPill>
      </div>

      {/* Frameless 1:1 Brilliant Visualizing Change SVG Graph (no redundant slider bar) */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        onPointerDown={(e) => {
          if (locked) return
          e.currentTarget.setPointerCapture(e.pointerId)
          handleDrag(e)
        }}
        onPointerMove={handleDrag}
        className="w-full block touch-none select-none overflow-visible"
      >
        {/* Exact Brilliant 1px grid (0.2 opacity) + 1.5px axes */}
        {[-2, -1, 0, 1, 2].map((gx) => (
          <g key={gx}>
            <line
              x1={toX(gx)}
              y1={padY}
              x2={toX(gx)}
              y2={H - padY}
              stroke="currentColor"
              className={gx === 0 ? 'text-pfg' : 'text-[rgb(var(--p-fg-rgb)/0.2)]'}
              strokeWidth={gx === 0 ? 1.5 : 1}
            />
            {gx !== 0 && (
              <text x={toX(gx)} y={toY(0) + 16} textAnchor="middle" fontSize={11} fill="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.7)] font-semibold">
                {gx}
              </text>
            )}
          </g>
        ))}
        {[-2, -1, 0, 1, 2, 3, 4].map((gy) => (
          <g key={gy}>
            <line
              x1={padX}
              y1={toY(gy)}
              x2={W - padX}
              y2={toY(gy)}
              stroke="currentColor"
              className={gy === 0 ? 'text-pfg' : 'text-[rgb(var(--p-fg-rgb)/0.2)]'}
              strokeWidth={gy === 0 ? 1.5 : 1}
            />
            {gy !== 0 && gy % 2 === 0 && (
              <text x={toX(0) - 10} y={toY(gy) + 4} textAnchor="end" fontSize={10.5} fill="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.7)] font-semibold">
                {gy}
              </text>
            )}
          </g>
        ))}

        {/* Dashed guide lines (Brilliant 1.2px 0.6 opacity) */}
        <line
          x1={toX(value)}
          y1={toY(y0)}
          x2={toX(value)}
          y2={toY(0)}
          stroke="currentColor"
          className="text-[rgb(var(--p-fg-rgb)/0.6)]"
          strokeWidth={1.2}
          strokeDasharray="4 4"
        />

        {/* Parabola curve (#7491ff 2.5px) */}
        <path d={pts.join(' ')} fill="none" stroke={curveColor} strokeWidth={2.8} strokeLinecap="round" />

        {/* Tangent line (#ffa95a 2.5px) */}
        <line
          x1={toX(tx1)}
          y1={toY(ty1)}
          x2={toX(tx2)}
          y2={toY(ty2)}
          stroke={tangentColor}
          strokeWidth={2.8}
          strokeLinecap="round"
        />

        {/* Draggable Brilliant point on curve */}
        <g className={locked ? 'cursor-default' : 'cursor-grab'}>
          <circle cx={toX(value)} cy={toY(y0)} r={20} fill={tangentColor} fillOpacity={0.2} />
          <circle cx={toX(value)} cy={toY(y0)} r={8.5} fill={tangentColor} stroke="#ffffff" strokeWidth={2.5} />
        </g>

        <text x={W / 2} y={H - 3} textAnchor="middle" fontSize={11} fill="currentColor" className="text-pmuted font-semibold">
          {lang === 'ru' ? 'Перетащите точку вдоль кривой' : 'Nuqtani egri chiziq bo‘ylab suring'}
        </text>
      </svg>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  3. IntegralRiemannWidget — Area Under Curve & Riemann Rectangles          */
/* -------------------------------------------------------------------------- */

export function IntegralRiemannWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: IntegralRiemannStepSpec
  value: number
  onChange: (rects: number) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const minR = spec.minRects ?? 2
  const maxR = spec.maxRects ?? 12
  const rule = spec.rule ?? 'left'
  const f = (x: number) => spec.a * x * x + spec.b * x + spec.c

  const W = 280
  const H = 185
  const padX = 24
  const padY = 18
  const maxY = Math.max(4, f(spec.xStart), f(spec.xEnd), f((spec.xStart + spec.xEnd) / 2)) + 1

  const toX = (x: number) => padX + ((x - spec.xStart) / (spec.xEnd - spec.xStart)) * (W - padX * 2)
  const toY = (y: number) => H - padY - (y / maxY) * (H - padY * 2)

  const dx = (spec.xEnd - spec.xStart) / value
  let approxArea = 0
  const rects = Array.from({ length: value }, (_, i) => {
    const x0 = spec.xStart + i * dx
    const sampleX = rule === 'left' ? x0 : rule === 'right' ? x0 + dx : x0 + dx / 2
    const hVal = Math.max(0, f(sampleX))
    approxArea += hVal * dx
    return { x0, x1: x0 + dx, hVal }
  })

  const curvePts: string[] = []
  for (let i = 0; i <= 50; i++) {
    const x = spec.xStart + (i / 50) * (spec.xEnd - spec.xStart)
    curvePts.push(`${i === 0 ? 'M' : 'L'}${toX(x).toFixed(1)},${toY(Math.max(0, f(x))).toFixed(1)}`)
  }

  return (
    <BrilliantStageCard checked={checked}>
      <div className="flex items-center justify-between gap-2">
        <BrilliantReadoutPill>
          n = {value} {lang === 'ru' ? 'прямоуг.' : 'ustuncha'}
        </BrilliantReadoutPill>
        <BrilliantReadoutPill tone="primary">
          {lang === 'ru' ? 'Площадь' : 'Yuza'} ≈ {approxArea.toFixed(2)}
        </BrilliantReadoutPill>
      </div>

      <div className="brilliant-canvas-well">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full block">
          <line x1={padX} y1={toY(0)} x2={W - padX} y2={toY(0)} stroke="currentColor" className="text-[rgb(var(--p-muted-rgb)/0.6)]" strokeWidth={1.5} />
          {rects.map((r, idx) => (
            <rect
              key={idx}
              x={toX(r.x0)}
              y={toY(r.hVal)}
              width={Math.max(1, toX(r.x1) - toX(r.x0) - 1.5)}
              height={Math.max(0, toY(0) - toY(r.hVal))}
              rx={3}
              fill={checked === 'correct' ? 'rgba(41,204,87,0.28)' : 'rgba(53,87,255,0.24)'}
              stroke={checked === 'correct' ? '#29cc57' : '#3557ff'}
              strokeWidth={1.5}
            />
          ))}
          <path d={curvePts.join(' ')} fill="none" stroke="#f59e0b" strokeWidth={3} strokeLinecap="round" />
        </svg>
      </div>

      <BrilliantSliderRow
        label="n"
        value={value}
        min={minR}
        max={maxR}
        step={1}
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
/*  4. UnitCircleTrigWidget — Unit Circle + Live Sin/Cos Wave Sync            */
/* -------------------------------------------------------------------------- */

export function UnitCircleTrigWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: UnitCircleTrigStepSpec
  value: number
  onChange: (deg: number) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const step = spec.stepDeg ?? 30
  const wave = spec.wave ?? 'sin'
  const rad = (value * Math.PI) / 180
  const cosV = Math.cos(rad)
  const sinV = Math.sin(rad)

  const cx = 82
  const cy = 92
  const r = 58
  const px = cx + cosV * r
  const py = cy - sinV * r

  // Angle wedge sector path
  const arcR = 22
  const ax = cx + Math.cos(rad) * arcR
  const ay = cy - Math.sin(rad) * arcR
  const largeArc = value > 180 ? 1 : 0
  const wedgePath =
    value > 0
      ? `M ${cx} ${cy} L ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ax.toFixed(1)} ${ay.toFixed(1)} Z`
      : ''

  const waveX0 = 166
  const waveW = 152
  const wavePts: string[] = []
  for (let d = 0; d <= 360; d += 10) {
    const rd = (d * Math.PI) / 180
    const yv = wave === 'sin' ? Math.sin(rd) : Math.cos(rd)
    wavePts.push(`${d === 0 ? 'M' : 'L'}${(waveX0 + (d / 360) * waveW).toFixed(1)},${(cy - yv * r).toFixed(1)}`)
  }
  const activeWaveX = waveX0 + ((value % 360) / 360) * waveW
  const activeWaveY = cy - (wave === 'sin' ? sinV : cosV) * r

  const handleCircleDrag = (e: React.PointerEvent<SVGSVGElement>) => {
    if (locked || e.buttons === 0) return
    const rect = e.currentTarget.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) / rect.width) * 332
    const sy = ((e.clientY - rect.top) / rect.height) * 184
    if (sx > 158) return // drag only on circle half
    let deg = (Math.atan2(cy - sy, sx - cx) * 180) / Math.PI
    if (deg < 0) deg += 360
    const snapped = (Math.round(deg / step) * step) % 360
    if (snapped !== value) {
      playSound('click')
      haptics.impact('light')
      onChange(snapped)
    }
  }

  return (
    <BrilliantStageCard checked={checked} className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-1.5 px-1">
        <BrilliantReadoutPill>θ = {value}°</BrilliantReadoutPill>
        <BrilliantReadoutPill tone="emerald">sin = {sinV.toFixed(2)}</BrilliantReadoutPill>
        <BrilliantReadoutPill tone="amber">cos = {cosV.toFixed(2)}</BrilliantReadoutPill>
      </div>

      {/* Exact Brilliant.org Periodic Phenomena palette: #61c4b8 mint wave + #ff8871 coral handle + 0.2 grid */}
      <svg
        viewBox="0 0 340 218"
        onPointerDown={(e) => {
          if (locked) return
          e.currentTarget.setPointerCapture(e.pointerId)
          handleCircleDrag(e)
        }}
        onPointerMove={handleCircleDrag}
        className="w-full block touch-none select-none overflow-visible"
      >
        {/* Circle axes & degree markers */}
        <line x1={cx - r - 14} y1={cy} x2={cx + r + 14} y2={cy} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.7)]" strokeWidth={1.5} />
        <line x1={cx} y1={cy - r - 14} x2={cx} y2={cy + r + 14} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.7)]" strokeWidth={1.5} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.35)]" strokeWidth={1.8} />
        <text x={cx + r + 5} y={cy - 4} fontSize={10} fill="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.7)] font-semibold">0°</text>
        <text x={cx - 8} y={cy - r - 7} fontSize={10} fill="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.7)] font-semibold">90°</text>

        {/* Filled angle wedge */}
        {wedgePath && <path d={wedgePath} fill="rgba(97,196,184,0.22)" stroke="#61c4b8" strokeWidth={1.4} />}

        {/* Cosine horizontal + Sine vertical projections */}
        <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#ffa95a" strokeWidth={2.6} strokeLinecap="round" />
        <line x1={px} y1={py} x2={px} y2={cy} stroke="#61c4b8" strokeWidth={3} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke="#ff8871" strokeWidth={2.5} strokeLinecap="round" />

        {/* Wave grid + exact Brilliant Mint-Teal #61c4b8 (2.5px) sine curve */}
        <line x1={waveX0} y1={cy - r} x2={waveX0 + waveW} y2={cy - r} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.2)]" strokeWidth={1} />
        <line x1={waveX0} y1={cy + r} x2={waveX0 + waveW} y2={cy + r} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.2)]" strokeWidth={1} />
        <line x1={waveX0} y1={cy} x2={waveX0 + waveW} y2={cy} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.75)]" strokeWidth={1.5} />
        <line x1={waveX0} y1={cy - r - 8} x2={waveX0} y2={cy + r + 8} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.75)]" strokeWidth={1.5} />
        <path d={wavePts.join(' ')} fill="none" stroke="#61c4b8" strokeWidth={2.6} strokeLinecap="round" />

        {/* Horizontal dashed sync line (Brilliant 1.2px white) */}
        <line x1={px} y1={py} x2={activeWaveX} y2={activeWaveY} stroke="currentColor" className="text-[rgb(var(--p-fg-rgb)/0.6)]" strokeWidth={1.2} strokeDasharray="4 4" />
        <circle cx={activeWaveX} cy={activeWaveY} r={11} fill="rgba(255,136,113,0.25)" />
        <circle cx={activeWaveX} cy={activeWaveY} r={5.5} fill="#ff8871" stroke="#ffffff" strokeWidth={2} />

        {/* Draggable Brilliant Coral #ff8871 handle on circle */}
        <g className={locked ? 'cursor-default' : 'cursor-grab'}>
          <circle cx={px} cy={py} r={19} fill="rgba(255,136,113,0.24)" />
          <circle cx={px} cy={py} r={8.5} fill="#ff8871" stroke="#ffffff" strokeWidth={2.5} />
        </g>

        <text x={170} y={208} textAnchor="middle" fontSize={11} fill="currentColor" className="text-pmuted font-semibold">
          {lang === 'ru' ? 'Вращайте коралловую точку по окружности' : 'Nuqtani aylana bo‘ylab barmoq bilan aylantiring'}
        </text>
      </svg>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  5. PolarPlaneWidget — Radial (r, θ) Coordinate Picker                     */
/* -------------------------------------------------------------------------- */

export interface PolarPlaneValue {
  r: number
  deg: number
}

export function PolarPlaneWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: PolarPlaneStepSpec
  value: PolarPlaneValue
  onChange: (next: PolarPlaneValue) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const maxR = spec.maxR ?? 4
  const stepDeg = spec.angleStepDeg ?? 45
  const cx = 110
  const cy = 105
  const ringGap = 21
  const rad = (value.deg * Math.PI) / 180
  const px = cx + Math.cos(rad) * value.r * ringGap
  const py = cy - Math.sin(rad) * value.r * ringGap

  return (
    <BrilliantStageCard checked={checked}>
      <div className="flex items-center justify-between gap-2">
        <BrilliantReadoutPill tone="primary">
          (r, θ) = ({value.r}, {value.deg}°)
        </BrilliantReadoutPill>
        <span className="text-[11.5px] font-bold text-pmuted">
          {lang === 'ru' ? 'Полярная сетка' : 'Polyar to‘r'}
        </span>
      </div>

      <div className="brilliant-canvas-well flex justify-center py-1">
        <svg viewBox="0 0 220 210" className="w-full max-w-[236px] block">
          {Array.from({ length: maxR }, (_, i) => i + 1).map((ring) => (
            <g key={ring}>
              <circle
                cx={cx}
                cy={cy}
                r={ring * ringGap}
                fill="none"
                stroke="currentColor"
                className="text-[rgb(var(--p-line-rgb)/0.8)]"
                strokeWidth={1.1}
              />
              <text x={cx + ring * ringGap - 4} y={cy + 11} fontSize={8.5} fill="currentColor" className="text-pmuted font-bold">
                {ring}
              </text>
            </g>
          ))}
          {Array.from({ length: Math.floor(360 / stepDeg) }, (_, i) => i * stepDeg).map((deg) => {
            const a = (deg * Math.PI) / 180
            return (
              <line
                key={deg}
                x1={cx}
                y1={cy}
                x2={cx + Math.cos(a) * maxR * ringGap}
                y2={cy - Math.sin(a) * maxR * ringGap}
                stroke="currentColor"
                className="text-[rgb(var(--p-line-rgb)/0.6)]"
                strokeWidth={1}
              />
            )
          })}
          <text x={cx + maxR * ringGap + 6} y={cy + 3} fontSize={9} fill="currentColor" className="text-pmuted font-bold">0°</text>
          <text x={cx - 8} y={cy - maxR * ringGap - 5} fontSize={9} fill="currentColor" className="text-pmuted font-bold">90°</text>
          <text x={cx - maxR * ringGap - 22} y={cy + 3} fontSize={9} fill="currentColor" className="text-pmuted font-bold">180°</text>
          <text x={cx - 10} y={cy + maxR * ringGap + 12} fontSize={9} fill="currentColor" className="text-pmuted font-bold">270°</text>
          <line x1={cx} y1={cy} x2={px} y2={py} stroke="#5b78ff" strokeWidth={3} strokeLinecap="round" />
          <circle
            cx={px}
            cy={py}
            r={7}
            fill={checked === 'correct' ? '#29cc57' : checked === 'wrong' ? '#f59e0b' : '#3557ff'}
            stroke="#fff"
            strokeWidth={2.5}
          />
        </svg>
      </div>

      <div className="space-y-2">
        <BrilliantSliderRow
          label="r"
          value={value.r}
          min={1}
          max={maxR}
          step={1}
          disabled={locked}
          onChange={(rVal) => {
            playSound('click')
            onChange({ ...value, r: rVal })
          }}
        />
        <BrilliantSliderRow
          label="θ"
          value={value.deg}
          displayValue={`${value.deg}°`}
          min={0}
          max={360 - stepDeg}
          step={stepDeg}
          disabled={locked}
          onChange={(degVal) => {
            playSound('click')
            onChange({ ...value, deg: degVal })
          }}
        />
      </div>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  6. ComplexPlaneWidget — Argand Plane (Re / Im) with ×i Rotation           */
/* -------------------------------------------------------------------------- */

export interface ComplexPlaneValue {
  re: number
  im: number
}

export function ComplexPlaneWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: ComplexPlaneStepSpec
  value: ComplexPlaneValue
  onChange: (next: ComplexPlaneValue) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const range = spec.range ?? 4
  const size = 210
  const pad = 22
  const step = (size - pad * 2) / (range * 2)
  const toX = (re: number) => size / 2 + re * step
  const toY = (im: number) => size / 2 - im * step

  const rotateByI = () => {
    if (locked) return
    playSound('click')
    haptics.impact('light')
    onChange({ re: -value.im, im: value.re })
  }

  const conjugate = () => {
    if (locked) return
    playSound('click')
    haptics.impact('light')
    onChange({ re: value.re, im: -value.im })
  }

  const label = `${value.re} ${value.im >= 0 ? '+' : '-'} ${Math.abs(value.im)}i`

  return (
    <BrilliantStageCard checked={checked}>
      <div className="flex items-center justify-between gap-2">
        <BrilliantReadoutPill tone="primary">z = {label}</BrilliantReadoutPill>
        <div className="flex gap-2">
          <BrilliantTileButton disabled={locked} onClick={rotateByI} className="px-3 py-1.5 text-xs">
            <RotateCw className="h-3.5 w-3.5" /> × i
          </BrilliantTileButton>
          <BrilliantTileButton disabled={locked} onClick={conjugate} className="px-3 py-1.5 text-xs">
            z̄ ({lang === 'ru' ? 'сопр.' : 'qo‘shma'})
          </BrilliantTileButton>
        </div>
      </div>

      <div className="brilliant-canvas-well flex justify-center py-1">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[230px] block">
          <line x1={pad} y1={size / 2} x2={size - pad} y2={size / 2} stroke="currentColor" className="text-[rgb(var(--p-muted-rgb)/0.6)]" strokeWidth={1.4} />
          <line x1={size / 2} y1={pad} x2={size / 2} y2={size - pad} stroke="currentColor" className="text-[rgb(var(--p-muted-rgb)/0.6)]" strokeWidth={1.4} />
          <text x={size - 16} y={size / 2 - 6} fontSize={10} fill="currentColor" className="text-pmuted font-bold">Re</text>
          <text x={size / 2 + 6} y={16} fontSize={10} fill="currentColor" className="text-pmuted font-bold">Im</text>

          <line
            x1={toX(0)}
            y1={toY(0)}
            x2={toX(spec.initialRe)}
            y2={toY(spec.initialIm)}
            stroke="#94a3b8"
            strokeWidth={2}
            strokeDasharray="4 3"
          />
          <line
            x1={toX(0)}
            y1={toY(0)}
            x2={toX(value.re)}
            y2={toY(value.im)}
            stroke={checked === 'correct' ? '#29cc57' : checked === 'wrong' ? '#f59e0b' : '#3557ff'}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
          <circle
            cx={toX(value.re)}
            cy={toY(value.im)}
            r={6.5}
            fill={checked === 'correct' ? '#29cc57' : checked === 'wrong' ? '#f59e0b' : '#3557ff'}
            stroke="#fff"
            strokeWidth={2.2}
          />
        </svg>
      </div>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  7. GeometryTransformWidget — Translate / Rotate / Reflect 2D Shape        */
/* -------------------------------------------------------------------------- */

export type TransformPoint = { x: number; y: number }

export function GeometryTransformWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: GeometryTransformStepSpec
  value: readonly TransformPoint[]
  onChange: (pts: TransformPoint[]) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const range = 4
  const size = 210
  const pad = 18
  const step = (size - pad * 2) / (range * 2)
  const toX = (x: number) => size / 2 + x * step
  const toY = (y: number) => size / 2 - y * step

  const clampPts = (pts: TransformPoint[]) =>
    pts.every((p) => p.x >= -range && p.x <= range && p.y >= -range && p.y <= range)

  const apply = (fn: (p: TransformPoint) => TransformPoint) => {
    if (locked) return
    const next = value.map(fn)
    if (!clampPts(next)) return
    playSound('click')
    haptics.impact('light')
    onChange(next)
  }

  const ptsToPoly = (pts: readonly TransformPoint[]) =>
    pts.map((p) => `${toX(p.x).toFixed(1)},${toY(p.y).toFixed(1)}`).join(' ')

  return (
    <BrilliantStageCard checked={checked}>
      <div className="brilliant-canvas-well flex justify-center py-1">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[230px] block">
          {Array.from({ length: range * 2 + 1 }, (_, i) => -range + i).map((n) => (
            <g key={n}>
              <line
                x1={toX(n)}
                y1={pad}
                x2={toX(n)}
                y2={size - pad}
                stroke="currentColor"
                className={n === 0 ? 'text-[rgb(var(--p-muted-rgb)/0.6)]' : 'text-[rgb(var(--p-line-rgb)/0.45)]'}
                strokeWidth={n === 0 ? 1.5 : 0.8}
              />
              <line
                x1={pad}
                y1={toY(n)}
                x2={size - pad}
                y2={toY(n)}
                stroke="currentColor"
                className={n === 0 ? 'text-[rgb(var(--p-muted-rgb)/0.6)]' : 'text-[rgb(var(--p-line-rgb)/0.45)]'}
                strokeWidth={n === 0 ? 1.5 : 0.8}
              />
            </g>
          ))}

          <polygon
            points={ptsToPoly(spec.targetPoints)}
            fill="rgba(148,163,184,0.18)"
            stroke="#94a3b8"
            strokeWidth={2}
            strokeDasharray="5 4"
          />
          <polygon
            points={ptsToPoly(value)}
            fill={checked === 'correct' ? 'rgba(41,204,87,0.28)' : 'rgba(53,87,255,0.28)'}
            stroke={checked === 'correct' ? '#29cc57' : checked === 'wrong' ? '#f59e0b' : '#3557ff'}
            strokeWidth={2.8}
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <BrilliantTileButton disabled={locked} ariaLabel="Move left" onClick={() => apply((p) => ({ x: p.x - 1, y: p.y }))} className="p-2.5">
          <ArrowLeft className="h-4 w-4" />
        </BrilliantTileButton>
        <BrilliantTileButton disabled={locked} ariaLabel="Move up" onClick={() => apply((p) => ({ x: p.x, y: p.y + 1 }))} className="p-2.5">
          <ArrowUp className="h-4 w-4" />
        </BrilliantTileButton>
        <BrilliantTileButton disabled={locked} ariaLabel="Move down" onClick={() => apply((p) => ({ x: p.x, y: p.y - 1 }))} className="p-2.5">
          <ArrowDown className="h-4 w-4" />
        </BrilliantTileButton>
        <BrilliantTileButton disabled={locked} ariaLabel="Move right" onClick={() => apply((p) => ({ x: p.x + 1, y: p.y }))} className="p-2.5">
          <ArrowRight className="h-4 w-4" />
        </BrilliantTileButton>
        <BrilliantTileButton disabled={locked} onClick={() => apply((p) => ({ x: p.y, y: -p.x }))} className="px-3 py-2 text-xs">
          <RotateCw className="h-3.5 w-3.5" /> 90°
        </BrilliantTileButton>
        <BrilliantTileButton disabled={locked} onClick={() => apply((p) => ({ x: -p.x, y: p.y }))} className="px-3 py-2 text-xs">
          <FlipHorizontal2 className="h-3.5 w-3.5" /> Y
        </BrilliantTileButton>
        <BrilliantTileButton disabled={locked} onClick={() => apply((p) => ({ x: p.x, y: -p.y }))} className="px-3 py-2 text-xs">
          <FlipVertical2 className="h-3.5 w-3.5" /> X
        </BrilliantTileButton>
        <BrilliantTileButton
          disabled={locked}
          ariaLabel={lang === 'ru' ? 'Сброс' : 'Qaytarish'}
          onClick={() => {
            playSound('click')
            onChange(spec.initialPoints.map((p) => ({ ...p })))
          }}
          className="p-2.5 text-pmuted"
        >
          <RotateCcw className="h-4 w-4" />
        </BrilliantTileButton>
      </div>
    </BrilliantStageCard>
  )
}
