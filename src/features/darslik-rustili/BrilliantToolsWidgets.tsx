import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Eraser, Trash2, CheckCircle2 } from 'lucide-react'
import { cn } from '../../shared/lib/cn'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import type { BilingualText, LessonAct } from './BrilliantInteractiveEngine'
import type { WidgetEvaluationState } from './BrilliantWidgetEngines'
import {
  BrilliantReadoutPill,
  BrilliantStageCard,
  BrilliantTileButton,
} from './BrilliantWidgetPrimitives'

/* -------------------------------------------------------------------------- */
/*  Spec Types — Stats, Bayes Tree, Truth Table, Steppable & Scratchpad (5)   */
/* -------------------------------------------------------------------------- */

export interface HistogramBoxStepSpec {
  kind: 'histogram_box'
  id: string
  act?: LessonAct
  prompt: BilingualText
  bins: readonly { label: string; count: number }[]
  correctBinIndex: number
  whyTitle: BilingualText
  why: BilingualText
}

export interface ProbabilityTreeStepSpec {
  kind: 'probability_tree'
  id: string
  act?: LessonAct
  prompt: BilingualText
  rootLabel: BilingualText
  branches: readonly {
    id: string
    label: BilingualText
    probA: string
    subLabel: BilingualText
    probB: string
    jointLabel: string
  }[]
  correctBranchId: string
  whyTitle: BilingualText
  why: BilingualText
}

export interface TruthTableStepSpec {
  kind: 'truth_table'
  id: string
  act?: LessonAct
  prompt: BilingualText
  headers: readonly string[]
  rows: readonly { inputs: readonly boolean[]; expected: boolean }[]
  whyTitle: BilingualText
  why: BilingualText
}

export interface SteppableExplanationStepSpec {
  kind: 'steppable_explanation'
  id: string
  act?: LessonAct
  prompt: BilingualText
  frames: readonly {
    badge: BilingualText
    title: BilingualText
    body: BilingualText
    formula?: string
  }[]
  whyTitle: BilingualText
  why: BilingualText
}

export interface ScratchpadCanvasStepSpec {
  kind: 'scratchpad_canvas'
  id: string
  act?: LessonAct
  prompt: BilingualText
  hintLabel?: BilingualText
  options: readonly { id: string; label: string }[]
  correctOptionId: string
  whyTitle: BilingualText
  why: BilingualText
}

/* -------------------------------------------------------------------------- */
/*  1. HistogramBoxWidget — Distribution & Median Bin Selector                */
/* -------------------------------------------------------------------------- */

