import { useState } from 'react'
import { ArrowDown, ArrowUp, Check, Delete, RotateCcw, Volume2 } from 'lucide-react'
import { cn } from '../../shared/lib/cn'
import { speak } from '../../shared/lib/speech'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import { BrilliantZeroJumpTray } from './BrilliantPhase1Shell'
import type { BilingualText, LessonAct } from './BrilliantInteractiveEngine'
import type { WidgetEvaluationState } from './BrilliantWidgetEngines'

/* -------------------------------------------------------------------------- */
/*  Spec Types for 5 Brilliant.org Site Widget Engines                        */
/* -------------------------------------------------------------------------- */

export interface ChoiceCardsStepSpec {
  kind: 'choice_cards'
  id: string
  act?: LessonAct
  mode: 'single' | 'multi'
  columns?: 1 | 2
  prompt: BilingualText
  subtitle?: BilingualText
  speakText?: string
  options: readonly {
    id: string
    label: BilingualText
    sublabel?: BilingualText
    badge?: string
    speakText?: string
  }[]
  correctIds: readonly string[]
  whyTitle: BilingualText
  why: BilingualText
}

export interface KeypadInputStepSpec {
  kind: 'keypad_input'
  id: string
  act?: LessonAct
  prompt: BilingualText
  expressionBefore?: string
  expressionAfter?: string
  placeholder?: string
  speakText?: string
  keys?: readonly string[]
  maxLength?: number
  correctAnswer: string
  acceptedAnswers?: readonly string[]
  whyTitle: BilingualText
  why: BilingualText
}

export interface GraphNodesStepSpec {
  kind: 'graph_nodes'
  id: string
  act?: LessonAct
  prompt: BilingualText
  hint?: BilingualText
  mode?: 'single' | 'multi'
  viewBox?: string
  nodes: readonly {
    id: string
    x: number
    y: number
    label: string
    sublabel?: BilingualText
    radius?: number
  }[]
  edges: readonly {
    from: string
    to: string
    label?: string
    directed?: boolean
  }[]
  correctNodeIds: readonly string[]
  whyTitle: BilingualText
  why: BilingualText
}

export interface CodeBlocksStepSpec {
  kind: 'code_blocks'
  id: string
  act?: LessonAct
  prompt: BilingualText
  showLineNumbers?: boolean
  blocks: readonly {
    id: string
    code: string
    caption?: BilingualText
    indent?: 0 | 1 | 2
  }[]
  correctOrder: readonly string[]
  whyTitle: BilingualText
  why: BilingualText
}

export interface BalanceScaleStepSpec {
  kind: 'balance_scale'
  id: string
  act?: LessonAct
  prompt: BilingualText
  leftLabel?: BilingualText
  rightLabel?: BilingualText
  fixedLeftWeight?: number
  fixedRightWeight?: number
  fixedLeftLabel?: string
  fixedRightLabel?: string
  chips: readonly {
    id: string
    label: string
    weight: number
  }[]
  goal:
    | { kind: 'balance' }
    | { kind: 'exact_pans'; leftWeight: number; rightWeight: number }
  requireAtLeastOneChip?: boolean
  whyTitle: BilingualText
  why: BilingualText
}

/* -------------------------------------------------------------------------- */
/*  1. ChoiceCardsWidget — Single / Multi Selection Cards with 3D Lip         */
/* -------------------------------------------------------------------------- */

