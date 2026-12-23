import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckCircle2, RotateCcw, Sparkles, XCircle } from 'lucide-react'
import { api } from '../../../shared/api'
import type { DeliveredTestQuestion } from '../../../../shared/test-session'
import { Button } from '../../../shared/components/ui/button'

const MAX_INLINE_QUESTIONS = 5

function makeClientToken(): string {
  return `crs-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export interface CourseInlineQuizProps {
  subjectId: string
  topicId: number | null
  lang: 'uz' | 'ru'
  onComplete: () => void
}

/**
 * Kurs darsi ichidan chiqmasdan ishlaydigan server-authoritative 5 savollik mini-test.
 * Javoblar serverda tekshiriladi (`submitTestSessionAnswer`) — javob kaliti client'ga chiqmaydi.
 */
export function CourseInlineQuiz({ subjectId, topicId, lang, onComplete }: CourseInlineQuizProps) {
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
  const [feedback, setFeedback] = useState<{ correct: boolean; correctOptionId: string; xpEarned: number } | null>(null)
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
      const cap = Math.min(MAX_INLINE_QUESTIONS, res.session.total, Math.max(1, res.questions.length || res.session.total))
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
      if (res.attempt.correct) {
        setCorrectCount((c) => c + 1)
      }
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
      if (sessionId) {
        void api.finishTestSession(sessionId, 'completed').catch(() => {})
      }
      onComplete()
      return
    }
    setCurrentIdx((i) => i + 1)
    setSelectedId(null)
    setFeedback(null)
  }

  if (loading) {
    return <div className="h-64 animate-pulse rounded-3xl bg-psurface" />
  }

  if (error || !currentQuestion) {
    return (
      <div className="rounded-3xl bg-pcard p-6 text-center space-y-3">
        <p className="text-sm font-semibold text-pdanger">{error ?? (ru ? 'Вопросы не найдены' : 'Savollar topilmadi')}</p>
        <Button variant="secondary" size="sm" onClick={() => void startQuiz()}>
          <RotateCcw size={14} />
          {ru ? 'Повторить' : 'Qayta urinish'}
        </Button>
      </div>
    )
  }

  if (finished) {
    const pct = Math.round((correctCount / Math.max(1, totalTarget)) * 100)
    return (
      <div className="rounded-3xl bg-pcard p-6 text-center space-y-4">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[rgb(var(--p-success-rgb)/0.15)] text-psuccess">
          <CheckCircle2 size={30} />
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-psuccess">
            {ru ? 'Проверка завершена' : 'Mavzu testi yakunlandi'}
          </p>
          <h3 className="mt-1 text-2xl font-black tabular-nums text-pfg">
            {correctCount} / {totalTarget} ({pct}%)
          </h3>
          <p className="mt-1 text-xs text-pmuted">
            {ru
              ? 'Результат сохранён. Можете перейти к следующему шагу или решить ещё раз.'
              : 'Natija saqlandi. Keyingi darsga o‘tishingiz yoki qayta yechishingiz mumkin.'}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void startQuiz()}>
          <RotateCcw size={14} />
          {ru ? 'Пройти ещё раз' : 'Yana 5 ta savol yechish'}
        </Button>
      </div>
    )
  }

  return (
    <div className="rounded-3xl bg-pcard p-4 sm:p-5 space-y-4">
      {/* Quiz progress dots */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-1 gap-1.5">
          {Array.from({ length: totalTarget }, (_, idx) => (
            <span
              key={idx}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                idx < currentIdx
                  ? 'bg-psuccess'
                  : idx === currentIdx
                    ? 'bg-pprimary'
                    : 'bg-psurface'
              }`}
            />
          ))}
        </div>
        <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-pmuted">
          {currentIdx + 1} / {totalTarget}
        </span>
      </div>

      {currentQuestion.media && (
        <div className="overflow-hidden rounded-2xl bg-psurface">
          <img
            src={currentQuestion.media}
            alt=""
            className="mx-auto max-h-52 w-full object-contain"
          />
        </div>
      )}

      <p className="text-[15px] font-bold leading-snug text-pfg">
        {currentQuestion.text}
      </p>

      <div className="flex flex-col gap-2">
        {currentQuestion.options.map((opt, idx) => {
          const isPicked = selectedId === opt.id
          const isCorrectOpt = feedback?.correctOptionId === opt.id
          let stateCls = 'bg-psurface text-pfg hover:bg-pline'
          if (feedback) {
            if (isCorrectOpt) {
              stateCls = 'bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess ring-2 ring-psuccess'
            } else if (isPicked && !feedback.correct) {
              stateCls = 'bg-[rgb(var(--p-danger-rgb)/0.14)] text-pdanger ring-2 ring-pdanger'
            } else {
              stateCls = 'bg-psurface text-pmuted opacity-65'
            }
          } else if (isPicked) {
            stateCls = 'bg-[rgb(var(--p-primary-rgb)/0.15)] text-pprimary ring-2 ring-pprimary'
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={Boolean(feedback) || verifying}
              onClick={() => void handleSelectAndCheck(opt.id)}
              className={`flex w-full items-start gap-3 rounded-2xl px-3.5 py-3 text-left text-sm font-semibold transition-colors ${stateCls}`}
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-pcard font-mono text-xs font-extrabold">
                {String.fromCharCode(65 + idx)}
              </span>
              <span className="pt-0.5 leading-snug">{opt.text}</span>
            </button>
          )
        })}
      </div>

      {feedback && (
        <div className="flex flex-col gap-3 rounded-2xl bg-psurface p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            {feedback.correct ? (
              <>
                <CheckCircle2 size={18} className="shrink-0 text-psuccess" />
                <span className="text-xs font-extrabold text-psuccess">
                  {ru ? 'Верно!' : 'To‘g‘ri javob!'}
                  {feedback.xpEarned > 0 ? ` +${feedback.xpEarned} XP` : ''}
                </span>
              </>
            ) : (
              <>
                <XCircle size={18} className="shrink-0 text-pdanger" />
                <span className="text-xs font-extrabold text-pdanger">
                  {ru ? 'Обратите внимание на правильный вариант' : 'To‘g‘ri variant yashil bilan belgilandi'}
                </span>
              </>
            )}
          </div>
          <Button variant="primary" size="sm" onClick={handleNext}>
            {currentIdx + 1 >= totalTarget
              ? (ru ? 'Завершить проверку' : 'Testni yakunlash')
              : (ru ? 'Следующий вопрос' : 'Keyingi savol')}
            <Sparkles size={13} />
          </Button>
        </div>
      )}
    </div>
  )
}