export function HistogramBoxWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: HistogramBoxStepSpec
  value: number | null
  onChange: (idx: number) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const maxC = Math.max(...spec.bins.map((b) => b.count), 1)
  const total = spec.bins.reduce((s, b) => s + b.count, 0)

  return (
    <BrilliantStageCard checked={checked}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-pmuted">
          {lang === 'ru' ? 'Гистограмма распределения' : 'Taqsimot gistogrammasi'}
        </span>
        <BrilliantReadoutPill>N = {total}</BrilliantReadoutPill>
      </div>

      <div className="brilliant-canvas-well flex items-end gap-2.5 p-3.5 pt-6">
        {spec.bins.map((b, i) => {
          const active = value === i
          const hPx = Math.max(22, Math.round((b.count / maxC) * 100))
          return (
            <button
              key={i}
              type="button"
              disabled={locked}
              onClick={() => {
                playSound('lightweight-choice')
                haptics.impact('light')
                onChange(i)
              }}
              className="flex flex-1 cursor-pointer flex-col items-center gap-1.5 transition-transform active:translate-y-[2px]"
            >
              <span className="font-mono text-xs font-extrabold text-pfg">{b.count}</span>
              <div
                className={cn(
                  'w-full rounded-t-xl border-2 transition-all',
                  active
                    ? checked === 'correct'
                      ? 'border-[#1ea846] bg-[#29cc57] shadow-[0_3px_0_#1ea846]'
                      : 'border-[#243fd6] bg-pprimary shadow-[0_3px_0_#243fd6]'
                    : 'border-sky-500/40 bg-sky-500/35 shadow-[0_3px_0_rgba(14,165,233,0.3)]',
                )}
                style={{ height: `${hPx}px` }}
              />
              <span className="text-[10.5px] font-extrabold text-pmuted">{b.label}</span>
            </button>
          )
        })}
      </div>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  2. ProbabilityTreeWidget — Conditional / Bayes Branch Selector            */
/* -------------------------------------------------------------------------- */

export function ProbabilityTreeWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: ProbabilityTreeStepSpec
  value: string | null
  onChange: (branchId: string) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const count = spec.branches.length
  const rowH = 62
  const svgH = Math.max(186, count * rowH + 16)
  const rootY = svgH / 2

  return (
    <BrilliantStageCard checked={checked}>
      <div className="brilliant-canvas-well p-2.5">
        <svg viewBox={`0 0 320 ${svgH}`} className="w-full block">
          {/* Root node */}
          <rect x={8} y={rootY - 18} width={66} height={36} rx={12} fill="#3557ff" />
          <text x={41} y={rootY + 4} textAnchor="middle" fill="#ffffff" fontSize={10.5} fontWeight={800}>
            {lang === 'ru' ? 'Старт' : 'Boshlanish'}
          </text>

          {spec.branches.map((br, idx) => {
            const y = 38 + idx * rowH
            const active = value === br.id
            const stroke = active
              ? checked === 'correct'
                ? '#29cc57'
                : checked === 'wrong'
                  ? '#f59e0b'
                  : '#5b78ff'
              : '#64748b'

            return (
              <g
                key={br.id}
                onClick={() => {
                  if (locked) return
                  playSound('lightweight-choice')
                  haptics.impact('light')
                  onChange(br.id)
                }}
                className={locked ? 'cursor-default' : 'cursor-pointer'}
              >
                {/* Branch 1: root -> stage A */}
                <path
                  d={`M 74 ${rootY} C 96 ${rootY}, 98 ${y}, 118 ${y}`}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={active ? 3 : 2}
                  strokeOpacity={active ? 1 : 0.55}
                />
                <text x={96} y={(rootY + y) / 2 - 4} textAnchor="middle" fill={active ? '#9bb1ff' : '#94a3b8'} fontSize={9.5} fontWeight={800}>
                  {br.probA}
                </text>

                {/* Stage A pill */}
                <rect
                  x={118}
                  y={y - 14}
                  width={62}
                  height={28}
                  rx={9}
                  fill={active ? 'rgba(91,120,255,0.22)' : 'rgba(148,163,184,0.14)'}
                  stroke={stroke}
                  strokeWidth={active ? 1.8 : 1.1}
                />
                <text x={149} y={y + 4} textAnchor="middle" fill="currentColor" className="text-pfg" fontSize={10} fontWeight={700}>
                  {br.label[lang]}
                </text>

                {/* Branch 2: stage A -> leaf */}
                <line
                  x1={180}
                  y1={y}
                  x2={236}
                  y2={y}
                  stroke={stroke}
                  strokeWidth={active ? 3 : 2}
                  strokeOpacity={active ? 1 : 0.55}
                />
                <text x={208} y={y - 6} textAnchor="middle" fill={active ? '#9bb1ff' : '#94a3b8'} fontSize={9.5} fontWeight={800}>
                  {br.probB}
                </text>
                <text x={208} y={y + 13} textAnchor="middle" fill="currentColor" className="text-pmuted" fontSize={8.5} fontWeight={600}>
                  {br.subLabel[lang]}
                </text>

                {/* Leaf probability node */}
                <rect
                  x={238}
                  y={y - 17}
                  width={74}
                  height={34}
                  rx={12}
                  fill={
                    active
                      ? checked === 'correct'
                        ? '#29cc57'
                        : checked === 'wrong'
                          ? '#f59e0b'
                          : '#3557ff'
                      : 'rgba(148,163,184,0.16)'
                  }
                  stroke={stroke}
                  strokeWidth={active ? 2 : 1.2}
                />
                <text
                  x={275}
                  y={y + 5}
                  textAnchor="middle"
                  fill={active ? '#ffffff' : 'currentColor'}
                  className={active ? '' : 'text-pfg'}
                  fontSize={12.5}
                  fontWeight={900}
                >
                  {br.jointLabel}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Compact single-row leaf selector buttons */}
      <div className="grid grid-cols-3 gap-2">
        {spec.branches.map((br) => (
          <BrilliantTileButton
            key={br.id}
            active={value === br.id}
            checked={checked}
            disabled={locked}
            onClick={() => {
              playSound('lightweight-choice')
              haptics.impact('light')
              onChange(br.id)
            }}
            className="flex-col gap-0.5 px-2 py-2"
          >
            <span className="font-mono text-sm font-black">{br.jointLabel}</span>
            <span className="text-[10px] font-bold opacity-80 truncate max-w-full">
              {br.label[lang]}
            </span>
          </BrilliantTileButton>
        ))}
      </div>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  3. TruthTableWidget — Interactive Boolean / Deduction Grid                */
/* -------------------------------------------------------------------------- */

export function TruthTableWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: TruthTableStepSpec
  value: readonly (boolean | null)[]
  onChange: (next: (boolean | null)[]) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'

  const toggleRow = (idx: number) => {
    if (locked) return
    const cur = value[idx]
    const nextVal = cur === null ? true : !cur
    playSound(nextVal ? 'toggle-on' : 'toggle-off')
    haptics.impact('light')
    const next = [...value]
    next[idx] = nextVal
    onChange(next)
  }

  return (
    <BrilliantStageCard checked={checked}>
      <div className="brilliant-canvas-well p-3 overflow-x-auto">
        <table className="w-full border-collapse text-center text-xs">
          <thead>
            <tr className="border-b-2 border-pline text-pmuted">
              {spec.headers.map((h, i) => (
                <th key={i} className="pb-2.5 font-mono text-[12.5px] font-extrabold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-pline/60">
            {spec.rows.map((row, rIdx) => {
              const cell = value[rIdx] ?? null
              return (
                <tr key={rIdx}>
                  {row.inputs.map((inp, cIdx) => (
                    <td key={cIdx} className="py-2.5 font-mono text-sm font-black text-pfg">
                      {inp ? 'T' : 'F'}
                    </td>
                  ))}
                  <td className="py-2">
                    <button
                      type="button"
                      disabled={locked}
                      onClick={() => toggleRow(rIdx)}
                      className={cn(
                        'brilliant-tile-btn min-w-[60px] px-3 py-1.5 font-mono text-sm font-black',
                        cell === null
                          ? 'border-dashed text-pmuted'
                          : cell
                            ? 'border-[#29cc57] bg-[#29cc57]/15 text-[#159942] shadow-[0_3px_0_#29cc57]'
                            : 'border-[#ef4444] bg-[#ef4444]/15 text-[#dc2626] shadow-[0_3px_0_#ef4444]',
                      )}
                    >
                      {cell === null ? '?' : cell ? 'T' : 'F'}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="text-center text-[11.5px] font-semibold text-pmuted">
        {lang === 'ru' ? 'Нажмите на ячейку: ? → T → F' : 'Katakni bosing: ? → T (Rost) → F (Yolg‘on)'}
      </p>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  4. SteppableExplanationWidget — Brilliant Multi-Step Visual Walkthrough   */
/* -------------------------------------------------------------------------- */

export function SteppableExplanationWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: SteppableExplanationStepSpec
  value: number
  onChange: (stepIdx: number) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const idx = Math.max(0, Math.min(spec.frames.length - 1, value))
  const frame = spec.frames[idx]
  const isLast = idx === spec.frames.length - 1

  const go = (delta: number) => {
    if (locked) return
    const next = Math.max(0, Math.min(spec.frames.length - 1, idx + delta))
    if (next !== idx) {
      playSound('click')
      haptics.impact('light')
      onChange(next)
    }
  }

  return (
    <BrilliantStageCard checked={checked}>
      <div className="flex items-center justify-between gap-2">
        <BrilliantReadoutPill tone="primary">{frame.badge[lang]}</BrilliantReadoutPill>
        <BrilliantReadoutPill>
          {idx + 1} / {spec.frames.length}
        </BrilliantReadoutPill>
      </div>

      <div className="brilliant-canvas-well p-4 space-y-2.5">
        <h4 className="font-display text-[16px] font-extrabold text-pfg">{frame.title[lang]}</h4>
        <p className="text-[13.5px] font-medium leading-relaxed text-pmuted">{frame.body[lang]}</p>
        {frame.formula && (
          <div className="rounded-2xl bg-psurface px-3.5 py-2.5 text-center font-mono text-base font-black text-pprimary border border-pline">
            {frame.formula}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <BrilliantTileButton disabled={locked || idx === 0} onClick={() => go(-1)} className="px-3.5 py-2 text-xs">
          <ChevronLeft className="h-4 w-4" /> {lang === 'ru' ? 'Назад' : 'Orqaga'}
        </BrilliantTileButton>

        <div className="flex items-center gap-1.5">
          {spec.frames.map((_, i) => (
            <span
              key={i}
              className={cn(
                'h-2.5 rounded-full transition-all',
                i === idx ? 'w-6 bg-pprimary' : i < idx ? 'w-2.5 bg-[#29cc57]' : 'w-2.5 bg-pline',
              )}
            />
          ))}
        </div>

        <BrilliantTileButton
          tone={isLast ? undefined : 'solid'}
          active={isLast}
          disabled={locked || isLast}
          onClick={() => go(1)}
          className="px-3.5 py-2 text-xs"
        >
          {isLast ? (
            <>
              <CheckCircle2 className="h-4 w-4" /> {lang === 'ru' ? 'Готово' : 'Tayyor'}
            </>
          ) : (
            <>
              {lang === 'ru' ? 'Далее' : 'Keyingi'} <ChevronRight className="h-4 w-4" />
            </>
          )}
        </BrilliantTileButton>
      </div>
    </BrilliantStageCard>
  )
}

/* -------------------------------------------------------------------------- */
/*  5. ScratchpadCanvasWidget — Freehand Touch/Pointer Drawing + Answer       */
/* -------------------------------------------------------------------------- */

const INK_COLORS = ['#3557ff', '#29cc57', '#ef4444', '#18181b'] as const

export function ScratchpadCanvasWidget({
  spec,
  value,
  onChange,
  lang,
  checked,
}: {
  spec: ScratchpadCanvasStepSpec
  value: string | null
  onChange: (optId: string) => void
  lang: 'uz' | 'ru'
  checked: WidgetEvaluationState
}) {
  const locked = checked === 'correct'
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const drawingRef = useRef(false)
  const [color, setColor] = useState<string>(INK_COLORS[0])
  const [erasing, setErasing] = useState(false)

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    }
  }

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    canvas.setPointerCapture(e.pointerId)
    drawingRef.current = true
    const pt = getPoint(e)
    ctx.beginPath()
    ctx.moveTo(pt.x, pt.y)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const pt = getPoint(e)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = erasing ? 14 : 3.2
    ctx.globalCompositeOperation = erasing ? 'destination-out' : 'source-over'
    ctx.strokeStyle = color
    ctx.lineTo(pt.x, pt.y)
    ctx.stroke()
  }

  const onPointerUp = () => {
    drawingRef.current = false
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    playSound('click')
  }

  return (
    <BrilliantStageCard checked={checked}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {INK_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setErasing(false)
                setColor(c)
              }}
              aria-label={`Color ${c}`}
              className={cn(
                'h-7 w-7 cursor-pointer rounded-full border-2 transition-transform',
                !erasing && color === c ? 'scale-110 border-pfg shadow-sm' : 'border-transparent',
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <BrilliantTileButton
            active={erasing}
            onClick={() => setErasing((prev) => !prev)}
            className="p-2"
          >
            <Eraser className="h-4 w-4" />
          </BrilliantTileButton>
          <BrilliantTileButton
            ariaLabel="Clear scratchpad"
            onClick={clearCanvas}
            className="p-2 text-pmuted"
          >
            <Trash2 className="h-4 w-4" />
          </BrilliantTileButton>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={320}
        height={144}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="brilliant-canvas-well w-full touch-none cursor-crosshair block"
      />
      {spec.hintLabel && (
        <p className="text-center text-[11.5px] font-semibold text-pmuted">{spec.hintLabel[lang]}</p>
      )}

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
