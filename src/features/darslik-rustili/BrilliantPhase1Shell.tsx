import { useEffect, type ReactNode } from 'react'
import { Check, ArrowRight, Flag } from 'lucide-react'
import { useAppStore } from '../../shared/store/useAppStore'
import { useT } from '../../shared/i18n'
import { cn } from '../../shared/lib/cn'
import { playSound } from '../../shared/lib/sounds'
import { registerModal } from '../../shared/lib/navigation'
import {
  BrilliantExitDialog,
  BrilliantWhyModal,
} from '../../shared/components/BrilliantLessonChrome'
import {
  BrilliantConfettiBurstIcon,
  BrilliantPracticeHeader,
} from '../../shared/components/BrilliantPracticeChrome'
import { PathMascot } from '../lessons'

export interface Phase1WhyInfo {
  prompt: string
  answer: string
  explanation: string
}

interface BrilliantPhase1ShellProps {
  stepIndex: number
  totalSteps: number
  isInfoStep: boolean
  isFinalStep?: boolean
  canCheck: boolean
  checked: 'correct' | 'wrong' | null
  xpReward?: number
  showExit: boolean
  setShowExit: (open: boolean) => void
  showWhy: boolean
  setShowWhy: (open: boolean) => void
  whyInfo: Phase1WhyInfo
  onCheck: () => void
  onRetry: () => void
  onAdvance: () => void
  onClose: () => void
  finalCtaLabel?: string
  children: ReactNode
}

/**
 * Brilliant 1:1 live clue line: starts with `→`, morphs into emerald `✓` when satisfied.
 */
export function BrilliantClueRow({ satisfied, text }: { satisfied: boolean; text: string }) {
  return (
    <div className="flex items-center gap-2.5 text-[15.5px] font-semibold leading-snug">
      <span
        className={cn(
          'grid size-5 shrink-0 place-items-center rounded-full transition-colors duration-200',
          satisfied ? 'text-[#29cc57]' : 'text-pmuted',
        )}
        aria-hidden="true"
      >
        {satisfied ? <Check size={16} strokeWidth={3} /> : <ArrowRight size={15} strokeWidth={2.4} />}
      </span>
      <span className={cn('transition-colors duration-200', satisfied ? 'text-pfg' : 'text-pfg')}>
        {text}
      </span>
    </div>
  )
}

/**
 * Brilliant 1:1 Zero-Jump Tray: keeps exact min-height when all tiles are placed,
 * preventing layout jump and showing a centered status pill inside.
 */
export function BrilliantZeroJumpTray({
  empty,
  doneLabel,
  children,
}: {
  empty: boolean
  doneLabel: string
  children: ReactNode
}) {
  return (
    <div className="flex min-h-[96px] w-full items-center justify-center rounded-3xl bg-psurface px-3.5 py-4">
      {empty ? (
        <div className="flex items-center gap-2 text-[15.5px] font-extrabold text-pfg">
          <span>{doneLabel}</span>
          <span className="grid size-6 place-items-center rounded-md bg-[#29cc57] text-white">
            <Check size={15} strokeWidth={3} />
          </span>
        </div>
      ) : (
        children
      )}
    </div>
  )
}

/**
 * Senior-grade reusable 1:1 Brilliant Phase-1 Lesson Shell.
 * Implements exact Brilliant header (X | green bar + 3 upcoming dots | ⚡),
 * vertically centered pure canvas, emerald Correct! sheet, warm amber Phase-1
 * "Not quite. / Try again" sheet with tilted Koji, ExitDialog & WhyModal.
 * Always hands off cleanly to KIVVI's real TopicCheck → LessonRunner → 5-step Koji Endstate.
 */
