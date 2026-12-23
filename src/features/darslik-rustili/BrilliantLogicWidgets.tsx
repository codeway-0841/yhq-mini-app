import { ArrowRight, Check, X } from 'lucide-react'
import { cn } from '../../shared/lib/cn'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import type { BilingualText, LessonAct } from './BrilliantInteractiveEngine'
import type { WidgetEvaluationState } from './BrilliantWidgetEngines'

export interface TruthToggleStepSpec {
  kind: 'truth_toggle'
  id: string
  act?: LessonAct
  prompt: BilingualText
  clues?: readonly BilingualText[]
  trueLabel?: BilingualText
  falseLabel?: BilingualText
  cards: readonly {
    id: string
    speaker: BilingualText
    statement: BilingualText
    correct: boolean
  }[]
  whyTitle: BilingualText
  why: BilingualText
}

/**
 * Interactive Logic & Deduction widget (Knights & Knaves / Statement Cards):
 * Each speaker states a claim; the learner deduces and toggles Truth vs False for every card.
 */
export function TruthToggleWidget({
  step,
  values,
  checked,
  isRu,
  pick,
  onChange,
}: {
  step: TruthToggleStepSpec
  values: Record<string, boolean>
  checked: WidgetEvaluationState
  isRu: boolean
  pick: (t: BilingualText) => string
  onChange: (next: Record<string, boolean>) => void
}) {
  const locked = checked === 'correct'
  const tLabel = step.trueLabel ? pick(step.trueLabel) : isRu ? 'Правда' : 'Rost'
  const fLabel = step.falseLabel ? pick(step.falseLabel) : isRu ? 'Ложь' : 'Yolg‘on'

  const setCard = (cardId: string, val: boolean) => {
    if (locked) return
    playSound('assessment-click-option-1')
    haptics.impact('light')
    onChange({ ...values, [cardId]: val })
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-display text-[19px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      {step.clues && step.clues.length > 0 && (
        <ul className="flex w-full max-w-[360px] flex-col gap-1.5 text-left">
          {step.clues.map((clue, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2 text-[13.5px] font-bold leading-snug text-pmuted"
            >
              <ArrowRight size={14} className="mt-0.5 shrink-0" />
              <span>{pick(clue)}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="flex w-full max-w-[360px] flex-col gap-3">
        {step.cards.map((card) => {
          const val = values[card.id]
          const isSet = val !== undefined
          return (
            <div
              key={card.id}
              className={cn(
                'flex flex-col gap-2.5 rounded-2xl border-2 bg-pcard p-3.5 transition-colors',
                checked === 'correct'
                  ? 'border-[#29cc57]'
                  : checked === 'wrong'
                    ? 'border-[#f59e0b]'
                    : isSet
                      ? 'border-[rgb(var(--p-primary-rgb)/0.6)]'
                      : 'border-pline',
              )}
            >
              <div>
                <span className="text-[11.5px] font-extrabold uppercase tracking-wide text-pprimary">
                  {pick(card.speaker)}
                </span>
                <p className="mt-0.5 text-[14.5px] font-bold leading-snug text-pfg">
                  “{pick(card.statement)}”
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={locked}
                  aria-pressed={val === true}
                  aria-label={`${pick(card.speaker)}: ${tLabel}`}
                  onClick={() => setCard(card.id, true)}
                  className={cn(
                    'flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 text-[13.5px] font-extrabold transition-all active:translate-y-[1px]',
                    val === true
                      ? 'border-[#29cc57] bg-[#29cc57] text-white shadow-[0_2px_0_#1ea846]'
                      : 'border-pline bg-psurface text-pfg',
                  )}
                >
                  <Check size={15} strokeWidth={3} />
                  <span>{tLabel}</span>
                </button>
                <button
                  type="button"
                  disabled={locked}
                  aria-pressed={val === false}
                  aria-label={`${pick(card.speaker)}: ${fLabel}`}
                  onClick={() => setCard(card.id, false)}
                  className={cn(
                    'flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 text-[13.5px] font-extrabold transition-all active:translate-y-[1px]',
                    val === false
                      ? 'border-[#ef4444] bg-[#ef4444] text-white shadow-[0_2px_0_#dc2626]'
                      : 'border-pline bg-psurface text-pfg',
                  )}
                >
                  <X size={15} strokeWidth={3} />
                  <span>{fLabel}</span>
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
