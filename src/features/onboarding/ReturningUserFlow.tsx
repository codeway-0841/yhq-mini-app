import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { X } from 'lucide-react'
import {
  BrilliantEndstateRive,
  preloadBrilliantEndstateAssets,
} from '../../shared/components/BrilliantEndstateRive'
import {
  BrilliantCopyContainer,
  BrilliantEndstateShell,
  BrilliantRiveContainer,
} from '../../shared/components/BrilliantEndstateShell'
import {
  BrilliantChargeStage,
  BrilliantSparkleStar,
  BrilliantStreakCalendar,
} from '../../shared/components/BrilliantCompletionContent'
import {
  BrilliantPracticeFeedbackDock,
  BrilliantPracticeHeader,
  type BrilliantPracticeDot,
} from '../../shared/components/BrilliantPracticeChrome'
import { BrilliantWhyModal } from '../../shared/components/BrilliantLessonChrome'
import MathText from '../../shared/components/MathText'
import { PathMascot } from '../lessons'
import { OptionButton, formatImageSrc, useImagePreload } from '../test'
import { api, type Question } from '../../shared/api'
import { useT } from '../../shared/i18n'
import { useAppStore } from '../../shared/store/useAppStore'
import { useSubjectStore } from '../../shared/store/useSubjectStore'
import { useQuestionsStore } from '../../shared/store/useQuestionsStore'
import { selectDailyStreak, useDailyStore } from '../../shared/store/useDailyStore'
import { useCountUp } from '../../shared/hooks/useCountUp'
import { haptics } from '../../platform/haptics'
import { playSound } from '../../shared/lib/sounds'
import { questionKey } from '../../../shared/subjects'
import type { RuxAbsenceTier } from './rux-state'

export interface ReturningUserFlowProps {
  tier: RuxAbsenceTier
  /** Rejimlar → Qaytish (RUX) preview rejimi: yakuniy streak/charge ekranlari ham ko‘rsatiladi. */
  preview?: boolean
  onFinish: (destination?: 'home' | 'mistakes') => void
}

type RuxStage = 'welcome' | 'loading' | 'quiz' | 'score' | 'xp' | 'streak' | 'charge'
type SlotResult = 'pending' | 'correct' | 'wrong'

const REVIEW_COUNT = 3
const LOADER_MIN_MS = 750
const FIRST_IMAGE_PRELOAD_TIMEOUT_MS = 1500

/**
 * Rasmni yuklab, brauzer xotirasida decode qiladi — `quiz` ekrani ochilgandayoq
 * rasm 0ms da tayyor turishi uchun (timeout bilan: sekin tarmoqda oqim qotmaydi).
 */
function preloadAndDecodeImage(
  src: string | undefined,
  keepAlive?: HTMLImageElement[],
  timeoutMs = FIRST_IMAGE_PRELOAD_TIMEOUT_MS,
): Promise<boolean> {
  if (!src || typeof Image === 'undefined') return Promise.resolve(false)
  return new Promise((resolve) => {
    let settled = false
    const done = (loaded: boolean) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(loaded)
    }
    const timer = setTimeout(() => done(false), timeoutMs)
    const img = new Image()
    img.decoding = 'async'
    keepAlive?.push(img)
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => done(true), () => done(true))
      } else {
        done(true)
      }
    }
    img.onerror = () => done(false)
    img.src = src
    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        img.decode().then(() => done(true), () => done(true))
      } else {
        done(true)
      }
    }
  })
}