export function BrilliantPhase1Shell({
  stepIndex,
  totalSteps,
  isInfoStep,
  isFinalStep = false,
  canCheck,
  checked,
  xpReward = 10,
  showExit,
  setShowExit,
  showWhy,
  setShowWhy,
  whyInfo,
  onCheck,
  onRetry,
  onAdvance,
  onClose,
  finalCtaLabel,
  children,
}: BrilliantPhase1ShellProps) {
  const lang = useAppStore((s) => s.settings.language)
  const tt = useT(lang)
  const isRu = lang === 'ru'
  const progressPct = Math.round(((stepIndex + 1) / Math.max(1, totalSteps)) * 100)

  useEffect(() => {
    const id = Symbol('brilliant-phase1-shell')
    return registerModal(id, () => setShowExit(true))
  }, [setShowExit])

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-pcanvas text-pfg">
      <BrilliantPracticeHeader
        currentIndex={0}
        total={totalSteps}
        answeredCount={0}
        outcomes={{}}
        onClose={() => setShowExit(true)}
        closeLabel={tt('darslikClose')}
        language={lang}
        progressPct={progressPct}
        dots={[{}, {}, {}]}
        streakHot={stepIndex >= Math.max(1, totalSteps - 2)}
      />

      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center overflow-y-auto px-5 py-4">
        {children}
      </main>

      {/* 1:1 Brilliant Bottom Dock: Normal / Emerald Correct! / Warm Amber Not quite. */}
      <div
        data-state={checked === 'correct' ? 'correct' : 'exercise'}
        className={cn(
          'brilliant-practice-dock px-4 pt-4 pb-[calc(1rem+var(--safe-bottom,0px))]',
          checked === 'wrong' && 'bg-[#3b2e07] border-t-0',
        )}
      >
        <div className="mx-auto w-full max-w-[460px]">
          {checked === 'correct' && (
            <div className="brilliant-practice-feedback-pop mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <BrilliantConfettiBurstIcon />
                <p className="brilliant-practice-correct-title text-[20px] font-extrabold leading-tight">
                  {tt('rusDarslikLessonCorrect')}
                </p>
                <span className="brilliant-practice-correct-xp text-[15px] font-extrabold tabular-nums">
                  +{xpReward} XP
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Flag size={16} className="text-pmuted opacity-75" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => { playSound('hint'); setShowWhy(true) }}
                  className="cursor-pointer rounded-full bg-[rgb(var(--p-success-rgb)/0.22)] px-4 py-1.5 text-[14px] font-extrabold text-pfg"
                >
                  {tt('rusDarslikWhy')}
                </button>
              </div>
            </div>
          )}

          {checked === 'wrong' && (
            <div className="brilliant-practice-feedback-pop mb-4 flex items-center justify-between gap-3">
              <p className="text-[20px] font-extrabold leading-tight text-white">
                {isRu ? 'Почти!' : 'Yana bir oz.'}
              </p>
              <button
                type="button"
                onClick={() => { playSound('hint'); setShowWhy(true) }}
                className="cursor-pointer rounded-full bg-[#5a4712] px-4 py-1.5 text-[14px] font-extrabold text-white"
              >
                {isRu ? 'Подсказка' : 'Yordam'}
              </button>
            </div>
          )}

          {isInfoStep ? (
            <div className="flex items-center gap-3">
              <div className="relative block size-14 shrink-0" aria-hidden="true">
                <PathMascot variant="avatar" animation={isFinalStep ? 'happy' : 'idle'} />
              </div>
              <button
                type="button"
                onClick={onAdvance}
                className="brilliant-practice-check flex-1 cursor-pointer text-[16.5px]"
              >
                {isFinalStep
                  ? (finalCtaLabel ?? tt('rusDarslikStartPractice'))
                  : (isRu ? 'Продолжить' : 'Davom etish')}
              </button>
            </div>
          ) : !checked ? (
            <div className="flex items-center gap-3">
              <div className="relative block size-14 shrink-0" aria-hidden="true">
                <PathMascot variant="avatar" animation="idle" />
              </div>
              <button
                type="button"
                disabled={!canCheck}
                onClick={onCheck}
                className="brilliant-practice-check flex-1 cursor-pointer text-[16.5px]"
              >
                {isRu ? 'Проверить' : 'Tekshirish'}
              </button>
            </div>
          ) : checked === 'wrong' ? (
            <div className="flex items-center gap-3">
              <div className="relative block size-14 shrink-0 -rotate-12 transition-transform" aria-hidden="true">
                <PathMascot variant="avatar" animation="idle" />
              </div>
              <button
                type="button"
                onClick={onRetry}
                className="h-14 flex-1 cursor-pointer rounded-full bg-[#f6b31f] font-display text-[16.5px] font-extrabold text-[#141414] shadow-[0_4px_0_#b9810c] active:translate-y-[2px] active:shadow-none"
              >
                {isRu ? 'Попробовать снова' : 'Qayta urinish'}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="relative block size-14 shrink-0" aria-hidden="true">
                <PathMascot variant="avatar" animation="happy" />
              </div>
              <button
                type="button"
                onClick={onAdvance}
                className="brilliant-practice-action flex-1 cursor-pointer text-[16.5px]"
              >
                {isRu ? 'Продолжить' : 'Davom etish'}
              </button>
            </div>
          )}
        </div>
      </div>

      <BrilliantExitDialog
        open={showExit}
        onStay={() => setShowExit(false)}
        onLeave={() => {
          setShowExit(false)
          onClose()
        }}
        zIndex={90}
      />

      <BrilliantWhyModal
        open={showWhy}
        title={tt('rusDarslikQuizExplanation')}
        prompt={whyInfo.prompt}
        correctAnswerLabel={tt('rusDarslikQuizCorrectAnswer')}
        correctAnswer={whyInfo.answer}
        explanation={whyInfo.explanation}
        closeLabel={tt('close')}
        doneLabel={tt('rusDarslikGotIt')}
        onClose={() => setShowWhy(false)}
        zIndex={85}
      />
    </div>
  )
}
