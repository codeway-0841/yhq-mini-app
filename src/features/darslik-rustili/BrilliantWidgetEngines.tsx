import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, RotateCcw, Volume2 } from 'lucide-react'
import { cn } from '../../shared/lib/cn'
import { speak } from '../../shared/lib/speech'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import { BrilliantClueRow } from './BrilliantPhase1Shell'
import type { BilingualText, LessonAct } from './BrilliantInteractiveEngine'

export {
  ChoiceCardsWidget,
  KeypadInputWidget,
  GraphNodesWidget,
  CodeBlocksWidget,
  BalanceScaleWidget,
  type ChoiceCardsStepSpec,
  type KeypadInputStepSpec,
  type GraphNodesStepSpec,
  type CodeBlocksStepSpec,
  type BalanceScaleStepSpec,
} from './BrilliantSiteWidgets'

export {
  CoordinatePlaneWidget,
  FractionBarWidget,
  VennDiagramWidget,
  LogicCircuitWidget,
  BarChartWidget,
  AngleDialWidget,
  EquationBuilderWidget,
  evaluateLogicCircuit,
  type CoordinatePlaneStepSpec,
  type FractionBarStepSpec,
  type VennDiagramStepSpec,
  type VennRegionId,
  type LogicCircuitStepSpec,
  type LogicGateKind,
  type BarChartStepSpec,
  type AngleDialStepSpec,
  type EquationBuilderStepSpec,
} from './BrilliantStemWidgets'

export {
  ProbabilitySimWidget,
  VectorPlaneWidget,
  MatrixInputWidget,
  BinaryBitsWidget,
  TokenWeightsWidget,
  ShapeAreaWidget,
  type ProbabilitySimStepSpec,
  type VectorPlaneStepSpec,
  type MatrixInputStepSpec,
  type BinaryBitsStepSpec,
  type TokenWeightsStepSpec,
  type ShapeAreaStepSpec,
} from './BrilliantCourseWidgets'

export {
  FunctionCurveWidget,
  DerivativeTangentWidget,
  IntegralRiemannWidget,
  UnitCircleTrigWidget,
  PolarPlaneWidget,
  ComplexPlaneWidget,
  GeometryTransformWidget,
  type FunctionCurveStepSpec,
  type FunctionCurveValue,
  type DerivativeTangentStepSpec,
  type IntegralRiemannStepSpec,
  type UnitCircleTrigStepSpec,
  type PolarPlaneStepSpec,
  type PolarPlaneValue,
  type ComplexPlaneStepSpec,
  type ComplexPlaneValue,
  type GeometryTransformStepSpec,
  type TransformPoint,
} from './BrilliantCalculusWidgets'

export {
  AnalogCircuitWidget,
  MechanicsLabWidget,
  SpacetimeDiagramWidget,
  QuantumCircuitWidget,
  HashChainWidget,
  ShapeRearrangeWidget,
  simulateQubitProbOne,
  type AnalogCircuitStepSpec,
  type MechanicsLabStepSpec,
  type SpacetimeDiagramStepSpec,
  type QuantumCircuitStepSpec,
  type QuantumGate,
  type HashChainStepSpec,
  type ShapeRearrangeStepSpec,
  type ShapeRearrangeValue,
} from './BrilliantPhysicsWidgets'

export {
  PythonTracerWidget,
  PixelPusherWidget,
  RobotGridWidget,
  AlgorithmStepWidget,
  RegressionFitterWidget,
  ClusterCanvasWidget,
  NeuralNetWidget,
  simulateRobotPath,
  computeRegressionMse,
  evaluatePerceptron,
  type PythonTracerStepSpec,
  type PixelPusherStepSpec,
  type PixelFilterId,
  type RobotGridStepSpec,
  type RobotDir,
  type AlgorithmStepSpec,
  type RegressionFitterStepSpec,
  type RegressionValue,
  type ClusterCanvasStepSpec,
  type NeuralNetStepSpec,
} from './BrilliantCodeDataWidgets'

export {
  HistogramBoxWidget,
  ProbabilityTreeWidget,
  TruthTableWidget,
  SteppableExplanationWidget,
  ScratchpadCanvasWidget,
  type HistogramBoxStepSpec,
  type ProbabilityTreeStepSpec,
  type TruthTableStepSpec,
  type SteppableExplanationStepSpec,
  type ScratchpadCanvasStepSpec,
} from './BrilliantToolsWidgets'

export type WidgetEvaluationState = 'correct' | 'wrong' | null

