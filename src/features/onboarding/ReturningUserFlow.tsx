import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check, Sparkles, X, Zap } from 'lucide-react'
import { Button } from '../../shared/components/ui/button'
import { BrilliantEndstateRive } from '../../shared/components/BrilliantEndstateRive'
import { useAppStore } from '../../shared/store/useAppStore'
import { useSubjectStore } from '../../shared/store/useSubjectStore'
import { useQuestionsStore } from '../../shared/store/useQuestionsStore'
import { selectDailyStreak, useDailyStore } from '../../shared/store/useDailyStore'
import { useCountUp } from '../../shared/hooks/useCountUp'
import { haptics } from '../../platform/haptics'
import { playSound } from '../../shared/lib/sounds'
import { questionKey } from '../../../shared/subjects'
import type { Question } from '../../shared/api'
import type { RuxAbsenceTier } from './rux-state'

export interface ReturningUserFlowProps {
  tier: RuxAbsenceTier
  /** Rejimlar → Qaytish (RUX) preview rejimi: yakuniy streak/charge ekranlari ham ko‘rsatiladi. */
  preview?: boolean
  onFinish: (destination?: 'home' | 'mistakes') => void
}

type RuxStage = 'welcome' | 'loading' | 'quiz' | 'score' | 'xp' | 'streak' | 'charge'
type SlotResult = 'pending' | 'correct' | 'wrong' | 'skipped'

const REVIEW_COUNT = 3
const LOADER_MIN_MS = 750

function resolveDark(theme: 'dark' | 'light' | 'system'): boolean {
  if (theme === 'dark') return true
  if (theme === 'light') return false
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    } catch {
      return true
    }
  }
  return true
}

/** 3 ta tezkor takrorlash savolini tanlaydi: avval xato qilinganlar, keyin yechilganlar, keyin tasodifiy. */
function pickQuickReviewQuestions(
  questions: Question[],
  subjectId: string,
  wrongByTicket: Record<string, number>,
  solvedQuestions: string[],
): Question[] {
  const playable = questions.filter((q) => Array.isArray(q.options) && q.options.length >= 2)
  if (playable.length <= REVIEW_COUNT) return playable

  const wrongPool: Question[] = []
  const solvedPool: Question[] = []
  const freshPool: Question[] = []
  const solvedSet = new Set(solvedQuestions)

  for (const q of playable) {
    const key = questionKey(subjectId, q.id)
    if ((wrongByTicket[key] ?? 0) > 0) {
      wrongPool.push(q)
    } else if (solvedSet.has(key)) {
      solvedPool.push(q)
    } else {
      freshPool.push(q)
    }
  }

  const pickFrom = (arr: Question[], need: number): Question[] => {
    if (need <= 0 || arr.length === 0) return []
    const copy = [...arr]
    const out: Question[] = []
    while (copy.length > 0 && out.length < need) {
      const idx = Math.floor(Math.random() * copy.length)
      out.push(copy.splice(idx, 1)[0])
    }
    return out
  }

  const chosen: Question[] = []
  chosen.push(...pickFrom(wrongPool, REVIEW_COUNT - chosen.length))
  chosen.push(...pickFrom(solvedPool, REVIEW_COUNT - chosen.length))
  chosen.push(...pickFrom(freshPool, REVIEW_COUNT - chosen.length))
  return chosen.slice(0, REVIEW_COUNT)
}

/**
 * Brilliant Android 1:1 Returning User Experience (RUX):
 * Welcome (`rux_short` / `rux_long`) → Lesson Loader → 3-savollik Tezkor takrorlash
 * → Natija (1/3..3/3) → Jami XP → Streak Spark → Streak Charge → Bosh sahifa.
 */
