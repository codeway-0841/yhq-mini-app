import { useId, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Flag, X, Zap } from 'lucide-react'
import { cn } from '../lib/cn'
import { useAppStore } from '../store/useAppStore'
import { useT } from '../i18n'
import DialogOverlay from './DialogOverlay'
import { Button } from './ui/button'

export type BrilliantLessonStage = 'intro' | 'concept' | 'try' | 'synthesis'

export function BrilliantStagePill({
  stage,
  className,
}: {
  stage: BrilliantLessonStage
  className?: string
}) {
  const lang = useAppStore((s) => s.settings.language)
  const tt = useT(lang)

  const label =
    stage === 'intro'
      ? tt('lessonStageIntro')
      : stage === 'try'
        ? tt('lessonStageTry')
        : stage === 'synthesis'
          ? tt('lessonStageSynthesis')
          : tt('lessonStageConcept')

  const tone =
    stage === 'try'
      ? 'bg-[rgb(var(--p-primary-rgb)/0.12)] text-pprimary'
      : stage === 'synthesis'
        ? 'bg-[rgb(var(--p-success-rgb)/0.14)] text-psuccess'
        : 'bg-psurface text-pmuted'

  return (
    <span
      data-stage={stage}
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em]',
        tone,
        className,
      )}
    >
      {label}
    </span>
  )
}

export function BrilliantSparkle({
  size = 16,
  className,
}: {
  size?: number
  className?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={cn('text-[#21c65b] shrink-0', className)}
    >
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  )
}

export interface BrilliantReaderHeaderProps {
  onClose: () => void
  closeLabel: string
  current: number
  total: number
  progressLabel: string
  eyebrow?: ReactNode
  hot?: boolean
  showLightning?: boolean
  trailing?: ReactNode
  className?: string
}

/**
 * Brilliant 1:1 yagona o'quvchi tepasi: X tugmasi, yumaloq 11px yashil progress bar,
 * chaqmoq indikatori va ixtiyoriy o'ng tugmalar (ovoz, mundarija).
 */
export function BrilliantReaderHeader({
  onClose,
  closeLabel,
  current,
  total,
  progressLabel,
  eyebrow,
  hot = false,
  showLightning = true,
  trailing,
  className,
}: BrilliantReaderHeaderProps) {
  const safeTotal = Math.max(1, total)
  const safeCurrent = Math.min(Math.max(1, current), safeTotal)
  const pct = Math.min(100, Math.round((safeCurrent / safeTotal) * 100))

  return (
    <header
      className={cn(
        'safe-top mx-auto flex min-h-[58px] w-full max-w-[520px] items-center gap-3 px-4 pb-2.5 pt-2',
        className,
      )}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-pmuted transition-colors hover:bg-psurface hover:text-pfg"
      >
        <X size={21} strokeWidth={2.35} />
      </button>

      <div className="min-w-0 flex-1">
        {eyebrow && (
          <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-bold tracking-wide text-pmuted">
            {eyebrow}
          </div>
        )}
        <div
          className="h-[11px] w-full overflow-hidden rounded-full bg-[#dedede] dark:bg-[#262626]"
          role="progressbar"
          aria-label={progressLabel}
          aria-valuemin={1}
          aria-valuemax={safeTotal}
          aria-valuenow={safeCurrent}
        >
          <span
            className="block h-full rounded-full bg-[#21c65b] transition-[width] duration-300 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {showLightning && (
        <Zap
          size={19}
          strokeWidth={2.2}
          aria-hidden="true"
          data-hot={hot ? 'true' : undefined}
          className={cn(
            'shrink-0 transition-[transform,color] duration-200',
            hot ? 'scale-110 fill-[#f5c417] text-[#f5c417]' : 'text-[#aaaaaa] dark:text-[#3c3c3c]',
          )}
        />
      )}

      {trailing}
    </header>
  )
}

export function BrilliantExitDialog({
  open,
  onStay,
  onLeave,
  mascot,
  zIndex = 95,
}: {
  open: boolean
  onStay: () => void
  onLeave: () => void
  mascot?: ReactNode
  zIndex?: number
}) {
  const lang = useAppStore((s) => s.settings.language)
  const tt = useT(lang)
  const titleId = useId()
  if (!open) return null

  return (
    <DialogOverlay onClose={onStay} zIndex={zIndex} position="bottom">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[520px] rounded-t-sheet border-0 bg-pcard px-6 pt-6 pb-[calc(1.25rem+var(--safe-bottom,0px))] text-pfg shadow-2xl"
      >
        {mascot ? (
          <div className="mb-3 flex justify-center">{mascot}</div>
        ) : null}
        <div className="flex items-start justify-between gap-3">
          <h3 id={titleId} className="font-display text-[22px] font-extrabold tracking-tight text-pfg">
            {tt('rusDarslikExitTitle')}
          </h3>
          <Flag size={18} strokeWidth={2.2} className="mt-1 shrink-0 text-pmuted opacity-85" aria-hidden="true" />
        </div>
        <p className="mt-2 text-[15px] leading-relaxed text-pmuted">
          {tt('rusDarslikExitSubtitle')}
        </p>
        <Button
          type="button"
          variant="secondary"
          size="lg"
          block
          className="mt-6 rounded-full"
          onClick={onStay}
        >
          {tt('rusDarslikKeepLearning')}
        </Button>
        <button
          type="button"
          onClick={onLeave}
          className="mt-3 flex h-11 w-full cursor-pointer items-center justify-center rounded-full text-[16px] font-bold text-[#e5645c] transition-opacity hover:opacity-80 active:opacity-60"
        >
          {tt('rusDarslikQuitLesson')}
        </button>
      </div>
    </DialogOverlay>
  )
}