export type OrderSlotsClue =
  | BilingualText
  | {
      text: BilingualText
      check?: (slots: (string | null)[]) => boolean
    }

export interface OrderSlotsStepSpec {
  kind: 'order_slots'
  id: string
  act?: LessonAct
  prompt: BilingualText
  /** Optional clues rendered with leading arrows or live check morphing (Brilliant "Enter the code" style) */
  clues?: readonly OrderSlotsClue[]
  /** Number of ordered slots; defaults to `correctOrder.length` */
  slotCount?: number
  /** Optional short captions inside empty slots */
  slotLabels?: readonly BilingualText[]
  tiles: readonly {
    id: string
    label: string
    sublabel?: string
    speakText?: string
  }[]
  /** Ordered tile IDs matching slots 0..N-1 */
  correctOrder: readonly string[]
  whyTitle: BilingualText
  why: BilingualText
}

export interface GridToggleStepSpec {
  kind: 'grid_toggle'
  id: string
  act?: LessonAct
  prompt: BilingualText
  clues?: readonly BilingualText[]
  rows: readonly { id: string; label: BilingualText }[]
  columns: readonly { id: string; label: BilingualText }[]
  /** 'single_per_row' allows at most one active cell per row; 'multi' allows any combination */
  mode?: 'single_per_row' | 'multi'
  /** Cell keys formatted as `${rowId}:${colId}` */
  correctCells: readonly string[]
  whyTitle: BilingualText
  why: BilingualText
}

export interface NumberLineStepSpec {
  kind: 'number_line'
  id: string
  act?: LessonAct
  prompt: BilingualText
  stops: readonly {
    value: string
    title: string
    caption?: BilingualText
    badge?: string
    speakText?: string
  }[]
  initialIndex?: number
  correctIndex: number
  whyTitle: BilingualText
  why: BilingualText
}

/* -------------------------------------------------------------------------- */
/*  1. OrderSlotsWidget — Tactile Drag-and-Drop & Tap-to-Slot Sequence Engine */
/* -------------------------------------------------------------------------- */