export function ChoiceCardsWidget({
  step,
  selectedIds,
  checked,
  pick,
  onChange,
}: {
  step: ChoiceCardsStepSpec
  selectedIds: string[]
  checked: WidgetEvaluationState
  pick: (t: BilingualText) => string
  onChange: (next: string[]) => void
}) {
  const locked = checked === 'correct'
  const colsClass = step.columns === 2 ? 'grid-cols-2' : 'grid-cols-1'

  const toggleOption = (optId: string, optSpeak?: string) => {
    if (locked) return
    if (optSpeak) speak(optSpeak, 'ru')
    const exists = selectedIds.includes(optId)
    if (step.mode === 'single') {
      playSound('lightweight-choice')
      haptics.impact('light')
      onChange([optId])
      return
    }
    playSound(exists ? 'toggle-off' : 'toggle-on')
    haptics.impact('light')
    onChange(exists ? selectedIds.filter((id) => id !== optId) : [...selectedIds, optId])
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="space-y-1.5 text-center">
        <h2 className="font-display text-[19px] font-extrabold leading-snug text-pfg">
          {pick(step.prompt)}
        </h2>
        {step.subtitle && (
          <p className="text-[13.5px] font-semibold text-pmuted">{pick(step.subtitle)}</p>
        )}
      </div>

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
          <span>{step.speakText}</span>
        </button>
      )}

      <div className={cn('grid w-full max-w-[360px] gap-2.5', colsClass)}>
        {step.options.map((opt) => {
          const selected = selectedIds.includes(opt.id)
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={selected}
              disabled={locked}
              onClick={() => toggleOption(opt.id, opt.speakText)}
              className={cn(
                'flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all active:translate-y-[2px]',
                selected
                  ? checked === 'correct'
                    ? 'border-[#29cc57] bg-[#29cc57]/12 text-pfg shadow-[0_3px_0_#29cc57]'
                    : checked === 'wrong'
                      ? 'border-[#f59e0b] bg-[#f59e0b]/12 text-pfg shadow-[0_3px_0_#f59e0b]'
                      : 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.12)] text-pfg shadow-[0_3px_0_var(--p-primary)]'
                  : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] hover:bg-psurface',
              )}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {opt.badge && (
                    <span className="shrink-0 rounded-lg bg-psurface px-2 py-0.5 font-mono text-[11.5px] font-extrabold text-pprimary">
                      {opt.badge}
                    </span>
                  )}
                  <span className="text-[14.5px] font-bold leading-snug text-pfg">
                    {pick(opt.label)}
                  </span>
                </div>
                {opt.sublabel && (
                  <p className="mt-0.5 text-[12px] font-semibold text-pmuted">
                    {pick(opt.sublabel)}
                  </p>
                )}
              </div>

              <span
                aria-hidden="true"
                className={cn(
                  'grid size-6 shrink-0 place-items-center border-2 transition-colors',
                  step.mode === 'single' ? 'rounded-full' : 'rounded-lg',
                  selected
                    ? checked === 'correct'
                      ? 'border-[#29cc57] bg-[#29cc57] text-white'
                      : checked === 'wrong'
                        ? 'border-[#f59e0b] bg-[#f59e0b] text-white'
                        : 'border-pprimary bg-pprimary text-white'
                    : 'border-pline bg-psurface text-transparent',
                )}
              >
                <Check size={13} strokeWidth={3} />
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  2. KeypadInputWidget — MathLive-style Formula Box + 3D Token Keypad       */
/* -------------------------------------------------------------------------- */

const DEFAULT_KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '.'] as const