/** Rive WASM / .riv yuklanguncha 0ms da chiqadigan yengil inline SVG Koji posteri. */
function InstantKojiPoster({ tone = 'green' }: { tone?: 'green' | 'gold' }) {
  const fill = tone === 'gold' ? '#f5c417' : '#29cc57'
  const glow = tone === 'gold' ? 'rgba(245,196,23,0.18)' : 'rgba(41,204,87,0.18)'
  return (
    <div
      aria-hidden="true"
      className="grid size-28 place-items-center rounded-full"
      style={{ background: `radial-gradient(circle, ${glow} 0%, transparent 72%)` }}
    >
      <svg viewBox="0 0 80 80" width="76" height="76" fill="none">
        <path
          d="M40 8C48.5 8 55 15.5 61 21.5C67 27.5 72 32.5 72 40C72 47.5 67 52.5 61 58.5C55 64.5 48.5 72 40 72C31.5 72 25 64.5 19 58.5C13 52.5 8 47.5 8 40C8 32.5 13 27.5 19 21.5C25 15.5 31.5 8 40 8Z"
          fill={fill}
        />
        <rect x="27" y="30" width="26" height="17" rx="8.5" fill="#ffffff" />
        <rect x="34" y="35" width="12" height="12" rx="3" fill="#141414" />
      </svg>
    </div>
  )
}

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
 * Qaytgan foydalanuvchi oqimi (RUX) — tayyor Darslik/Test komponentlari asosida:
 * `BrilliantEndstateShell` + `BrilliantPracticeHeader` + `OptionButton` + `BrilliantPracticeFeedbackDock` + `BrilliantWhyModal`.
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
  const tt = useT(language)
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
  const [showWhy, setShowWhy] = useState(false)
  const [explanations, setExplanations] = useState<Record<number, string>>({})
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
  const [imageReadyId, setImageReadyId] = useState<number | null>(null)
  const mountedRef = useRef(true)
  const preloadedImgsRef = useRef<HTMLImageElement[]>([])
  const prefetchedRef = useRef<{
    key: string
    promise: Promise<{ questions: Question[]; firstImagePromise: Promise<boolean> } | null>
  } | null>(null)

  useImagePreload(reviewQuestions, index)

  useEffect(() => {
    mountedRef.current = true
    preloadBrilliantEndstateAssets([
      tier === 'long' ? 'rux-long' : 'rux-short',
      'lesson-loader',
      'lesson',
      'practice',
      'streak',
      'charge',
    ])

    // Welcome ekrani ko'rinib turgan 1–3 soniyada savollar va ularning rasmlarini
    // oldindan yuklab qo'yamiz — foydalanuvchi tugmani bosganda rasm 0ms da tayyor turadi.
    const cacheKey = `${subjectId}::${language}`
    let cancelled = false
    const promise = (async () => {
      try {
        const store = useQuestionsStore.getState()
        if (!store.loaded || store.subjectId !== subjectId || store.questions.length === 0) {
          await store.load(language, subjectId)
        }
        if (cancelled) return null
        const ready = useQuestionsStore.getState().questions
        const state = useAppStore.getState()
        const picked = pickQuickReviewQuestions(ready, subjectId, state.wrongByTicket, state.solvedQuestions)
        if (picked.length === 0) return null

        const firstImgSrc = formatImageSrc(picked[0]?.image)
        const firstImagePromise = preloadAndDecodeImage(firstImgSrc, preloadedImgsRef.current, 3500)
        picked.slice(1).forEach((q) => {
          const src = formatImageSrc(q.image)
          if (src && typeof Image !== 'undefined') {
            const pre = new Image()
            pre.decoding = 'async'
            pre.src = src
            preloadedImgsRef.current.push(pre)
          }
        })
        return { questions: picked, firstImagePromise }
      } catch {
        return null
      }
    })()
    prefetchedRef.current = { key: cacheKey, promise }

    return () => {
      cancelled = true
      mountedRef.current = false
      preloadedImgsRef.current = []
    }
  }, [tier, subjectId, language])

  const totalCount = reviewQuestions.length || REVIEW_COUNT
  const correctCount = useMemo(() => slots.filter((s) => s === 'correct').length, [slots])
  const hasMistakes = useMemo(
    () => slots.slice(0, totalCount).some((s) => s === 'wrong'),
    [slots, totalCount],
  )
  const animatedXp = useCountUp(stage === 'xp' ? earnedXp : 0, 650)

  const finishFlow = useCallback(
    (dest: 'home' | 'mistakes' = 'home') => {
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
      const cacheKey = `${subjectId}::${language}`
      let picked: Question[]
      let firstImagePromise: Promise<boolean>

      const prefetched =
        prefetchedRef.current?.key === cacheKey
          ? await prefetchedRef.current.promise
          : null

      if (prefetched && prefetched.questions.length > 0) {
        picked = prefetched.questions
        firstImagePromise = prefetched.firstImagePromise
      } else {
        const store = useQuestionsStore.getState()
        if (!store.loaded || store.subjectId !== subjectId || store.questions.length === 0) {
          await store.load(language, subjectId)
        }
        const ready = useQuestionsStore.getState().questions
        picked = pickQuickReviewQuestions(ready, subjectId, wrongByTicket, solvedQuestions)

        const firstImgSrc = formatImageSrc(picked[0]?.image)
        firstImagePromise = preloadAndDecodeImage(firstImgSrc, preloadedImgsRef.current)
        picked.slice(1).forEach((q) => {
          const src = formatImageSrc(q.image)
          if (src && typeof Image !== 'undefined') {
            const pre = new Image()
            pre.decoding = 'async'
            pre.src = src
            preloadedImgsRef.current.push(pre)
          }
        })
      }

      const elapsed = Date.now() - startedAt
      const remainingMinMs = Math.max(0, LOADER_MIN_MS - elapsed)
      const [, firstImgLoaded] = await Promise.all([
        remainingMinMs > 0 ? new Promise((r) => setTimeout(r, remainingMinMs)) : Promise.resolve(),
        Promise.race([
          firstImagePromise,
          new Promise<boolean>((r) => setTimeout(() => r(false), FIRST_IMAGE_PRELOAD_TIMEOUT_MS)),
        ]),
      ])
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
      setShowWhy(false)
      setImageReadyId(firstImgLoaded ? picked[0].id : null)
      setStage('quiz')
    } catch {
      if (!mountedRef.current) return
      setLoadFailed(true)
      setStage('welcome')
    }
  }, [language, subjectId, wrongByTicket, solvedQuestions])

  const currentQuestion = reviewQuestions[index] ?? null

  const advanceQuestion = useCallback(() => {
    playSound('continue')
    haptics.selection()
    setSelectedOpt(null)
    setCheckedState(null)
    setShowWhy(false)
    if (index + 1 < reviewQuestions.length) {
      setIndex((i) => i + 1)
    } else {
      clearCelebration()
      setStage('score')
    }
  }, [index, reviewQuestions.length, clearCelebration])

  const handleOpenExplain = useCallback(() => {
    setShowWhy(true)
    if (!currentQuestion || explanations[currentQuestion.id] !== undefined) return
    api.getExplanation(currentQuestion.id, language)
      .then((res) => {
        if (!mountedRef.current) return
        if (res.text) {
          setExplanations((prev) => ({ ...prev, [currentQuestion.id]: res.text! }))
        }
      })
      .catch(() => {})
  }, [currentQuestion, explanations, language])

  const handleCheck = useCallback(async () => {
    if (!currentQuestion || !selectedOpt || submitting || checkedState) return
    setSubmitting(true)
    try {
      const outcome = await submitAnswer(currentQuestion.id, selectedOpt)
      if (!mountedRef.current) return

      if (outcome && !('fatal' in outcome) && outcome.correct !== null) {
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
        const localCorrectId =
          (currentQuestion as { correctAnswer?: string }).correctAnswer?.trim() ||
          ((preview || import.meta.env.DEV)
            ? (currentQuestion.options[0]?.id ?? null)
            : null)

        if (localCorrectId) {
          const isCorrect = selectedOpt.trim().toUpperCase() === localCorrectId.trim().toUpperCase()
          const xpDelta = isCorrect ? 15 : 0
          setSlots((prev) => prev.map((v, i) => (i === index ? (isCorrect ? 'correct' : 'wrong') : v)))
          if (xpDelta > 0) setEarnedXp((x) => x + xpDelta)
          if (isCorrect) {
            haptics.success()
            playSound('correct')
          } else {
            haptics.error()
            playSound('incorrect')
          }
          setCheckedState({
            correct: isCorrect,
            correctAnswer: localCorrectId,
            xpDelta,
          })
        } else {
          setSlots((prev) => prev.map((v, i) => (i === index ? 'wrong' : v)))
          advanceQuestion()
        }
      }
    } finally {
      if (mountedRef.current) setSubmitting(false)
    }
  }, [currentQuestion, selectedOpt, submitting, checkedState, submitAnswer, index, preview, advanceQuestion])

  const outcomesMap = useMemo(() => {
    const out: Record<number, 'correct' | 'wrong'> = {}
    slots.forEach((st, idx) => {
      if (st === 'correct' || st === 'wrong') out[idx] = st
    })
    return out
  }, [slots])

  const practiceDots = useMemo<BrilliantPracticeDot[]>(
    () =>
      slots.slice(0, totalCount).map((st, idx) => ({
        status: st === 'correct' || st === 'wrong' ? st : undefined,
        current: idx === index,
      })),
    [slots, totalCount, index],
  )

  const getOptionState = useCallback(
    (optId: string): 'correct' | 'wrong' | 'pending' | 'default' => {
      if (submitting && selectedOpt === optId) return 'pending'
      if (!checkedState) return 'default'
      const normalizedCorrect = checkedState.correctAnswer?.trim().toUpperCase() ?? null
      const isCorrectOpt =
        (normalizedCorrect !== null && normalizedCorrect === optId.trim().toUpperCase()) ||
        (checkedState.correct && selectedOpt === optId)
      if (isCorrectOpt) return 'correct'
      if (!checkedState.correct && selectedOpt === optId) return 'wrong'
      return 'default'
    },
    [submitting, selectedOpt, checkedState],
  )

  const correctOptionText = useMemo(() => {
    if (!currentQuestion || !checkedState) return ''
    const normalizedCorrect = checkedState.correctAnswer?.trim().toUpperCase() ?? null
    const foundIdx = currentQuestion.options.findIndex(
      (o) =>
        (normalizedCorrect !== null && o.id.trim().toUpperCase() === normalizedCorrect) ||
        (checkedState.correct && o.id === selectedOpt),
    )
    if (foundIdx === -1) return checkedState.correctAnswer ?? ''
    const letter = String.fromCharCode(65 + foundIdx)
    return `${letter}. ${currentQuestion.options[foundIdx].text}`
  }, [currentQuestion, checkedState, selectedOpt])

  return (
    <main className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-pcanvas text-pfg select-none">
      {/* 1. WELCOME */}
      {stage === 'welcome' && (
        <BrilliantEndstateShell
          topSlot={
            <div className="mx-auto flex w-full max-w-[540px] items-center justify-end px-4 pt-2">
              <button
                type="button"
                onClick={() => finishFlow('home')}
                aria-label={ru ? 'Закрыть' : 'Yopish'}
                className="grid size-11 cursor-pointer place-items-center rounded-full text-pmuted transition-colors hover:bg-psurface hover:text-pfg"
              >
                <X size={21} strokeWidth={2.35} />
              </button>
            </div>
          }
          primaryLabel={ru ? 'Быстрое повторение' : 'Tezkor takrorlash'}
          primaryVariant="secondary"
          onPrimaryClick={() => void startQuickReview()}
        >
          <BrilliantRiveContainer className="aspect-square">
            <BrilliantEndstateRive
              kind={tier === 'long' ? 'rux-long' : 'rux-short'}
              dark={isDark}
              label={ru ? 'С возвращением' : 'Qaytganingiz bilan'}
              className="size-full"
              fallback={<InstantKojiPoster />}
            />
          </BrilliantRiveContainer>

          <BrilliantCopyContainer className="justify-center px-5 pb-4 text-center">
            <h1 className="max-w-[320px] whitespace-pre-line text-balance text-[28px] font-extrabold leading-[34px] tracking-tight text-pfg">
              {tier === 'long'
                ? (ru ? 'Привет!\nВернёмся к занятиям?' : 'Salom!\nDarsga qaytamizmi?')
                : (ru ? 'С возвращением!\nПродолжим обучение?' : 'Qaytganingiz bilan!\nDavom etamizmi?')}
            </h1>

            {loadFailed && (
              <p role="alert" className="mt-3 text-[13px] font-semibold text-pdanger">
                {ru ? 'Не удалось загрузить вопросы — попробуйте снова' : 'Savollarni yuklab bo‘lmadi — qayta urinib ko‘ring'}
              </p>
            )}
          </BrilliantCopyContainer>
        </BrilliantEndstateShell>
      )}

      {/* 2. LESSON LOADER */}
      {stage === 'loading' && (
        <div
          role="status"
          aria-live="polite"
          className="relative flex h-full w-full items-center justify-center bg-pcanvas"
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

      {/* 3. 3-SAVOLLIK QUICK REVIEW — tayyor Darslik / TestPage komponentlari */}
      {stage === 'quiz' && currentQuestion && (
        <div className="brilliant-practice-runner flex min-h-0 flex-1 flex-col bg-pcanvas">
          <BrilliantPracticeHeader
            currentIndex={index}
            total={totalCount}
            answeredCount={Object.keys(outcomesMap).length}
            outcomes={outcomesMap}
            onClose={() => finishFlow('home')}
            closeLabel={ru ? 'Закрыть' : 'Yopish'}
            language={language}
            hideProgressBar
            centeredDots
            dots={practiceDots}
            streakHot={dailyStreak > 0}
            inFixedOverlay
            srStatus={
              <span
                role="progressbar"
                aria-label={ru ? 'Прогресс обзора' : 'Takrorlash progressi'}
                aria-valuemin={1}
                aria-valuemax={totalCount}
                aria-valuenow={index + 1}
                className="sr-only"
              />
            }
          />

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-44">
            <div
              key={currentQuestion.id}
              className="brilliant-practice-question-enter mx-auto w-full max-w-[540px] pt-3 lg:pt-6"
            >
              <MathText
                as="p"
                text={currentQuestion.text}
                className="mb-6 text-left font-display text-[20px] font-bold leading-[1.35] tracking-[-0.015em] text-pfg"
              />

              {currentQuestion.image && (() => {
                const imgSrc = formatImageSrc(currentQuestion.image)
                const isLoaded = imageReadyId === currentQuestion.id
                return (
                  <div className="relative mb-4 aspect-[16/10] max-h-[min(30svh,240px)] w-full overflow-hidden rounded-2xl bg-psurface shadow-xs">
                    {!isLoaded && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 animate-pulse bg-psurface"
                      />
                    )}
                    <img
                      key={imgSrc}
                      src={imgSrc}
                      alt=""
                      loading="eager"
                      decoding="async"
                      onLoad={() => setImageReadyId(currentQuestion.id)}
                      onError={() => setImageReadyId(currentQuestion.id)}
                      className={`block size-full object-contain transition-opacity duration-150 ${
                        isLoaded ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </div>
                )
              })()}

              <div>
                {currentQuestion.options.map((opt, optIdx) => (
                  <OptionButton
                    key={`${currentQuestion.id}_${opt.id}`}
                    option={opt}
                    indexLabel={String.fromCharCode(65 + optIdx)}
                    variant="brilliant"
                    phase2={false}
                    selected={!checkedState && selectedOpt === opt.id}
                    state={getOptionState(opt.id)}
                    onSelect={() => setSelectedOpt(opt.id)}
                    answered={Boolean(checkedState) || submitting}
                  />
                ))}
              </div>
            </div>
          </div>

          <BrilliantPracticeFeedbackDock
            answeredStatus={
              checkedState
                ? (checkedState.correct ? 'correct' : 'wrong')
                : submitting
                  ? 'pending'
                  : null
            }
            isPhase2={false}
            xpEarned={checkedState?.xpDelta ?? 0}
            language={language}
            mascotSlot={
              <PathMascot
                variant="avatar"
                animation={
                  checkedState
                    ? (checkedState.correct ? 'happy' : 'oops')
                    : 'idle'
                }
              />
            }
            canCheck={Boolean(selectedOpt) && !checkedState && !submitting}
            checking={submitting}
            onCheck={() => void handleCheck()}
            onExplain={() => {
              playSound('hint')
              handleOpenExplain()
            }}
            onContinue={advanceQuestion}
            continueLabel={
              index + 1 >= reviewQuestions.length
                ? (ru ? 'Завершить' : 'Yakunlash')
                : tt('rusDarslikLessonContinue')
            }
          />

          {checkedState && (
            <BrilliantWhyModal
              open={showWhy}
              title={tt('rusDarslikQuizExplanation')}
              prompt={currentQuestion.text}
              correctAnswerLabel={tt('rusDarslikQuizCorrectAnswer')}
              correctAnswer={correctOptionText}
              explanation={explanations[currentQuestion.id] ?? ''}
              closeLabel={ru ? 'Закрыть' : 'Yopish'}
              doneLabel={tt('rusDarslikLessonContinue')}
              onClose={() => setShowWhy(false)}
            />
          )}
        </div>
      )}

      {/* 4. NATIJA (1/3..3/3) */}
      {stage === 'score' && (
        <BrilliantEndstateShell
          primaryLabel={tt('rusDarslikLessonContinue')}
          primaryVariant="secondary"
          onPrimaryClick={() => {
            playSound('continue')
            haptics.selection()
            setStage('xp')
          }}
          secondaryLabel={hasMistakes ? (ru ? 'Разобрать ошибки' : 'Xatolarni ko‘rish') : undefined}
          secondaryVariant="outline"
          onSecondaryClick={hasMistakes ? () => finishFlow('mistakes') : undefined}
        >
          <BrilliantRiveContainer className="aspect-square">
            <BrilliantEndstateRive
              kind="lesson"
              dark={isDark}
              lessonTrigger={correctCount >= 2 ? 'kojiFlip' : 'kojiFail'}
              label={ru ? 'Результат обзора' : 'Takrorlash natijasi'}
              className="size-full"
              fallback={<InstantKojiPoster />}
            />
          </BrilliantRiveContainer>

          <BrilliantCopyContainer className="items-center justify-center gap-3 px-5 pb-4 text-center">
            <div className="flex items-baseline justify-center gap-1 font-extrabold tracking-tight tabular-nums">
              <span className="text-[48px] leading-none text-pfg">{correctCount}</span>
              <span className="text-[24px] text-pmuted">/{totalCount}</span>
            </div>

            <h1 className="text-[24px] font-extrabold leading-tight text-pfg">
              {correctCount === totalCount
                ? (ru ? 'Отличное возвращение!' : 'Ajoyib qaytish!')
                : correctCount >= 2
                  ? (ru ? 'Хороший старт!' : 'Yaxshi boshlanish!')
                  : (ru ? 'Нужно ещё немного практики!' : 'Yana biroz mashq kerak!')}
            </h1>
          </BrilliantCopyContainer>
        </BrilliantEndstateShell>
      )}

      {/* 5. JAMI XP */}
      {stage === 'xp' && (
        <BrilliantEndstateShell
          primaryLabel={tt('rusDarslikLessonContinue')}
          primaryVariant="secondary"
          onPrimaryClick={() => {
            playSound('continue')
            haptics.selection()
            if (streakInfo.showStreak) {
              setStage('streak')
            } else {
              finishFlow('home')
            }
          }}
        >
          <BrilliantRiveContainer className="aspect-square">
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
              fallback={<InstantKojiPoster />}
            />
          </BrilliantRiveContainer>

          <BrilliantCopyContainer className="items-center justify-center gap-2 px-5 pb-4 text-center">
            <h1 className="text-[26px] font-extrabold leading-tight text-pfg">
              {correctCount === totalCount
                ? (ru ? 'Безупречно!' : 'Zo‘r natija!')
                : earnedXp > 0
                  ? (ru ? 'Отличная разминка!' : 'Ajoyib mashq!')
                  : (ru ? 'Хорошая попытка!' : 'Yaxshi urinish!')}
            </h1>
            <p className="text-[15px] text-pmuted">
              {earnedXp > 0
                ? (ru ? 'Продолжайте решать каждый день' : 'Har kuni oz-ozdan davom eting')
                : (ru ? 'Разберите ошибки и попробуйте снова' : 'Xatolarni ko‘rib, yana urinib ko‘ring')}
            </p>

            <div className="mt-4 flex flex-col items-center">
              <span className="text-[12px] font-bold tracking-[0.08em] uppercase text-pmuted">
                {ru ? 'ВСЕГО XP' : 'JAMI XP'}
              </span>
              <div
                className={`mt-1 flex items-center gap-1.5 text-[42px] font-extrabold leading-none tabular-nums ${
                  earnedXp > 0 ? 'text-[#29cc57]' : 'text-pmuted'
                }`}
              >
                <span>{animatedXp}</span>
                <BrilliantSparkleStar
                  size={22}
                  className={earnedXp > 0 ? 'text-[#29cc57]' : 'text-pmuted'}
                />
              </div>
            </div>
          </BrilliantCopyContainer>
        </BrilliantEndstateShell>
      )}

      {/* 6. STREAK SPARK */}
      {stage === 'streak' && (
        <BrilliantEndstateShell
          primaryLabel={tt('rusDarslikLessonContinue')}
          primaryVariant="secondary"
          onPrimaryClick={() => {
            playSound('continue')
            haptics.selection()
            if (streakInfo.showCharge) {
              setStage('charge')
            } else {
              finishFlow('home')
            }
          }}
        >
          <BrilliantRiveContainer className="aspect-square">
            <BrilliantEndstateRive
              kind="streak"
              variant={1}
              dark={isDark}
              label={ru ? 'Серия запущена' : 'Seriya boshlandi'}
              className="size-full"
              fallback={<InstantKojiPoster tone="gold" />}
            />
          </BrilliantRiveContainer>

          <BrilliantCopyContainer className="items-center justify-center gap-3 px-5 pb-4 text-center">
            <div className="text-[48px] font-black leading-none text-pfg tabular-nums">
              {streakInfo.streak}
            </div>
            <p className="text-[22px] font-extrabold text-pfg">
              {streakInfo.streak <= 1
                ? (ru ? 'Вы запустили новую серию!' : 'Yangi seriyani boshladingiz!')
                : (ru ? 'Серия продолжена!' : 'Seriyangiz davom etdi!')}
            </p>
            <BrilliantStreakCalendar streak={streakInfo.streak} lang={language} className="mt-2" />
          </BrilliantCopyContainer>
        </BrilliantEndstateShell>
      )}

      {/* 7. STREAK CHARGE */}
      {stage === 'charge' && (
        <BrilliantEndstateShell
          primaryLabel={ru ? 'На главную' : 'Bosh sahifaga o‘tish'}
          primaryVariant="secondary"
          onPrimaryClick={() => finishFlow('home')}
        >
          <BrilliantChargeStage
            heading={
              streakInfo.chargeSaved
                ? (ru ? 'Заряд спас вашу серию!' : 'Zaryad seriyangizni saqlab qoldi!')
                : (ru ? 'Вы получили Заряд серии!' : 'Seriya zaryadi oldingiz!')
            }
            description={
              ru
                ? 'Заряды сохраняют серию, если вы пропустите день'
                : 'Bir kun o‘tkazib yuborsangiz ham zaryad seriyangizni saqlab qoladi'
            }
            dark={isDark}
          />
        </BrilliantEndstateShell>
      )}
    </main>
  )
}
