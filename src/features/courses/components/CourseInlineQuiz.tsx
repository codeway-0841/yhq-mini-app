import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { api } from '../../../shared/api'
import type { DeliveredTestQuestion } from '../../../../shared/test-session'

const MAX_INLINE_QUESTIONS = 5

function makeClientToken(): string {
  return `crs-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export interface CourseInlineQuizProps {
  subjectId: string
  topicId: number | null
  lang: 'uz' | 'ru'
  onComplete: () => void
  onNextLesson?: () => void
}

/**
 * Server-authoritative 5-question studio quiz embedded directly inside the Lesson Room.
 */
export function CourseInlineQuiz({
  subjectId,
  topicId,
  lang,
  onComplete,
  onNextLesson,
}: CourseInlineQuizProps) {
  const ru = lang === 'ru'
  const reqIdRef = useRef(0)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [questions, setQuestions] = useState<DeliveredTestQuestion[]>([])
  const [totalTarget, setTotalTarget] = useState(MAX_INLINE_QUESTIONS)
  const [currentIdx, setCurrentIdx] = useState(0)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [verifying, setVerifying] = useState(false)
  const [feedback, setFeedback] = useState<{
    correct: boolean
    correctOptionId: string
    xpEarned: number
  } | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)

  const startQuiz = useCallback(async () => {
    const reqId = ++reqIdRef.current
    setLoading(true)
    setError(null)
    setFinished(false)
    setCurrentIdx(0)
    setCorrectCount(0)
    setSelectedId(null)
    setFeedback(null)

    try {
      let res
      if (topicId && topicId > 0) {
        try {
          res = await api.createTestSession({
            subjectId,
            selector: { type: 'topic', topicId },
            language: lang,
          })
        } catch {
          res = await api.createTestSession({
            subjectId,
            selector: { type: 'random', count: 20 },
            language: lang,
          })
        }
      } else {
        res = await api.createTestSession({
          subjectId,
          selector: { type: 'random', count: 20 },
          language: lang,
        })
      }

      if (reqId !== reqIdRef.current) return
      const cap = Math.min(
        MAX_INLINE_QUESTIONS,
        res.session.total,
        Math.max(1, res.questions.length || res.session.total),
      )
      setSessionId(res.session.id)
      setQuestions(res.questions)
      setTotalTarget(cap)
    } catch {
      if (reqId !== reqIdRef.current) return
      setError(ru ? 'Не удалось загрузить проверочный тест' : 'Mavzu testini yuklab bo‘lmadi')
    } finally {
      if (reqId === reqIdRef.current) setLoading(false)
    }
  }, [lang, ru, subjectId, topicId])

  useEffect(() => {
    void startQuiz()
  }, [startQuiz])

  const currentQuestion = questions[currentIdx]

  const handleSelectAndCheck = async (optionId: string) => {
    if (!sessionId || !currentQuestion || feedback || verifying) return
    setSelectedId(optionId)
    setVerifying(true)
    try {
      const res = await api.submitTestSessionAnswer(sessionId, {
        position: currentQuestion.position,
        deliveryToken: currentQuestion.deliveryToken,
        expiresAt: currentQuestion.expiresAt,
        selectedOptionId: optionId,
        clientToken: makeClientToken(),
      })
      if (res.append.length > 0) {
        setQuestions((prev) => {
          const existingPos = new Set(prev.map((q) => q.position))
          const fresh = res.append.filter((q) => !existingPos.has(q.position))
          return [...prev, ...fresh]
        })
      }
      if (res.attempt.correct) setCorrectCount((c) => c + 1)
      setFeedback({
        correct: res.attempt.correct,
        correctOptionId: res.attempt.correctOptionId,
        xpEarned: res.attempt.xpEarned,
      })
    } catch {
      setError(ru ? 'Ошибка проверки ответа' : 'Javobni tekshirishda xatolik')
      setSelectedId(null)
    } finally {
      setVerifying(false)
    }
  }

  const handleNext = () => {
    if (currentIdx + 1 >= totalTarget) {
      setFinished(true)
      if (sessionId) void api.finishTestSession(sessionId, 'completed').catch(() => {})
      onComplete()
      return
    }
    setCurrentIdx((i) => i + 1)
    setSelectedId(null)
    setFeedback(null)
  }

  if (loading) {
    return (
      <div className="space-y-3 p-4 sm:p-5">
        <div className="h-2 w-full animate-pulse rounded-full" style={{ background: 'var(--cs-surface-2)' }} />
        <div className="h-48 animate-pulse rounded-2xl" style={{ background: 'var(--cs-surface)' }} />
        <div className="h-12 animate-pulse rounded-xl" style={{ background: 'var(--cs-surface)' }} />
        <div className="h-12 animate-pulse rounded-xl" style={{ background: 'var(--cs-surface)' }} />
      </div>
    )
  }

  if (error || !currentQuestion) {
    return (
      <div className="cs-surface m-4 p-8 text-center">
        <p className="text-sm font-semibold" style={{ color: 'var(--cs-danger)' }}>
          {error ?? (ru ? 'Вопросы не найдены' : 'Savollar topilmadi')}
        </p>
        <button type="button" onClick={() => void startQuiz()} className="cs-btn cs-btn-secondary cs-btn-sm mt-4">
          <RotateCcw size={14} />
          {ru ? 'Повторить' : 'Qayta urinish'}
        </button>
      </div>
    )
  }

  if (finished) {
    const pct = Math.round((correctCount / Math.max(1, totalTarget)) * 100)
    const radius = 38
    const circumference = 2 * Math.PI * radius
    const strokeOffset = circumference * (1 - pct / 100)
    const passed = pct >= 60

    return (
      <div className="cs-surface cs-enter m-4 p-7 text-center">
        <div className="relative mx-auto grid size-24 place-items-center">
          <svg viewBox="0 0 96 96" className="size-24 -rotate-90">
            <circle cx="48" cy="48" r={radius} fill="none" stroke="var(--cs-surface-2)" strokeWidth="7" />
            <circle
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              stroke={passed ? 'var(--cs-success)' : 'var(--cs-warning)'}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
              style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </svg>
          <span className="absolute text-[20px] font-extrabold" style={{ color: 'var(--cs-fg)' }}>
            {pct}%
          </span>
        </div>

        <p
          className="mt-4 text-[11px] font-bold uppercase tracking-wider"
          style={{ color: passed ? 'var(--cs-success)' : 'var(--cs-warning)' }}
        >
          {ru ? 'Проверка завершена' : 'Mavzu testi yakunlandi'}
        </p>
        <h3 className="cs-display mt-1 text-[22px]">
          {correctCount} / {totalTarget} {ru ? 'верно' : 'ta to‘g‘ri'}
        </h3>
        <p className="mx-auto mt-1.5 max-w-xs text-[13px]" style={{ color: 'var(--cs-muted)' }}>
          {passed
            ? ru ? 'Отличный результат! Можно идти дальше.' : 'Ajoyib natija! Keyingi bosqichga o‘tishingiz mumkin.'
            : ru ? 'Повторите материал или попробуйте ещё раз.' : 'Yaxshiroq mustahkamlash uchun yana bir bor urinib ko‘ring.'}
        </p>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
          {onNextLesson && (
            <button type="button" onClick={onNextLesson} className="cs-btn cs-btn-primary cs-btn-sm">
              {ru ? 'К следующему шагу' : 'Keyingi darsga o‘tish'}
              <ArrowRight size={14} />
            </button>
          )}
          <button type="button" onClick={() => void startQuiz()} className="cs-btn cs-btn-secondary cs-btn-sm">
            <RotateCcw size={14} />
            {ru ? 'Пройти заново' : 'Qayta yechish'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="cs-enter p-4 sm:p-5">
      <div className="cs-surface p-4 sm:p-5">
        {/* Clean Step Indicator */}
        <div className="mb-4 flex items-center gap-3">
          <div className="flex flex-1 gap-1.5">
            {Array.from({ length: totalTarget }, (_, idx) => (
              <span
                key={idx}
                className="h-1 flex-1 rounded-full transition-colors duration-200"
                style={{
                  background:
                    idx < currentIdx
                      ? 'var(--cs-success)'
                      : idx === currentIdx
                        ? 'var(--cs-accent)'
                        : 'var(--cs-surface-2)',
                }}
              />
            ))}
          </div>
          <span className="font-mono text-[12px] font-bold" style={{ color: 'var(--cs-muted)' }}>
            {currentIdx + 1} / {totalTarget}
          </span>
        </div>

        {/* Media Frame */}
        {currentQuestion.media && (
          <div className="mb-4 overflow-hidden rounded-xl" style={{ background: 'var(--cs-surface-2)' }}>
            <img
              src={currentQuestion.media}
              alt=""
              className="mx-auto max-h-56 w-full object-contain"
            />
          </div>
        )}

        {/* Question Prompt */}
        <p className="mb-4 text-[16px] font-bold leading-snug" style={{ color: 'var(--cs-fg)' }}>
          {currentQuestion.text}
        </p>

        {/* Options */}
        <div className="flex flex-col gap-2">
          {currentQuestion.options.map((opt, idx) => {
            const isPicked = selectedId === opt.id
            const isCorrectOpt = feedback?.correctOptionId === opt.id

            let bg = 'var(--cs-surface-2)'
            let color = 'var(--cs-fg)'
            let border = '1px solid transparent'
            let badgeBg = 'var(--cs-surface)'
            let badgeColor = 'var(--cs-muted)'

            if (feedback) {
              if (isCorrectOpt) {
                bg = 'var(--cs-success-soft)'
                color = 'var(--cs-success)'
                border = '1px solid var(--cs-success)'
                badgeBg = 'var(--cs-success)'
                badgeColor = '#ffffff'
              } else if (isPicked && !feedback.correct) {
                bg = 'var(--cs-danger-soft)'
                color = 'var(--cs-danger)'
                border = '1px solid var(--cs-danger)'
                badgeBg = 'var(--cs-danger)'
                badgeColor = '#ffffff'
              } else {
                color = 'var(--cs-subtle)'
              }
            } else if (isPicked) {
              bg = 'var(--cs-accent-soft)'
              color = 'var(--cs-accent)'
              border = '1px solid var(--cs-accent)'
              badgeBg = 'var(--cs-accent)'
              badgeColor = '#ffffff'
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(feedback) || verifying}
                onClick={() => void handleSelectAndCheck(opt.id)}
                className="flex w-full cursor-pointer items-start gap-3 rounded-xl px-3.5 py-3 text-left text-[14px] font-semibold transition-all active:scale-[0.99] disabled:cursor-default"
                style={{ background: bg, color, border }}
              >
                <span
                  className="grid size-6 shrink-0 place-items-center rounded-lg font-mono text-[11px] font-extrabold"
                  style={{ background: badgeBg, color: badgeColor }}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="pt-0.5 leading-snug">{opt.text}</span>
              </button>
            )
          })}
        </div>

        {/* Instant Feedback Strip */}
        {feedback && (
          <div
            className="mt-4 flex flex-col gap-3 rounded-xl p-3.5 sm:flex-row sm:items-center sm:justify-between"
            style={{
              background: feedback.correct ? 'var(--cs-success-soft)' : 'var(--cs-danger-soft)',
            }}
          >
            <div className="flex items-center gap-2">
              {feedback.correct ? (
                <>
                  <CheckCircle2 size={18} style={{ color: 'var(--cs-success)' }} />
                  <span className="text-[13px] font-bold" style={{ color: 'var(--cs-success)' }}>
                    {ru ? 'Верно!' : 'To‘g‘ri javob!'}
                    {feedback.xpEarned > 0 ? ` +${feedback.xpEarned} XP` : ''}
                  </span>
                </>
              ) : (
                <>
                  <XCircle size={18} style={{ color: 'var(--cs-danger)' }} />
                  <span className="text-[13px] font-bold" style={{ color: 'var(--cs-danger)' }}>
                    {ru ? 'Правильный ответ отмечен зелёным' : 'To‘g‘ri variant yashil bilan belgilandi'}
                  </span>
                </>
              )}
            </div>
            <button type="button" onClick={handleNext} className="cs-btn cs-btn-primary cs-btn-sm">
              {currentIdx + 1 >= totalTarget
                ? ru ? 'Завершить' : 'Natijani ko‘rish'
                : ru ? 'Дальше' : 'Keyingi savol'}
              <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