export function KeypadInputWidget({
  step,
  value,
  checked,
  isRu,
  pick,
  onChange,
}: {
  step: KeypadInputStepSpec
  value: string
  checked: WidgetEvaluationState
  isRu: boolean
  pick: (t: BilingualText) => string
  onChange: (next: string) => void
}) {
  const locked = checked === 'correct'
  const keys = step.keys ?? DEFAULT_KEYPAD_KEYS
  const maxLength = step.maxLength ?? 8
  const gridCols = keys.length <= 12 && keys.length % 3 === 0 ? 'grid-cols-3' : 'grid-cols-5'

  const appendKey = (k: string) => {
    if (locked || value.length >= maxLength) return
    playSound('assessment-click-option-1')
    haptics.impact('light')
    onChange(value + k)
  }

  const handleBackspace = () => {
    if (locked || value.length === 0) return
    playSound('skip')
    haptics.impact('light')
    onChange(value.slice(0, -1))
  }

  const handleClear = () => {
    if (locked || value.length === 0) return
    playSound('skip')
    haptics.impact('light')
    onChange('')
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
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
          <span>{step.speakText}</span>
        </button>
      )}

      {/* Formula / answer readout box */}
      <div
        className={cn(
          'flex min-h-[72px] w-full max-w-[360px] flex-wrap items-center justify-center gap-2 rounded-3xl border-2 bg-psurface px-4 py-4 font-display text-[22px] font-black transition-colors',
          checked === 'correct'
            ? 'border-[#29cc57] bg-[#29cc57]/10'
            : checked === 'wrong'
              ? 'border-[#f59e0b] bg-[#f59e0b]/10'
              : 'border-pline',
        )}
      >
        {step.expressionBefore && <span className="text-pfg">{step.expressionBefore}</span>}
        <span
          data-testid="keypad-readout"
          className={cn(
            'inline-flex min-h-[44px] min-w-[68px] items-center justify-center rounded-2xl border-2 px-3.5 py-1 font-mono text-[22px] font-black transition-colors',
            value
              ? checked === 'correct'
                ? 'border-[#29cc57] bg-[#29cc57] text-white'
                : checked === 'wrong'
                  ? 'border-[#f59e0b] bg-[#f59e0b] text-white'
                  : 'border-pprimary bg-pcard text-pprimary'
              : 'border-dashed border-[rgb(var(--p-primary-rgb)/0.6)] bg-pcard text-pmuted',
          )}
        >
          {value || step.placeholder || '?'}
        </span>
        {step.expressionAfter && <span className="text-pfg">{step.expressionAfter}</span>}
      </div>

      {/* Tactile 3D Keypad */}
      <div className="flex w-full max-w-[332px] flex-col gap-2">
        <div className={cn('grid gap-2', gridCols)}>
          {keys.map((k) => (
            <button
              key={k}
              type="button"
              disabled={locked}
              onClick={() => appendKey(k)}
              className="flex h-12 cursor-pointer items-center justify-center rounded-2xl border-2 border-pline bg-pcard font-display text-[19px] font-black text-pfg shadow-[0_3px_0_var(--p-line)] transition-transform hover:bg-psurface active:translate-y-[2px] active:shadow-none disabled:cursor-default disabled:opacity-70"
            >
              {k}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={locked || value.length === 0}
            onClick={handleBackspace}
            aria-label={isRu ? 'Удалить символ' : 'O‘chirish'}
            className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 border-pline bg-psurface text-[14px] font-extrabold text-pfg shadow-[0_3px_0_var(--p-line)] transition-transform active:translate-y-[2px] active:shadow-none disabled:cursor-default disabled:opacity-50"
          >
            <Delete size={16} />
            <span>{isRu ? 'Стереть' : 'O‘chirish'}</span>
          </button>
          <button
            type="button"
            disabled={locked || value.length === 0}
            onClick={handleClear}
            className="flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 border-pline bg-psurface text-[14px] font-extrabold text-pmuted shadow-[0_3px_0_var(--p-line)] transition-transform hover:text-pfg active:translate-y-[2px] active:shadow-none disabled:cursor-default disabled:opacity-50"
          >
            <RotateCcw size={15} />
            <span>{isRu ? 'Очистить' : 'Tozalash'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  3. GraphNodesWidget — Interactive SVG Graph & Selectable Nodes            */
/* -------------------------------------------------------------------------- */

function parseViewBoxDims(viewBox?: string): { vw: number; vh: number } {
  const parts = (viewBox ?? '0 0 340 220')
    .trim()
    .split(/\s+/)
    .map((n) => Number(n))
  const vw = parts.length === 4 && Number.isFinite(parts[2]) && parts[2] > 0 ? parts[2] : 340
  const vh = parts.length === 4 && Number.isFinite(parts[3]) && parts[3] > 0 ? parts[3] : 220
  return { vw, vh }
}

export function GraphNodesWidget({
  step,
  selectedIds,
  checked,
  pick,
  onChange,
}: {
  step: GraphNodesStepSpec
  selectedIds: string[]
  checked: WidgetEvaluationState
  pick: (t: BilingualText) => string
  onChange: (next: string[]) => void
}) {
  const locked = checked === 'correct'
  const mode = step.mode ?? 'multi'
  const viewBox = step.viewBox ?? '0 0 340 220'
  const { vw, vh } = parseViewBoxDims(viewBox)

  const toggleNode = (nodeId: string) => {
    if (locked) return
    const exists = selectedIds.includes(nodeId)
    if (mode === 'single') {
      playSound('highlight-node')
      haptics.impact('light')
      onChange([nodeId])
      return
    }
    playSound(exists ? 'toggle-off' : 'highlight-node')
    haptics.impact('light')
    onChange(exists ? selectedIds.filter((id) => id !== nodeId) : [...selectedIds, nodeId])
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      <div
        className={cn(
          'w-full max-w-[360px] rounded-3xl border-2 bg-psurface p-3 transition-colors',
          checked === 'correct'
            ? 'border-[#29cc57]'
            : checked === 'wrong'
              ? 'border-[#f59e0b]'
              : 'border-pline',
        )}
      >
        <div
          className="relative mx-auto w-full max-w-[340px]"
          style={{ aspectRatio: `${vw} / ${vh}` }}
        >
          <svg
            viewBox={viewBox}
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <marker
                id={`arrow-${step.id}`}
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" className="fill-pmuted" />
              </marker>
            </defs>

            {step.edges.map((edge, idx) => {
              const from = step.nodes.find((n) => n.id === edge.from)
              const to = step.nodes.find((n) => n.id === edge.to)
              if (!from || !to) return null
              const activeEdge = selectedIds.includes(from.id) && selectedIds.includes(to.id)
              const midX = (from.x + to.x) / 2
              const midY = (from.y + to.y) / 2
              const dx = to.x - from.x
              const dy = to.y - from.y
              const dist = Math.hypot(dx, dy) || 1
              const endOffset = edge.directed ? (to.radius ?? 22) + 4 : 0
              const x2 = to.x - (dx / dist) * endOffset
              const y2 = to.y - (dy / dist) * endOffset
              return (
                <g key={`${edge.from}-${edge.to}-${idx}`}>
                  <line
                    x1={from.x}
                    y1={from.y}
                    x2={x2}
                    y2={y2}
                    strokeWidth={activeEdge ? 3.5 : 2.5}
                    className={cn(
                      'transition-colors',
                      activeEdge ? 'stroke-pprimary' : 'stroke-pline',
                    )}
                    markerEnd={edge.directed ? `url(#arrow-${step.id})` : undefined}
                  />
                  {edge.label && (
                    <text
                      x={midX}
                      y={midY - 6}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="800"
                      className="fill-pmuted"
                    >
                      {edge.label}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>

          {step.nodes.map((node) => {
            const selected = selectedIds.includes(node.id)
            const diameter = Math.max(40, (node.radius ?? 22) * 2)
            return (
              <button
                key={node.id}
                type="button"
                aria-pressed={selected}
                aria-label={node.label}
                disabled={locked}
                onClick={() => toggleNode(node.id)}
                style={{
                  left: `${(node.x / vw) * 100}%`,
                  top: `${(node.y / vh) * 100}%`,
                  width: `${diameter}px`,
                  height: `${diameter}px`,
                }}
                className={cn(
                  'absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center rounded-full border-2 font-display text-[15px] font-black transition-all active:scale-95',
                  selected
                    ? checked === 'correct'
                      ? 'border-[#29cc57] bg-[#29cc57] text-white ring-4 ring-[#29cc57]/25'
                      : checked === 'wrong'
                        ? 'border-[#f59e0b] bg-[#f59e0b] text-white ring-4 ring-[#f59e0b]/25'
                        : 'border-pprimary bg-pprimary text-white ring-4 ring-[rgb(var(--p-primary-rgb)/0.25)]'
                    : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] hover:border-pprimary',
                )}
              >
                <span className="leading-none">{node.label}</span>
                {node.sublabel && (
                  <span
                    className={cn(
                      'mt-0.5 text-[9.5px] font-bold leading-none',
                      selected ? 'text-white/85' : 'text-pmuted',
                    )}
                  >
                    {pick(node.sublabel)}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {step.hint && (
        <p className="text-center text-[13px] font-semibold text-pmuted">{pick(step.hint)}</p>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  4. CodeBlocksWidget — Indented Sequence / Algorithm Block Builder         */
/* -------------------------------------------------------------------------- */

export function CodeBlocksWidget({
  step,
  placedIds,
  checked,
  isRu,
  pick,
  onChange,
}: {
  step: CodeBlocksStepSpec
  placedIds: string[]
  checked: WidgetEvaluationState
  isRu: boolean
  pick: (t: BilingualText) => string
  onChange: (next: string[]) => void
}) {
  const locked = checked === 'correct'
  const showLines = step.showLineNumbers ?? true
  const placedSet = new Set(placedIds)
  const remaining = step.blocks.filter((b) => !placedSet.has(b.id))
  const blockById = (id: string) => step.blocks.find((b) => b.id === id)

  const appendBlock = (id: string) => {
    if (locked || placedSet.has(id)) return
    playSound('drag-released')
    haptics.impact('light')
    onChange([...placedIds, id])
  }

  const removeBlock = (id: string) => {
    if (locked) return
    playSound('drag-started')
    haptics.impact('light')
    onChange(placedIds.filter((x) => x !== id))
  }

  const moveBlock = (idx: number, delta: -1 | 1) => {
    if (locked) return
    const target = idx + delta
    if (target < 0 || target >= placedIds.length) return
    const next = [...placedIds]
    const tmp = next[idx]
    next[idx] = next[target]
    next[target] = tmp
    playSound('drag-released')
    haptics.impact('light')
    onChange(next)
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      {/* Editor stage */}
      <div
        className={cn(
          'flex min-h-[148px] w-full max-w-[360px] flex-col gap-2 rounded-3xl border-2 bg-psurface p-3.5 transition-colors',
          checked === 'correct'
            ? 'border-[#29cc57] bg-[#29cc57]/8'
            : checked === 'wrong'
              ? 'border-[#f59e0b] bg-[#f59e0b]/8'
              : 'border-pline',
        )}
      >
        {placedIds.length === 0 ? (
          <div className="flex flex-1 items-center justify-center text-center text-[13px] font-bold text-pmuted">
            {isRu ? 'Нажимайте на блоки ниже по порядку' : 'Quyidagi bloklarni tartib bilan bosing'}
          </div>
        ) : (
          placedIds.map((id, idx) => {
            const block = blockById(id)
            if (!block) return null
            const indentPx = (block.indent ?? 0) * 16
            return (
              <div key={id} className="flex items-center gap-1.5">
                {showLines && (
                  <span className="w-5 shrink-0 text-right font-mono text-[11.5px] font-bold text-pmuted">
                    {idx + 1}
                  </span>
                )}
                <div
                  style={{ marginLeft: `${indentPx}px` }}
                  className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-2xl border-2 border-[rgb(var(--p-primary-rgb)/0.4)] bg-pcard px-3 py-2 shadow-[0_3px_0_var(--p-line)]"
                >
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => removeBlock(id)}
                    className="min-w-0 flex-1 cursor-pointer text-left disabled:cursor-default"
                  >
                    <span className="block font-mono text-[13.5px] font-extrabold text-pfg">
                      {block.code}
                    </span>
                    {block.caption && (
                      <span className="block text-[11px] font-semibold text-pmuted">
                        {pick(block.caption)}
                      </span>
                    )}
                  </button>

                  {!locked && placedIds.length > 1 && (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        aria-label={isRu ? `Вверх ${block.code}` : `Yuqoriga ${block.code}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          moveBlock(idx, -1)
                        }}
                        className="grid size-7 cursor-pointer place-items-center rounded-lg bg-psurface text-pmuted hover:text-pfg disabled:opacity-30"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === placedIds.length - 1}
                        aria-label={isRu ? `Вниз ${block.code}` : `Pastga ${block.code}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          moveBlock(idx, 1)
                        }}
                        className="grid size-7 cursor-pointer place-items-center rounded-lg bg-psurface text-pmuted hover:text-pfg disabled:opacity-30"
                      >
                        <ArrowDown size={13} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Block bank */}
      <BrilliantZeroJumpTray
        empty={remaining.length === 0}
        doneLabel={isRu ? 'Алгоритм собран' : 'Bloklar joylandi'}
      >
        <div className="flex flex-wrap justify-center gap-2">
          {remaining.map((block) => (
            <button
              key={block.id}
              type="button"
              disabled={locked}
              onClick={() => appendBlock(block.id)}
              className="cursor-pointer rounded-2xl border-2 border-pline bg-pcard px-3.5 py-2 font-mono text-[13.5px] font-extrabold text-pfg shadow-[0_3px_0_var(--p-line)] transition-transform hover:border-pprimary active:translate-y-[2px] active:shadow-none"
            >
              {block.code}
            </button>
          ))}
        </div>
      </BrilliantZeroJumpTray>

      {placedIds.length > 0 && !locked && (
        <button
          type="button"
          onClick={() => {
            playSound('skip')
            onChange([])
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
/*  5. BalanceScaleWidget — Live Spring Physics Beam + Pan Weight Builder     */
/* -------------------------------------------------------------------------- */

export function BalanceScaleWidget({
  step,
  leftIds,
  rightIds,
  checked,
  isRu,
  pick,
  onChange,
}: {
  step: BalanceScaleStepSpec
  leftIds: string[]
  rightIds: string[]
  checked: WidgetEvaluationState
  isRu: boolean
  pick: (t: BilingualText) => string
  onChange: (nextLeft: string[], nextRight: string[]) => void
}) {
  const locked = checked === 'correct'
  const [activePan, setActivePan] = useState<'left' | 'right'>('left')

  const chipWeight = (id: string) => step.chips.find((c) => c.id === id)?.weight ?? 0
  const sumWeights = (ids: string[]) => ids.reduce((acc, id) => acc + chipWeight(id), 0)

  const leftTotal = (step.fixedLeftWeight ?? 0) + sumWeights(leftIds)
  const rightTotal = (step.fixedRightWeight ?? 0) + sumWeights(rightIds)
  const tiltDeg = Math.max(-14, Math.min(14, (rightTotal - leftTotal) * 4))
  const isBalanced = leftTotal === rightTotal

  const placedSet = new Set([...leftIds, ...rightIds])
  const remaining = step.chips.filter((c) => !placedSet.has(c.id))

  const placeChip = (chipId: string) => {
    if (locked || placedSet.has(chipId)) return
    playSound('drag-released')
    haptics.impact('light')
    if (activePan === 'left') {
      onChange([...leftIds, chipId], rightIds)
    } else {
      onChange(leftIds, [...rightIds, chipId])
    }
  }

  const removeChip = (side: 'left' | 'right', chipId: string) => {
    if (locked) return
    playSound('drag-released')
    haptics.impact('light')
    if (side === 'left') {
      onChange(leftIds.filter((id) => id !== chipId), rightIds)
    } else {
      onChange(leftIds, rightIds.filter((id) => id !== chipId))
    }
  }

  const selectPan = (pan: 'left' | 'right') => {
    if (activePan === pan) return
    playSound('lightweight-choice')
    haptics.impact('light')
    setActivePan(pan)
  }

  const leftTitle = step.leftLabel ? pick(step.leftLabel) : isRu ? 'Левая чаша' : 'Chap palla'
  const rightTitle = step.rightLabel ? pick(step.rightLabel) : isRu ? 'Правая чаша' : 'O‘ng palla'

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      {/* Live Spring Balance SVG */}
      <div className="w-full max-w-[340px] rounded-3xl bg-psurface px-3 py-2">
        <svg viewBox="0 0 320 116" className="h-[112px] w-full" aria-hidden="true">
          <rect x="114" y="98" width="92" height="10" rx="5" className="fill-pline" />
          <rect x="155" y="34" width="10" height="66" rx="5" className="fill-[rgb(var(--p-muted-rgb)/0.6)]" />
          <circle
            cx="160"
            cy="32"
            r="8"
            className={cn(
              'transition-colors',
              isBalanced ? 'fill-[#29cc57]' : 'fill-pprimary',
            )}
          />
          <g
            style={{
              transform: `rotate(${tiltDeg}deg)`,
              transformOrigin: '160px 32px',
              transition: 'transform 360ms cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            <rect x="46" y="28" width="228" height="8" rx="4" className="fill-pprimary" />
            <line x1="72" y1="36" x2="72" y2="66" strokeWidth="3" className="stroke-[rgb(var(--p-primary-rgb)/0.7)]" />
            <path d="M32 66 Q72 80 112 66 Z" className="fill-pprimary" />
            <line x1="248" y1="36" x2="248" y2="66" strokeWidth="3" className="stroke-emerald-500/70" />
            <path d="M208 66 Q248 80 288 66 Z" className="fill-emerald-500" />
          </g>
        </svg>
      </div>

      {/* Left / Right Pan Selector Cards */}
      <div className="grid w-full max-w-[360px] grid-cols-2 gap-3">
        <div
          onClick={() => selectPan('left')}
          className={cn(
            'flex min-h-[112px] cursor-pointer flex-col rounded-3xl border-2 p-3 transition-colors',
            checked === 'correct'
              ? 'border-[#29cc57] bg-[#29cc57]/10'
              : activePan === 'left'
                ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.12)]'
                : 'border-pline bg-pcard',
          )}
        >
          <button
            type="button"
            aria-pressed={activePan === 'left'}
            onClick={(e) => {
              e.stopPropagation()
              selectPan('left')
            }}
            className="flex w-full cursor-pointer items-center justify-between gap-1 text-left focus-visible:outline-none"
          >
            <span className="text-[12px] font-extrabold text-pprimary">{leftTitle}</span>
            <span className="rounded-lg bg-psurface px-1.5 py-0.5 font-mono text-[11px] font-black text-pfg">
              {leftTotal}
            </span>
          </button>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {((step.fixedLeftWeight ?? 0) > 0 || step.fixedLeftLabel) && (
              <span className="rounded-xl bg-psurface px-2.5 py-1 font-mono text-[12.5px] font-black text-pmuted">
                {step.fixedLeftLabel ?? step.fixedLeftWeight}
              </span>
            )}
            {leftIds.map((id) => {
              const chip = step.chips.find((c) => c.id === id)
              if (!chip) return null
              return (
                <button
                  key={id}
                  type="button"
                  disabled={locked}
                  onClick={(e) => {
                    e.stopPropagation()
                    removeChip('left', id)
                  }}
                  className="cursor-pointer rounded-xl border border-pprimary bg-pprimary px-2.5 py-1.5 font-mono text-[13px] font-extrabold text-white"
                >
                  {chip.label}
                </button>
              )
            })}
          </div>
        </div>

        <div
          onClick={() => selectPan('right')}
          className={cn(
            'flex min-h-[112px] cursor-pointer flex-col rounded-3xl border-2 p-3 transition-colors',
            checked === 'correct'
              ? 'border-[#29cc57] bg-[#29cc57]/10'
              : activePan === 'right'
                ? 'border-emerald-500 bg-emerald-500/12'
                : 'border-pline bg-pcard',
          )}
        >
          <button
            type="button"
            aria-pressed={activePan === 'right'}
            onClick={(e) => {
              e.stopPropagation()
              selectPan('right')
            }}
            className="flex w-full cursor-pointer items-center justify-between gap-1 text-left focus-visible:outline-none"
          >
            <span className="text-[12px] font-extrabold text-emerald-600 dark:text-emerald-400">
              {rightTitle}
            </span>
            <span className="rounded-lg bg-psurface px-1.5 py-0.5 font-mono text-[11px] font-black text-pfg">
              {rightTotal}
            </span>
          </button>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {((step.fixedRightWeight ?? 0) > 0 || step.fixedRightLabel) && (
              <span className="rounded-xl bg-psurface px-2.5 py-1 font-mono text-[12.5px] font-black text-pmuted">
                {step.fixedRightLabel ?? step.fixedRightWeight}
              </span>
            )}
            {rightIds.map((id) => {
              const chip = step.chips.find((c) => c.id === id)
              if (!chip) return null
              return (
                <button
                  key={id}
                  type="button"
                  disabled={locked}
                  onClick={(e) => {
                    e.stopPropagation()
                    removeChip('right', id)
                  }}
                  className="cursor-pointer rounded-xl border border-emerald-500 bg-emerald-500 px-2.5 py-1.5 font-mono text-[13px] font-extrabold text-white"
                >
                  {chip.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Weighted chips tray */}
      <BrilliantZeroJumpTray
        empty={remaining.length === 0}
        doneLabel={isRu ? 'Все гири расставлены' : 'Barcha toshlar qo‘yildi'}
      >
        <div className="flex flex-wrap justify-center gap-2">
          {remaining.map((chip) => (
            <button
              key={chip.id}
              type="button"
              disabled={locked}
              onClick={() => placeChip(chip.id)}
              className="cursor-pointer rounded-2xl border-2 border-pline bg-pcard px-3.5 py-2 font-mono text-[15px] font-black text-pfg shadow-[0_3px_0_var(--p-line)] transition-transform active:translate-y-[2px] active:shadow-none"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </BrilliantZeroJumpTray>
    </div>
  )
}