export function OrderSlotsWidget({
  step,
  slots,
  checked,
  isRu,
  pick,
  onChange,
}: {
  step: OrderSlotsStepSpec
  slots: (string | null)[]
  checked: WidgetEvaluationState
  isRu: boolean
  pick: (t: BilingualText) => string
  onChange: (next: (string | null)[]) => void
}) {
  const [dragTileId, setDragTileId] = useState<string | null>(null)
  const [dragFromSlot, setDragFromSlot] = useState<number | null>(null)
  const [hoverSlot, setHoverSlot] = useState<number | null>(null)
  const [pointerDrag, setPointerDrag] = useState<{
    tileId: string
    fromSlot: number | null
    startX: number
    startY: number
    x: number
    y: number
    moved: boolean
  } | null>(null)

  const rootRef = useRef<HTMLDivElement | null>(null)
  const pointerDragRef = useRef(pointerDrag)
  pointerDragRef.current = pointerDrag
  const suppressClickUntilRef = useRef(0)

  const slotCount = step.slotCount ?? step.correctOrder.length
  const normalizedSlots: (string | null)[] = Array.from(
    { length: slotCount },
    (_, i) => slots[i] ?? null,
  )
  const placedSet = new Set(normalizedSlots.filter((id): id is string => id !== null))
  const trayTiles = step.tiles.filter((t) => !placedSet.has(t.id))
  const locked = checked === 'correct'

  const latestRef = useRef({ normalizedSlots, locked, onChange })
  latestRef.current = { normalizedSlots, locked, onChange }

  const placeInFirstEmpty = (tileId: string) => {
    if (locked || Date.now() < suppressClickUntilRef.current) return
    const emptyIdx = normalizedSlots.findIndex((s) => s === null)
    if (emptyIdx === -1) return
    const next = [...normalizedSlots]
    next[emptyIdx] = tileId
    playSound('drag-released')
    haptics.impact('light')
    onChange(next)
  }

  const removeFromSlot = (slotIdx: number, bypassSuppress = false) => {
    if (locked || normalizedSlots[slotIdx] === null) return
    if (!bypassSuppress && Date.now() < suppressClickUntilRef.current) return
    const next = [...normalizedSlots]
    next[slotIdx] = null
    playSound('drag-released')
    haptics.impact('light')
    onChange(next)
  }

  const commitSlotDrop = (tileId: string, fromSlot: number | null, targetIdx: number) => {
    const { normalizedSlots: curSlots, locked: isLocked, onChange: commit } = latestRef.current
    if (isLocked) return
    const next = [...curSlots]
    const displaced = next[targetIdx]
    if (fromSlot !== null) {
      next[fromSlot] = displaced
      next[targetIdx] = tileId
    } else {
      const existingIdx = next.indexOf(tileId)
      if (existingIdx !== -1) next[existingIdx] = null
      next[targetIdx] = tileId
    }
    setDragTileId(null)
    setDragFromSlot(null)
    setHoverSlot(null)
    playSound('drag-released')
    haptics.impact('light')
    commit(next)
  }

  const dropIntoSlot = (targetIdx: number) => {
    if (locked || !dragTileId) return
    commitSlotDrop(dragTileId, dragFromSlot, targetIdx)
  }

  const dropToTray = () => {
    if (locked || dragFromSlot === null) return
    removeFromSlot(dragFromSlot, true)
    setDragTileId(null)
    setDragFromSlot(null)
    setHoverSlot(null)
  }

  const hitTestSlot = (x: number, y: number): number | null => {
    const scope = rootRef.current ?? document
    const els = scope.querySelectorAll<HTMLElement>('[data-order-slot]')
    for (const el of els) {
      const r = el.getBoundingClientRect()
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        const idx = Number(el.dataset.orderSlot)
        if (Number.isInteger(idx)) return idx
      }
    }
    return null
  }

  useEffect(() => {
    if (!pointerDrag) return

    const onMove = (e: PointerEvent) => {
      const cur = pointerDragRef.current
      if (!cur) return
      const dist = Math.hypot(e.clientX - cur.startX, e.clientY - cur.startY)
      const moved = cur.moved || dist >= 8
      if (!cur.moved && moved) {
        playSound('drag-started')
        haptics.impact('light')
      }
      if (moved) {
        setHoverSlot(hitTestSlot(e.clientX, e.clientY))
      }
      setPointerDrag({
        ...cur,
        x: e.clientX,
        y: e.clientY,
        moved,
      })
    }

    const onUp = (e: PointerEvent) => {
      const cur = pointerDragRef.current
      if (cur?.moved) {
        suppressClickUntilRef.current = Date.now() + 250
        const targetIdx = hitTestSlot(e.clientX, e.clientY)
        if (targetIdx !== null) {
          commitSlotDrop(cur.tileId, cur.fromSlot, targetIdx)
        } else if (cur.fromSlot !== null) {
          const { normalizedSlots: curSlots, locked: isLocked, onChange: commit } = latestRef.current
          if (!isLocked && curSlots[cur.fromSlot] !== null) {
            const next = [...curSlots]
            next[cur.fromSlot] = null
            playSound('drag-released')
            haptics.impact('light')
            commit(next)
          }
        }
      }
      setPointerDrag(null)
      setHoverSlot(null)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [Boolean(pointerDrag)])

  const tileById = (id: string) => step.tiles.find((t) => t.id === id)
  const activeGhostTile = pointerDrag?.moved ? tileById(pointerDrag.tileId) : null

  return (
    <div ref={rootRef} className="flex w-full flex-col items-center gap-5">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      {step.clues && step.clues.length > 0 && (
        <ul className="flex w-full max-w-[340px] flex-col gap-2 text-left">
          {step.clues.map((clue, idx) => {
            if ('text' in clue) {
              const satisfied = clue.check ? Boolean(clue.check(normalizedSlots)) : false
              return (
                <li key={idx}>
                  <BrilliantClueRow satisfied={satisfied} text={pick(clue.text)} />
                </li>
              )
            }
            return (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-[14.5px] font-bold leading-snug text-pfg"
              >
                <ArrowRight size={15} className="mt-0.5 shrink-0 text-pmuted" />
                <span>{pick(clue)}</span>
              </li>
            )
          })}
        </ul>
      )}

      {/* Drop slots row */}
      <div
        className="grid w-full max-w-[360px] gap-2.5"
        style={{ gridTemplateColumns: `repeat(${slotCount}, minmax(0, 1fr))` }}
      >
        {normalizedSlots.map((tileId, idx) => {
          const tile = tileId ? tileById(tileId) : null
          const isHover = hoverSlot === idx && !locked
          const slotLabel = step.slotLabels?.[idx]
          return (
            <div
              key={idx}
              role="region"
              aria-label={`Slot ${idx + 1}`}
              data-order-slot={idx}
              onDragOver={(e) => {
                if (locked) return
                e.preventDefault()
                if (hoverSlot !== idx) setHoverSlot(idx)
              }}
              onDragLeave={() => {
                if (hoverSlot === idx) setHoverSlot(null)
              }}
              onDrop={(e) => {
                e.preventDefault()
                dropIntoSlot(idx)
              }}
              className={cn(
                'relative flex aspect-square min-h-[68px] items-center justify-center rounded-2xl border-2 p-1.5 transition-all',
                checked === 'correct'
                  ? 'border-[#29cc57] bg-[#29cc57]/10 shadow-[0_0_0_3px_rgba(41,204,87,0.18)]'
                  : checked === 'wrong'
                    ? 'border-[#f59e0b] bg-[#f59e0b]/10'
                    : isHover
                      ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.12)] scale-[1.03]'
                      : 'border-pline bg-psurface',
              )}
            >
              {tile ? (
                <button
                  type="button"
                  draggable={!locked}
                  disabled={locked}
                  onPointerDown={(e) => {
                    if (locked) return
                    if (e.pointerType === 'mouse' && e.button !== 0) return
                    setPointerDrag({
                      tileId: tile.id,
                      fromSlot: idx,
                      startX: e.clientX,
                      startY: e.clientY,
                      x: e.clientX,
                      y: e.clientY,
                      moved: false,
                    })
                  }}
                  onDragStart={() => {
                    setDragTileId(tile.id)
                    setDragFromSlot(idx)
                  }}
                  onDragEnd={() => {
                    setDragTileId(null)
                    setDragFromSlot(null)
                    setHoverSlot(null)
                  }}
                  onClick={() => removeFromSlot(idx)}
                  aria-label={`${tile.label} (slot ${idx + 1})`}
                  className={cn(
                    'flex h-full w-full touch-none flex-col items-center justify-center rounded-xl border-2 border-pline bg-pcard px-1 font-display text-[22px] font-black text-pprimary shadow-[0_3px_0_var(--p-line)] transition-transform',
                    !locked && 'cursor-grab active:translate-y-[2px] active:cursor-grabbing active:shadow-none',
                  )}
                >
                  <span className="leading-none">{tile.label}</span>
                  {tile.sublabel && (
                    <span className="mt-0.5 text-[10px] font-bold text-pmuted">{tile.sublabel}</span>
                  )}
                </button>
              ) : (
                <span className="select-none text-[11px] font-extrabold text-[rgb(var(--p-muted-rgb)/0.6)]">
                  {slotLabel ? pick(slotLabel) : ''}
                </span>
              )}
            </div>
          )
        })}
      </div>

      {/* Tactile tile tray (zero-jump fixed min-height) */}
      <div
        data-order-tray="true"
        onDragOver={(e) => {
          if (locked) return
          e.preventDefault()
        }}
        onDrop={(e) => {
          e.preventDefault()
          dropToTray()
        }}
        className="flex min-h-[86px] w-full max-w-[360px] flex-wrap items-center justify-center gap-2.5 rounded-3xl bg-psurface p-3.5"
      >
        {trayTiles.length === 0 ? (
          <span className="text-[13px] font-bold text-pmuted">
            {isRu ? 'Все плитки расставлены' : 'Barcha plitkalar joylandi'}
          </span>
        ) : (
          trayTiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              draggable={!locked}
              disabled={locked}
              onPointerDown={(e) => {
                if (locked) return
                if (e.pointerType === 'mouse' && e.button !== 0) return
                setPointerDrag({
                  tileId: tile.id,
                  fromSlot: null,
                  startX: e.clientX,
                  startY: e.clientY,
                  x: e.clientX,
                  y: e.clientY,
                  moved: false,
                })
              }}
              onDragStart={() => {
                setDragTileId(tile.id)
                setDragFromSlot(null)
              }}
              onDragEnd={() => {
                setDragTileId(null)
                setDragFromSlot(null)
                setHoverSlot(null)
              }}
              onClick={() => {
                if (Date.now() < suppressClickUntilRef.current) return
                if (tile.speakText) speak(tile.speakText, 'ru')
                placeInFirstEmpty(tile.id)
              }}
              className={cn(
                'flex min-h-[58px] min-w-[58px] touch-none flex-col items-center justify-center rounded-2xl border-2 border-pline bg-pcard px-3 font-display text-[22px] font-black text-pprimary shadow-[0_4px_0_var(--p-line)] transition-transform',
                !locked && 'cursor-grab hover:-translate-y-0.5 active:translate-y-[2px] active:cursor-grabbing active:shadow-none',
              )}
            >
              <span className="leading-none">{tile.label}</span>
              {tile.sublabel && (
                <span className="mt-0.5 text-[10px] font-bold text-pmuted">{tile.sublabel}</span>
              )}
            </button>
          ))
        )}
      </div>

      {activeGhostTile && pointerDrag && (
        <div
          aria-hidden="true"
          style={{ left: pointerDrag.x, top: pointerDrag.y }}
          className="pointer-events-none fixed z-[80] flex min-h-[58px] min-w-[58px] -translate-x-1/2 -translate-y-1/2 scale-105 flex-col items-center justify-center rounded-2xl border-2 border-pprimary bg-pcard px-3 font-display text-[22px] font-black text-pprimary drop-shadow-[0_6px_14px_rgba(0,0,0,0.22)]"
        >
          <span className="leading-none">{activeGhostTile.label}</span>
          {activeGhostTile.sublabel && (
            <span className="mt-0.5 text-[10px] font-bold text-pmuted">{activeGhostTile.sublabel}</span>
          )}
        </div>
      )}

      {placedSet.size > 0 && !locked && (
        <button
          type="button"
          onClick={() => {
            playSound('skip')
            onChange(Array.from({ length: slotCount }, () => null))
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-bold text-pmuted hover:text-pfg"
        >
          <RotateCcw size={13} />
          <span>{isRu ? 'Сбросить' : 'Tozalash'}</span>
        </button>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  2. GridToggleWidget — Interactive Logic / Feature Matrix Engine           */
/* -------------------------------------------------------------------------- */

export function GridToggleWidget({
  step,
  selectedCells,
  checked,
  pick,
  onChange,
}: {
  step: GridToggleStepSpec
  selectedCells: string[]
  checked: WidgetEvaluationState
  pick: (t: BilingualText) => string
  onChange: (next: string[]) => void
}) {
  const locked = checked === 'correct'
  const mode = step.mode ?? 'multi'

  const toggleCell = (rowId: string, colId: string) => {
    if (locked) return
    const key = `${rowId}:${colId}`
    const exists = selectedCells.includes(key)
    let next: string[]
    if (mode === 'single_per_row') {
      const withoutRow = selectedCells.filter((k) => !k.startsWith(`${rowId}:`))
      next = exists ? withoutRow : [...withoutRow, key]
    } else {
      next = exists ? selectedCells.filter((k) => k !== key) : [...selectedCells, key]
    }
    playSound(exists ? 'toggle-off' : 'toggle-on')
    haptics.impact('light')
    onChange(next)
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      {step.clues && step.clues.length > 0 && (
        <ul className="flex w-full max-w-[340px] flex-col gap-1.5 text-left">
          {step.clues.map((clue, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-[14px] font-bold leading-snug text-pfg"
            >
              <ArrowRight size={14} className="mt-0.5 shrink-0 text-pmuted" />
              <span>{pick(clue)}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="w-full overflow-x-auto rounded-3xl bg-psurface p-3.5">
        <div
          className="grid items-center gap-2"
          style={{
            gridTemplateColumns: `minmax(84px, 1.2fr) repeat(${step.columns.length}, minmax(56px, 1fr))`,
          }}
        >
          <div />
          {step.columns.map((col) => (
            <div
              key={col.id}
              className="text-center text-[12px] font-extrabold leading-tight text-pmuted"
            >
              {pick(col.label)}
            </div>
          ))}

          {step.rows.map((row) => (
            <div key={row.id} className="contents">
              <div className="pr-1 text-left text-[13.5px] font-extrabold leading-tight text-pfg">
                {pick(row.label)}
              </div>
              {step.columns.map((col) => {
                const key = `${row.id}:${col.id}`
                const active = selectedCells.includes(key)
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${pick(row.label)} — ${pick(col.label)}`}
                    disabled={locked}
                    onClick={() => toggleCell(row.id, col.id)}
                    className={cn(
                      'flex h-[48px] w-full cursor-pointer items-center justify-center rounded-xl border-2 transition-all active:translate-y-[2px]',
                      active
                        ? checked === 'correct'
                          ? 'border-[#29cc57] bg-[#29cc57] text-white shadow-[0_3px_0_#1ea846]'
                          : checked === 'wrong'
                            ? 'border-[#f59e0b] bg-[#f59e0b] text-white shadow-[0_3px_0_#d97706]'
                            : 'border-pprimary bg-pprimary text-white shadow-[0_3px_0_#243fd6]'
                        : 'border-pline bg-pcard text-transparent shadow-[0_3px_0_var(--p-line)] hover:border-[rgb(var(--p-primary-rgb)/0.5)]',
                    )}
                  >
                    <Check size={18} strokeWidth={3} />
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  3. NumberLineWidget — Interactive Snap Track / Position Dial Engine       */
/* -------------------------------------------------------------------------- */

export function NumberLineWidget({
  step,
  valueIndex,
  checked,
  pick,
  onChange,
}: {
  step: NumberLineStepSpec
  valueIndex: number
  checked: WidgetEvaluationState
  pick: (t: BilingualText) => string
  onChange: (nextIndex: number) => void
}) {
  const locked = checked === 'correct'
  const safeIdx = Math.max(0, Math.min(step.stops.length - 1, valueIndex))
  const current = step.stops[safeIdx]
  const pct = step.stops.length > 1 ? (safeIdx / (step.stops.length - 1)) * 100 : 0

  const selectIndex = (idx: number) => {
    if (locked) return
    playSound('assessment-click-option-1')
    haptics.impact('light')
    onChange(idx)
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      {/* Live readout card */}
      <div
        className={cn(
          'flex w-full flex-col items-center gap-2 rounded-3xl border-2 bg-psurface p-5 transition-colors',
          checked === 'correct'
            ? 'border-[#29cc57]'
            : checked === 'wrong'
              ? 'border-[#f59e0b]'
              : 'border-transparent',
        )}
      >
        <div className="flex items-center gap-2">
          <span className="font-display text-[26px] font-black text-pfg">{current.title}</span>
          {current.speakText && (
            <button
              type="button"
              onClick={() => {
                speak(current.speakText!, 'ru')
                haptics.impact('light')
              }}
              aria-label={current.title}
              className="grid size-9 cursor-pointer place-items-center rounded-full bg-pcard text-pprimary shadow-xs active:scale-95"
            >
              <Volume2 size={17} />
            </button>
          )}
        </div>
        {current.badge && (
          <span className="rounded-xl bg-[rgb(var(--p-primary-rgb)/0.14)] px-3 py-1 font-mono text-[13.5px] font-extrabold text-pprimary">
            {current.badge}
          </span>
        )}
        {current.caption && (
          <p className="text-center text-[14px] font-bold text-pmuted">{pick(current.caption)}</p>
        )}
      </div>

      {/* Snap number line track */}
      <div className="w-full px-3">
        <div className="relative flex h-10 items-center">
          <div className="h-2 w-full rounded-full bg-pline" />
          <div
            className="pointer-events-none absolute left-0 h-2 rounded-full bg-pprimary transition-all duration-150"
            style={{ width: `${pct}%` }}
          />
          {step.stops.map((stop, idx) => {
            const stopPct = step.stops.length > 1 ? (idx / (step.stops.length - 1)) * 100 : 0
            const isSelected = idx === safeIdx
            return (
              <button
                key={stop.value}
                type="button"
                disabled={locked}
                aria-label={stop.value}
                aria-pressed={isSelected}
                onClick={() => selectIndex(idx)}
                style={{ left: `${stopPct}%` }}
                className={cn(
                  'absolute -translate-x-1/2 cursor-pointer rounded-full transition-all',
                  isSelected
                    ? 'z-10 size-7 border-[3px] border-white bg-pprimary shadow-[0_3px_10px_rgba(53,87,255,0.45)]'
                    : 'size-4 border-2 border-pline bg-pcard hover:border-pprimary',
                )}
              />
            )
          })}
          <input
            type="range"
            min={0}
            max={step.stops.length - 1}
            step={1}
            value={safeIdx}
            disabled={locked}
            onChange={(e) => selectIndex(Number(e.target.value))}
            aria-label={pick(step.prompt)}
            className="sr-only"
          />
        </div>

        <div className="mt-1 flex justify-between">
          {step.stops.map((stop, idx) => (
            <button
              key={stop.value}
              type="button"
              disabled={locked}
              onClick={() => selectIndex(idx)}
              className={cn(
                'cursor-pointer rounded-lg px-2 py-0.5 text-[12.5px] font-extrabold transition-colors',
                idx === safeIdx ? 'bg-pprimary text-white' : 'text-pmuted hover:text-pfg',
              )}
            >
              {stop.value}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