/**
 * Brilliant Android 1:1 to'liq ekranli "Why?" tushuntirish karuseli:
 * - Sof no-shaffof fon (`bg-pcanvas`), o'ng tepada `⌄` yopish tugmasi
 * - Markazda tushuntirish va to'g'ri javob slaydlari
 * - Pastda `←` · pagination nuqtalari · doiraviy `→` / `✓` tugmasi
 */
export function BrilliantWhyModal({
  open,
  title,
  prompt,
  correctAnswerLabel,
  correctAnswer,
  explanation,
  closeLabel,
  doneLabel,
  onClose,
  zIndex = 85,
}: {
  open: boolean
  title: string
  prompt: string
  correctAnswerLabel: string
  correctAnswer: string
  explanation: string
  closeLabel: string
  doneLabel: string
  onClose: () => void
  zIndex?: number
}) {
  const [slide, setSlide] = useState(0)
  if (!open) return null

  const cleanExplanation = explanation.trim()
  const slides: Array<{ heading: string; body: string; answerLabel?: string; answer?: string }> =
    cleanExplanation.length >= 160
      ? [
          { heading: title, body: cleanExplanation },
          { heading: prompt, body: '', answerLabel: `${correctAnswerLabel}:`, answer: correctAnswer },
        ]
      : [
          {
            heading: prompt,
            body: cleanExplanation,
            answerLabel: `${correctAnswerLabel}:`,
            answer: correctAnswer,
          },
        ]

  const safeSlide = Math.min(slide, slides.length - 1)
  const active = slides[safeSlide]
  const isLast = safeSlide >= slides.length - 1

  const handleClose = () => {
    setSlide(0)
    onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{ zIndex }}
      className="fixed inset-0 flex flex-col bg-pcanvas text-pfg"
    >
      <div className="safe-top mx-auto flex w-full max-w-[520px] items-center justify-end px-4 pt-3 pb-2">
        <button
          type="button"
          onClick={handleClose}
          aria-label={closeLabel}
          className="grid size-11 cursor-pointer place-items-center rounded-full text-pmuted transition-colors hover:bg-psurface hover:text-pfg"
        >
          <ChevronDown size={26} strokeWidth={2.3} />
        </button>
      </div>

      <div className="mx-auto flex w-full max-w-[520px] flex-1 flex-col justify-center px-6 pb-6">
        {active.answer ? (
          <div className="flex flex-col gap-5">
            {active.body && (
              <p className="text-[18px] font-medium leading-[1.6] text-pfg">
                {active.body}
              </p>
            )}
            <p className="text-[16px] font-bold leading-snug text-pmuted">{active.heading}</p>
            <div className="rounded-3xl border-2 border-psuccess bg-[rgb(var(--p-success-rgb)/0.12)] p-5">
              <p className="text-[12px] font-extrabold uppercase tracking-[0.06em] text-psuccess">
                {active.answerLabel}
              </p>
              <p className="mt-2 font-display text-[22px] font-extrabold leading-snug text-pfg">
                {active.answer}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <p className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-pprimary">
              {active.heading}
            </p>
            <p className="text-[19px] font-medium leading-[1.6] text-pfg">
              {active.body}
            </p>
          </div>
        )}
      </div>

      <div className="mx-auto flex w-full max-w-[520px] items-center justify-between px-6 pt-3 pb-[calc(1.25rem+var(--safe-bottom,0px))]">
        <button
          type="button"
          disabled={safeSlide === 0}
          onClick={() => setSlide((s) => Math.max(0, s - 1))}
          aria-label="Previous"
          className="grid size-14 cursor-pointer place-items-center rounded-full text-pfg transition-opacity hover:bg-psurface disabled:cursor-default disabled:opacity-25"
        >
          <ArrowLeft size={22} strokeWidth={2.3} />
        </button>

        <div className="flex items-center gap-2" aria-hidden="true">
          {slides.map((_, idx) => (
            <span
              key={idx}
              className={cn(
                'block size-2.5 rounded-full transition-colors',
                idx === safeSlide ? 'bg-pfg' : 'bg-plineStrong',
              )}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => (isLast ? handleClose() : setSlide((s) => Math.min(slides.length - 1, s + 1)))}
          aria-label={isLast ? doneLabel : 'Next'}
          className="grid size-14 cursor-pointer place-items-center rounded-full bg-[#383838] text-white shadow-[0_3px_0_0_#000000] transition-transform active:translate-y-[2px] active:shadow-none dark:bg-[#f2f2f2] dark:text-[#141414] dark:shadow-[0_3px_0_0_#b3b3b3]"
        >
          {isLast ? <Check size={23} strokeWidth={2.6} /> : <ArrowRight size={23} strokeWidth={2.4} />}
        </button>
      </div>
    </div>
  )
}