export default function ReturningUserFlow({
  tier,
  preview = false,
  onFinish,
}: ReturningUserFlowProps) {
  const language = useAppStore((s) => s.settings.language)
  const theme = useAppStore((s) => s.settings.theme)
  const wrongByTicket = useAppStore((s) => s.wrongByTicket)
  const solvedQuestions = useAppStore((s) => s.solvedQuestions)
  const submitAnswer = useAppStore((s) => s.submitAnswer)
  const subjectId = useSubjectStore((s) => s.subjectId)
  const dailyStreak = useDailyStore((s) => selectDailyStreak(s, subjectId))
  const clearCelebration = useDailyStore((s) => s.clearCelebration)

  const ru = language === 'ru'
  const isDark = resolveDark(theme)

  const [stage, setStage] = useState<RuxStage>('welcome')
  const [reviewQuestions, setReviewQuestions] = useState<Question[]>([])
  const [index, setIndex] = useState(0)
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [checkedState, setCheckedState] = useState<{
    correct: boolean
    correctAnswer: string | null
    xpDelta: number
  } | null>(null)
  const [slots, setSlots] = useState<SlotResult[]>(['pending', 'pending', 'pending'])
  const [earnedXp, setEarnedXp] = useState(0)
  const [streakInfo, setStreakInfo] = useState<{
    streak: number
    showStreak: boolean
    showCharge: boolean
    chargeSaved: boolean
  }>({
    streak: Math.max(1, dailyStreak),
    showStreak: preview,
    showCharge: preview,
    chargeSaved: false,
  })
  const [loadFailed, setLoadFailed] = useState(false)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const totalCount = reviewQuestions.length || REVIEW_COUNT
  const correctCount = useMemo(() => slots.filter((s) => s === 'correct').length, [slots])
  const hasMistakesOrSkips = useMemo(
    () => slots.slice(0, totalCount).some((s) => s === 'wrong' || s === 'skipped'),
    [slots, totalCount],
  )
  const animatedXp = useCountUp(stage === 'xp' ? earnedXp : 0, 650)

  const finishFlow = useCallback(
    (dest: 'home' | 'mistakes' = 'home') => {
      // RUX ichida streak/charge sahnalari allaqachon ko'rsatildi — dublikat modal chiqmasin
      clearCelebration()
      haptics.selection()
      onFinish(dest)
    },
    [clearCelebration, onFinish],
  )

  const startQuickReview = useCallback(async () => {
    haptics.impact('medium')
    setLoadFailed(false)
    setStage('loading')
    const startedAt = Date.now()

    try {
      const store = useQuestionsStore.getState()
      if (!store.loaded || store.subjectId !== subjectId || store.questions.length === 0) {
        await store.load(language, subjectId)
      }
      const ready = useQuestionsStore.getState().questions
      const picked = pickQuickReviewQuestions(ready, subjectId, wrongByTicket, solvedQuestions)

      const elapsed = Date.now() - startedAt
      if (elapsed < LOADER_MIN_MS) {
        await new Promise((r) => setTimeout(r, LOADER_MIN_MS - elapsed))
      }
      if (!mountedRef.current) return

      if (picked.length === 0) {
        setLoadFailed(true)
        setStage('welcome')
        return
      }

      setReviewQuestions(picked)
      setSlots(picked.map(() => 'pending'))
      setIndex(0)
      setSelectedOpt(null)
      setCheckedState(null)
      setStage('quiz')
    } catch {
      if (!mountedRef.current) return
      setLoadFailed(true)
      setStage('welcome')
    }
  }, [language, subjectId, wrongByTicket, solvedQuestions])

  const currentQuestion = reviewQuestions[index] ?? null

  const advanceQuestion = useCallback(() => {
    haptics.selection()
    setSelectedOpt(null)
    setCheckedState(null)
    if (index + 1 < reviewQuestions.length) {
      setIndex((i) => i + 1)
    } else {
      clearCelebration()
      setStage('score')
    }
  }, [index, reviewQuestions.length, clearCelebration])

  const handleSkip = useCallback(() => {
    if (submitting || checkedState) return
    setSlots((prev) => prev.map((v, i) => (i === index ? 'skipped' : v)))
    advanceQuestion()
  }, [submitting, checkedState, index, advanceQuestion])

  const handleCheck = useCallback(async () => {
    if (!currentQuestion || !selectedOpt || submitting || checkedState) return
    setSubmitting(true)
    try {
      const outcome = await submitAnswer(currentQuestion.id, selectedOpt)
      if (!mountedRef.current) return

      if (outcome && !('fatal' in outcome)) {
        const isCorrect = outcome.correct === true
        const xpDelta = outcome.xpEarned > 0 ? outcome.xpEarned : isCorrect ? 15 : 0
        setSlots((prev) => prev.map((v, i) => (i === index ? (isCorrect ? 'correct' : 'wrong') : v)))
        if (xpDelta > 0) setEarnedXp((x) => x + xpDelta)
        if (isCorrect) {
          haptics.success()
          playSound('correct')
        } else {
          haptics.error()
          playSound('incorrect')
        }

        // Server qaytargan streak / charge holatini saqlab qo'yamiz (yakuniy sahnalar uchun)
        const daily = useDailyStore.getState()
        if (daily.celebrationStreak !== null) {
          setStreakInfo({
            streak: daily.celebrationStreak,
            showStreak: true,
            showCharge: Boolean(daily.celebrationMeta?.chargeEarned || daily.celebrationMeta?.chargeSaved || preview),
            chargeSaved: Boolean(daily.celebrationMeta?.chargeSaved),
          })
          daily.clearCelebration()
        }

        setCheckedState({
          correct: isCorrect,
          correctAnswer: outcome.correctAnswer ?? null,
          xpDelta,
        })
      } else {
        // Offline/network xatoda ham user qotib qolmasin
        setSlots((prev) => prev.map((v, i) => (i === index ? 'skipped' : v)))
        advanceQuestion()
      }
    } finally {
      if (mountedRef.current) setSubmitting(false)
    }
  }, [currentQuestion, selectedOpt, submitting, checkedState, submitAnswer, index, preview, advanceQuestion])

  const canvasBg = isDark ? 'bg-[#141414] text-white' : 'bg-white text-[#141414]'
  const mutedText = isDark ? 'text-[#A1A1AA]' : 'text-[#52525B]'

  return (
    <main
      data-theme={isDark ? 'dark' : 'light'}
      className={`first-launch-screen fixed inset-0 z-50 flex flex-col overflow-hidden select-none ${canvasBg}`}
    >
      {/* 1. RUX WELCOME (`br_01.png` — Koji kitob/portfel bilan qaytish) */}
      {stage === 'welcome' && (
        <div className="mx-auto flex h-full w-full max-w-[440px] flex-col justify-between px-5 pt-[calc(var(--safe-top,0px)+14px)] pb-[calc(1.25rem+var(--safe-bottom,0px))]">
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => finishFlow('home')}
              aria-label={ru ? 'Закрыть' : 'Yopish'}
              className={`grid size-10 cursor-pointer place-items-center rounded-full transition-colors ${
                isDark ? 'text-[#A1A1AA] hover:bg-white/10 hover:text-white' : 'text-[#71717A] hover:bg-black/5 hover:text-[#141414]'
              }`}
            >
              <X size={22} />
            </button>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="aspect-square w-full max-w-[300px]">
              <BrilliantEndstateRive
                kind={tier === 'long' ? 'rux-long' : 'rux-short'}
                dark={isDark}
                label={ru ? 'С возвращением' : 'Qaytganingiz bilan'}
                className="size-full"
              />
            </div>

            <h1 className="mt-4 max-w-[300px] whitespace-pre-line text-balance text-[28px] font-bold leading-[34px] tracking-tight">
              {tier === 'long'
                ? (ru ? 'Привет!\nВернёмся к занятиям?' : 'Salom!\nDarsga qaytamizmi?')
                : (ru ? 'С возвращением!\nПродолжим обучение?' : 'Qaytganingiz bilan!\nDavom etamizmi?')}
            </h1>

            {loadFailed && (
              <p role="alert" className="mt-3 text-[13px] font-semibold text-pdanger">
                {ru ? 'Не удалось загрузить вопросы — попробуйте снова' : 'Savollarni yuklab bo‘lmadi — qayta urinib ko‘ring'}
              </p>
            )}
          </div>

          <div className="flex w-full flex-col gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              block
              onClick={() => void startQuickReview()}
            >
              {ru ? 'Быстрое повторение' : 'Tezkor takrorlash'}
            </Button>
          </div>
        </div>
      )}

      {/* 2. LESSON LOADER (`br_02.png` — Koji pastga sho‘ng‘ish animatsiyasi) */}
      {stage === 'loading' && (
        <div
          role="status"
          aria-live="polite"
          className="relative flex h-full w-full items-center justify-center"
        >
          <BrilliantEndstateRive
            kind="lesson-loader"
            dark={isDark}
            fit="cover"
            label={ru ? 'Загрузка обзора…' : 'Takrorlash yuklanmoqda…'}
            className="size-full"
          />
          <span className="sr-only">
            {ru ? 'Загрузка быстрого обзора' : 'Tezkor takrorlash yuklanmoqda'}
          </span>
        </div>
      )}

      {/* 3. 3-SAVOLLIK QUICK REVIEW (`br_03.png` – `br_07.png`) */}
      {stage === 'quiz' && currentQuestion && (
        <div className="mx-auto flex h-full w-full max-w-[520px] flex-col justify-between">
          {/* Header: X + 3 nuqtali progress + ⚡ */}
          <header className="flex shrink-0 items-center justify-between px-4 pt-[calc(var(--safe-top,0px)+14px)] pb-3">
            <button
              type="button"
              onClick={() => finishFlow('home')}
              aria-label={ru ? 'Закрыть' : 'Yopish'}
              className={`grid size-10 cursor-pointer place-items-center rounded-full transition-colors ${
                isDark ? 'text-[#A1A1AA] hover:bg-white/10 hover:text-white' : 'text-[#71717A] hover:bg-black/5 hover:text-[#141414]'
              }`}
            >
              <X size={22} />
            </button>

            <div
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={totalCount}
              aria-valuenow={index + 1}
              className="flex items-center gap-2.5"
            >
              {slots.slice(0, totalCount).map((state, i) => {
                const isCurrent = i === index
                const dotCls =
                  state === 'correct'
                    ? 'bg-[#29CC57]'
                    : state === 'wrong'
                      ? 'bg-[#EF4444]'
                      : state === 'skipped'
                        ? isDark ? 'bg-white/70' : 'bg-[#71717A]'
                        : isCurrent
                          ? isDark ? 'bg-white/40 ring-4 ring-white/15' : 'bg-[#141414]/35 ring-4 ring-black/10'
                          : isDark ? 'bg-white/15' : 'bg-black/15'
                return (
                  <span
                    key={i}
                    className={`block size-3 rounded-full transition-all duration-200 ${dotCls}`}
                  />
                )
              })}
            </div>

            <div className={`flex items-center gap-1 text-[14px] font-bold ${mutedText}`}>
              <Zap size={18} strokeWidth={2.3} className={dailyStreak > 0 ? 'fill-[#F59E0B] text-[#F59E0B]' : ''} />
              {dailyStreak > 0 && <span>{dailyStreak}</span>}
            </div>
          </header>

          {/* Savol matni + variantlar */}
          <div className="flex-1 overflow-y-auto px-5 py-3">
            <h2 className="text-[19px] font-bold leading-[26px] tracking-tight">
              {currentQuestion.text}
            </h2>

            {currentQuestion.image && (
              <div className="mt-4 overflow-hidden rounded-2xl bg-black/10">
                <img
                  src={currentQuestion.image}
                  alt=""
                  className="max-h-[190px] w-full object-contain"
                />
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2.5" role="radiogroup">
              {currentQuestion.options.map((opt) => {
                const isPicked = selectedOpt === opt.id
                const isCorrectOpt = checkedState?.correctAnswer === opt.id
                const isWrongPick = Boolean(checkedState && !checkedState.correct && isPicked)

                const optCls = isCorrectOpt
                  ? 'border-[#29CC57] bg-[#29CC57]/15 text-[#29CC57]'
                  : isWrongPick
                    ? 'border-[#EF4444] bg-[#EF4444]/15 text-[#EF4444]'
                    : isPicked
                      ? isDark
                        ? 'border-white bg-white/12 text-white'
                        : 'border-[#141414] bg-black/[0.06] text-[#141414]'
                      : isDark
                        ? 'border-white/12 bg-[#1D1D20] text-white/90 hover:border-white/25'
                        : 'border-[#E4E4E7] bg-[#F7F7F8] text-[#141414] hover:border-[#A1A1AA]'

                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={isPicked}
                    disabled={Boolean(checkedState) || submitting}
                    onClick={() => {
                      haptics.selection()
                      setSelectedOpt(opt.id)
                    }}
                    className={`flex min-h-[54px] w-full cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[15px] font-medium leading-snug transition-colors disabled:cursor-default ${optCls}`}
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-current/10 text-[13px] font-bold">
                      {isCorrectOpt ? <Check size={15} strokeWidth={2.8} /> : opt.id}
                    </span>
                    <span className="flex-1">{opt.text}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Pastki tugmalar yoki natija drawer'i (`br_06.png`) */}
          {checkedState ? (
            <div
              role="status"
              aria-live="polite"
              className={`shrink-0 px-5 pt-4 pb-[calc(1.25rem+var(--safe-bottom,0px))] ${
                checkedState.correct
                  ? isDark ? 'bg-[#0D2E18]' : 'bg-[#ECFDF3]'
                  : isDark ? 'bg-[#331416]' : 'bg-[#FEF2F2]'
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className={`text-[18px] font-bold ${checkedState.correct ? 'text-[#29CC57]' : 'text-[#EF4444]'}`}>
                    {checkedState.correct
                      ? (ru ? 'Верно!' : 'To‘g‘ri!')
                      : (ru ? 'Не совсем' : 'Xato javob')}
                  </span>
                  {checkedState.xpDelta > 0 && (
                    <span className="text-[15px] font-bold text-[#29CC57]">
                      +{checkedState.xpDelta} XP
                    </span>
                  )}
                </div>
              </div>
              <Button
                type="button"
                variant={checkedState.correct ? 'green' : 'secondary'}
                size="lg"
                block
                onClick={advanceQuestion}
              >
                {ru ? 'Продолжить' : 'Davom etish'}
              </Button>
            </div>
          ) : (
            <footer className="flex shrink-0 items-center gap-3 px-5 pt-3 pb-[calc(1.25rem+var(--safe-bottom,0px))]">
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={submitting}
                onClick={handleSkip}
                className="px-5"
              >
                {ru ? 'Пропустить' : 'O‘tkazish'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                block
                disabled={!selectedOpt || submitting}
                loading={submitting}
                onClick={() => void handleCheck()}
              >
                {ru ? 'Проверить' : 'Tekshirish'}
              </Button>
            </footer>
          )}
        </div>
      )}

      {/* 4. NATIJA (`br_08.png` — 1/3..3/3) */}
      {stage === 'score' && (
        <div className="mx-auto flex h-full w-full max-w-[440px] flex-col justify-between px-5 pt-[calc(var(--safe-top,0px)+24px)] pb-[calc(1.25rem+var(--safe-bottom,0px))] text-center">
          <div className="flex flex-1 flex-col items-center justify-center">
            <div className="size-[220px]">
              <BrilliantEndstateRive
                kind="lesson"
                dark={isDark}
                lessonTrigger={correctCount >= 2 ? 'kojiFlip' : 'kojiFail'}
                label={ru ? 'Результат обзора' : 'Takrorlash natijasi'}
                className="size-full"
              />
            </div>

            <div className="mt-2 flex items-baseline justify-center gap-1 font-bold tracking-tight">
              <span className="text-[48px] leading-none">{correctCount}</span>
              <span className={`text-[24px] ${mutedText}`}>/{totalCount}</span>
            </div>

            <h1 className="mt-5 text-[24px] font-bold leading-tight">
              {correctCount === totalCount
                ? (ru ? 'Отличное возвращение!' : 'Ajoyib qaytish!')
                : correctCount >= 2
                  ? (ru ? 'Хороший старт!' : 'Yaxshi boshlanish!')
                  : (ru ? 'Нужно ещё немного практики!' : 'Yana biroz mashq kerak!')}
            </h1>
          </div>

          <div className="flex w-full flex-col gap-3">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              block
              onClick={() => {
                haptics.selection()
                setStage('xp')
              }}
            >
              {ru ? 'Продолжить' : 'Davom etish'}
            </Button>

            {hasMistakesOrSkips && (
              <Button
                type="button"
                variant="outline"
                size="lg"
                block
                onClick={() => finishFlow('mistakes')}
              >
                {ru ? 'Разобрать ошибки' : 'Xatolarni ko‘rish'}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* 5. JAMI XP (`br_09.png` — Koji + 3D gantel + TOTAL XP) */}
      {stage === 'xp' && (
        <div className="mx-auto flex h-full w-full max-w-[440px] flex-col justify-between px-5 pt-[calc(var(--safe-top,0px)+24px)] pb-[calc(1.25rem+var(--safe-bottom,0px))] text-center">
          <div className="flex flex-1 flex-col items-center justify-center">
            <div className="size-[230px]">
              <BrilliantEndstateRive
                kind="practice"
                dark={isDark}
                practiceTrigger={
                  correctCount === totalCount
                    ? 'play100'
                    : correctCount >= 1
                      ? 'play50Plus'
                      : 'playFailure'
                }
                label={ru ? 'Заработанный опыт' : 'Olingan XP'}
                className="size-full"
              />
            </div>

            <h1 className="mt-3 text-[26px] font-bold leading-tight">
              {correctCount === totalCount
                ? (ru ? 'Безупречно!' : 'Zo‘r natija!')
                : (ru ? 'Отличная разминка!' : 'Ajoyib mashq!')}
            </h1>
            <p className={`mt-1.5 text-[15px] ${mutedText}`}>
              {ru
                ? 'Продолжайте решать каждый день'
                : 'Har kuni oz-ozdan davom eting'}
            </p>

            <div className="mt-6 flex flex-col items-center">
              <span className={`text-[12px] font-bold tracking-[0.08em] uppercase ${mutedText}`}>
                {ru ? 'ВСЕГО XP' : 'JAMI XP'}
              </span>
              <div className="mt-1 flex items-center gap-1.5 text-[42px] font-extrabold leading-none text-[#29CC57]">
                <span>{animatedXp}</span>
                <Sparkles size={22} className="fill-[#29CC57]" />
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="lg"
            block
            onClick={() => {
              haptics.selection()
              if (streakInfo.showStreak) {
                setStage('streak')
              } else {
                finishFlow('home')
              }
            }}
          >
            {ru ? 'Продолжить' : 'Davom etish'}
          </Button>
        </div>
      )}

      {/* 6. STREAK SPARK (`br_10.png`) */}
      {stage === 'streak' && (
        <div className="mx-auto flex h-full w-full max-w-[440px] flex-col justify-between px-5 pt-[calc(var(--safe-top,0px)+24px)] pb-[calc(1.25rem+var(--safe-bottom,0px))] text-center">
          <div className="flex flex-1 flex-col items-center justify-center">
            <div className="size-[250px]">
              <BrilliantEndstateRive
                kind="streak"
                variant={1}
                dark={isDark}
                label={ru ? 'Серия запущена' : 'Seriya boshlandi'}
                className="size-full"
              />
            </div>

            <div className="mt-2 text-[44px] font-extrabold leading-none">
              {streakInfo.streak}
            </div>
            <p className={`mt-3 text-[20px] font-bold ${mutedText}`}>
              {streakInfo.streak <= 1
                ? (ru ? 'Вы запустили новую серию!' : 'Yangi seriyani boshladingiz!')
                : (ru ? 'Серия продолжена!' : 'Seriyangiz davom etdi!')}
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="lg"
            block
            onClick={() => {
              haptics.selection()
              if (streakInfo.showCharge) {
                setStage('charge')
              } else {
                finishFlow('home')
              }
            }}
          >
            {ru ? 'Продолжить' : 'Davom etish'}
          </Button>
        </div>
      )}

      {/* 7. STREAK CHARGE (`br_11.png`) */}
      {stage === 'charge' && (
        <div className="mx-auto flex h-full w-full max-w-[440px] flex-col justify-between px-5 pt-[calc(var(--safe-top,0px)+24px)] pb-[calc(1.25rem+var(--safe-bottom,0px))] text-center">
          <div className="flex flex-1 flex-col items-center justify-center">
            <div className="size-[250px]">
              <BrilliantEndstateRive
                kind="charge"
                dark={isDark}
                label={ru ? 'Заряд серии' : 'Seriya zaryadi'}
                className="size-full"
              />
            </div>

            <h1 className="mt-3 text-[25px] font-bold leading-tight">
              {streakInfo.chargeSaved
                ? (ru ? 'Заряд спас вашу серию!' : 'Zaryad seriyangizni saqlab qoldi!')
                : (ru ? 'Вы получили Заряд серии!' : 'Seriya zaryadi oldingiz!')}
            </h1>
            <p className={`mt-2 max-w-[290px] text-[15px] leading-snug ${mutedText}`}>
              {ru
                ? 'Заряды сохраняют серию, если вы пропустите день'
                : 'Bir kun o‘tkazib yuborsangiz ham zaryad seriyangizni saqlab qoladi'}
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="lg"
            block
            onClick={() => finishFlow('home')}
          >
            {ru ? 'На главную' : 'Bosh sahifaga o‘tish'}
          </Button>
        </div>
      )}
    </main>
  )
}
