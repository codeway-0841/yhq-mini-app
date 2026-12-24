import { useEffect, type ReactNode } from 'react'
import { Check, ArrowRight } from 'lucide-react'
import { useAppStore } from '../../shared/store/useAppStore'
import { useT } from '../../shared/i18n'
import { cn } from '../../shared/lib/cn'
import { playSound } from '../../shared/lib/sounds'
import { registerModal } from '../../shared/lib/navigation'
import {
  BrilliantExitDialog,
  BrilliantWhyModal,
} from '../../shared/components/BrilliantLessonChrome'
import { BrilliantPracticeHeader } from '../../shared/components/BrilliantPracticeChrome'
import { preloadBrilliantEndstateAssets } from '../../shared/components/BrilliantEndstateRive'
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
  xpReward = 15,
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
  const completedSteps = stepIndex + (checked === 'correct' ? 1 : stepIndex > 0 && isInfoStep ? 1 : 0)
  const progressPct = stepIndex === 0 && !checked
    ? 4
    : Math.max(8, Math.min(100, Math.round((completedSteps / Math.max(1, totalSteps)) * 100)))
  const dockState = checked === 'correct' ? 'correct' : checked === 'wrong' ? 'wrong' : 'exercise'

  useEffect(() => {
    preloadBrilliantEndstateAssets(['progress-intro'])
  }, [])

  const handleRequestClose = () => {
    if (stepIndex === 0 && !checked) {
      onClose()
      return
    }
    setShowExit(true)
  }

  useEffect(() => {
    if (showExit || showWhy) return
    const id = Symbol('brilliant-phase1-shell')
    return registerModal(id, () => {
      if (stepIndex === 0 && !checked) {
        onClose()
      } else {
        setShowExit(true)
      }
    })
  }, [showExit, showWhy, setShowExit, stepIndex, checked, onClose])

  const handleAdvance = () => {
    playSound(isFinalStep ? 'start-lesson' : 'continue')
    onAdvance()
  }

  const handleRetry = () => {
    playSound('skip')
    onRetry()
  }

  return (
    <div data-testid="brilliant-phase1-shell" className="fixed inset-0 z-[60] flex flex-col bg-pcanvas text-pfg select-none">
      <BrilliantPracticeHeader
        currentIndex={0}
        total={totalSteps}
        answeredCount={0}
        outcomes={{}}
        onClose={handleRequestClose}
        closeLabel={tt('darslikClose')}
        language={lang}
        progressPct={progressPct}
        dots={[{}, {}, {}]}
        streakHot={Boolean(isFinalStep || stepIndex >= Math.max(1, totalSteps - 1))}
        inFixedOverlay
      />

      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center overflow-y-auto px-5 py-4">
        <div
          data-evaluation={checked ?? undefined}
          className="brilliant-widget-stage w-full"
        >
          {children}
        </div>
      </main>

      {/* 1:1 Brilliant Bottom Dock: Exercise / Emerald Correct! (br_poly_06) / Warm Amber Not quite. (br_poly_wrong) */}
      <div
        data-state={dockState}
        className="brilliant-practice-dock px-5 pt-4 pb-[calc(1rem+var(--safe-bottom,0px))]"
      >
        <div className="mx-auto w-full max-w-[460px]">
          {checked === 'correct' && (
            <div className="brilliant-practice-feedback-pop mb-4 flex items-center justify-between gap-3">
              <div className="flex items-baseline gap-3">
                <p className="brilliant-practice-correct-title text-[22px] font-extrabold leading-tight">
                  {tt('rusDarslikLessonCorrect')}
                </p>
                <span className="brilliant-practice-correct-xp text-[15px] font-extrabold tabular-nums">
                  +{xpReward} XP
                </span>
              </div>
              <button
                type="button"
                onClick={() => { playSound('hint'); setShowWhy(true) }}
                className="brilliant-practice-chip h-11 cursor-pointer px-6 text-[15px]"
              >
                {tt('rusDarslikWhy')}
              </button>
            </div>
          )}

          {checked === 'wrong' && (
            <div className="brilliant-practice-feedback-pop mb-4 flex items-center justify-between gap-3">
              <p className="brilliant-practice-wrong-sub text-[22px] font-extrabold leading-tight">
                {isRu ? 'Почти!' : 'Yana bir oz.'}
              </p>
              <button
                type="button"
                onClick={() => { playSound('hint'); setShowWhy(true) }}
                className="brilliant-practice-secondary min-h-[44px] cursor-pointer px-5 text-[15px]"
              >
                {isRu ? 'Подсказка' : 'Yordam'}
              </button>
            </div>
          )}

          {isInfoStep ? (
            <div className="flex items-center gap-3.5">
              <div className="relative block size-14 shrink-0" aria-hidden="true">
                <PathMascot variant="avatar" animation={isFinalStep ? 'happy' : 'idle'} />
              </div>
              <button
                type="button"
                onClick={handleAdvance}
                className="brilliant-practice-check flex-1 cursor-pointer text-[16.5px]"
              >
                {isFinalStep
                  ? (finalCtaLabel ?? (isRu ? 'Продолжить' : 'Davom etish'))
                  : (isRu ? 'Продолжить' : 'Davom etish')}
              </button>
            </div>
          ) : !checked ? (
            <div className="flex items-center gap-3.5">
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
            <div className="flex items-center gap-3.5">
              <div className="relative block size-14 shrink-0 -rotate-12 transition-transform" aria-hidden="true">
                <PathMascot variant="avatar" animation="oops" />
              </div>
              <button
                type="button"
                onClick={handleRetry}
                className="brilliant-practice-action flex-1 cursor-pointer text-[16.5px]"
              >
                {isRu ? 'Попробовать снова' : 'Qayta urinish'}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3.5">
              <div className="relative block size-14 shrink-0" aria-hidden="true">
                <PathMascot variant="avatar" animation="happy" />
              </div>
              <button
                type="button"
                onClick={handleAdvance}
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
