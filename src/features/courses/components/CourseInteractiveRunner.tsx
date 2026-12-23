import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CheckCircle2, Sparkles } from 'lucide-react'

interface InteractiveCheckpoint {
  promptUz: string
  promptRu: string
  optionsUz: [string, string]
  optionsRu: [string, string]
  correctIdx: 0 | 1
  explainUz: string
  explainRu: string
}

const YHQ_CHECKPOINTS: readonly InteractiveCheckpoint[] = [
  {
    promptUz: 'Qizil hoshiyali uchburchak yo‘l belgisi haydovchiga nimani bildiradi?',
    promptRu: 'Что сообщает водителю треугольный дорожный знак с красной каймой?',
    optionsUz: [
      'Oldinda xavfli uchastka bor — tezlikni pasaytirish kerak',
      'Harakatni butunlay taqiqlaydi — to‘xtash majburiy',
    ],
    optionsRu: [
      'Впереди опасный участок — нужно снизить скорость',
      'Полностью запрещает движение — обязательна остановка',
    ],
    correctIdx: 0,
    explainUz: 'Uchburchak ogohlantiruvchi belgilar haydovchini oldindagi xavfga oldindan tayyorlaydi.',
    explainRu: 'Треугольные предупреждающие знаки заранее информируют водителя об опасном участке.',
  },
  {
    promptUz: 'Aholi punktida ogohlantiruvchi belgi xavfli joydan qancha oldin o‘rnatiladi?',
    promptRu: 'За сколько метров до опасного участка ставится предупреждающий знак в городе?',
    optionsUz: ['50 – 100 metr oldin', '150 – 300 metr oldin'],
    optionsRu: ['За 50 – 100 метров', 'За 150 – 300 метров'],
    correctIdx: 0,
    explainUz: 'Shahar ichida tezlik pastroq bo‘lgani uchun 50–100 m, tashqarisida esa 150–300 m oldin o‘rnatiladi.',
    explainRu: 'В населённом пункте знак ставится за 50–100 м, вне его — за 150–300 м.',
  },
]

export interface CourseInteractiveRunnerProps {
  title: string
  subjectId?: string | null
  interactiveRef: string | null
  lang: 'uz' | 'ru'
  isCompleted: boolean
  onComplete: () => void
  onNextLesson?: () => void
}

/**
 * Studio interactive practice module embedded inside the Lesson Room.
 */
export function CourseInteractiveRunner({
  title,
  subjectId,
  interactiveRef,
  lang,
  isCompleted,
  onComplete,
  onNextLesson,
}: CourseInteractiveRunnerProps) {
  const ru = lang === 'ru'
  const navigate = useNavigate()
  const hasBuiltInCheckpoints = subjectId === 'yhq' || !subjectId

  const [stepIdx, setStepIdx] = useState(0)
  const [pickedIdx, setPickedIdx] = useState<number | null>(null)
  const [doneLocal, setDoneLocal] = useState(isCompleted)

  if (!hasBuiltInCheckpoints) {
    return (
      <div className="cs-enter p-4 sm:p-5">
        <div className="cs-surface p-6 text-center">
          <span className="cs-pill cs-pill-accent mb-3">
            <Sparkles size={12} />
            {ru ? 'Интерактивный тренажёр' : 'Interaktiv mashq'}
          </span>
          <h2 className="cs-display text-[19px]">{title}</h2>
          <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed" style={{ color: 'var(--cs-muted)' }}>
            {ru
              ? 'Откройте интерактивную практику, чтобы закрепить тему, и отметьте урок пройденным.'
              : 'Mavzuni mustahkamlash uchun interaktiv mashqni oching va keyingi darsga o‘ting.'}
          </p>
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            {interactiveRef && interactiveRef.startsWith('/') && (
              <button
                type="button"
                onClick={() => {
                  onComplete()
                  navigate(interactiveRef)
                }}
                className="cs-btn cs-btn-primary cs-btn-sm"
              >
                {ru ? 'Открыть тренажёр' : 'Mashqni ochish'}
                <ArrowUpRight size={15} />
              </button>
            )}
            {!doneLocal && (
              <button
                type="button"
                onClick={() => {
                  setDoneLocal(true)
                  onComplete()
                }}
                className="cs-btn cs-btn-secondary cs-btn-sm"
              >
                <CheckCircle2 size={15} />
                {ru ? 'Отметить пройденным' : 'Yakunlandi deb belgilash'}
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  const step = YHQ_CHECKPOINTS[stepIdx]!
  const isRight = pickedIdx === step.correctIdx

  const handleAdvance = () => {
    if (stepIdx + 1 < YHQ_CHECKPOINTS.length) {
      setStepIdx((s) => s + 1)
      setPickedIdx(null)
    } else {
      setDoneLocal(true)
      onComplete()
    }
  }

  return (
    <div className="cs-enter p-4 sm:p-5">
      <div className="cs-surface p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="cs-pill cs-pill-accent">
            <Sparkles size={12} />
            {ru ? 'Интерактивная практика' : 'Interaktiv mashq'}
          </span>
          <span className="font-mono text-[12px] font-bold" style={{ color: 'var(--cs-muted)' }}>
            {doneLocal
              ? `${YHQ_CHECKPOINTS.length} / ${YHQ_CHECKPOINTS.length}`
              : `${stepIdx + 1} / ${YHQ_CHECKPOINTS.length}`}
          </span>
        </div>

        {doneLocal ? (
          <div className="py-4 text-center">
            <div
              className="mx-auto mb-3 grid size-14 place-items-center rounded-2xl"
              style={{ background: 'var(--cs-success-soft)', color: 'var(--cs-success)' }}
            >
              <CheckCircle2 size={28} />
            </div>
            <h3 className="cs-display text-[19px]">
              {ru ? 'Практика выполнена' : 'Amaliy mashq yakunlandi'}
            </h3>
            <p className="mx-auto mt-1 max-w-xs text-[13px]" style={{ color: 'var(--cs-muted)' }}>
              {title}
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
              {onNextLesson && (
                <button type="button" onClick={onNextLesson} className="cs-btn cs-btn-primary cs-btn-sm">
                  {ru ? 'Следующий урок' : 'Keyingi darsga o‘tish'}
                  <ArrowRight size={14} />
                </button>
              )}
              {interactiveRef && interactiveRef.startsWith('/') && (
                <button type="button" onClick={() => navigate(interactiveRef)} className="cs-btn cs-btn-secondary cs-btn-sm">
                  {ru ? 'Полный тренажёр' : 'To‘liq simulyator'}
                  <ArrowUpRight size={14} />
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <p className="mb-4 text-[16px] font-bold leading-snug" style={{ color: 'var(--cs-fg)' }}>
              {ru ? step.promptRu : step.promptUz}
            </p>

            <div className="flex flex-col gap-2">
              {(ru ? step.optionsRu : step.optionsUz).map((label, idx) => {
                const chosen = pickedIdx === idx
                const rightChoice = idx === step.correctIdx
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setPickedIdx(idx)}
                    className="flex w-full cursor-pointer items-start gap-3 rounded-xl px-4 py-3.5 text-left text-[14px] font-semibold transition-all active:scale-[0.99]"
                    style={{
                      background: chosen
                        ? rightChoice ? 'var(--cs-success-soft)' : 'var(--cs-warning-soft)'
                        : 'var(--cs-surface-2)',
                      color: chosen
                        ? rightChoice ? 'var(--cs-success)' : 'var(--cs-warning)'
                        : 'var(--cs-fg)',
                      border: chosen
                        ? `1px solid ${rightChoice ? 'var(--cs-success)' : 'var(--cs-warning)'}`
                        : '1px solid transparent',
                    }}
                  >
                    <span
                      className="grid size-6 shrink-0 place-items-center rounded-lg font-mono text-[11px] font-extrabold"
                      style={{
                        background: chosen
                          ? rightChoice ? 'var(--cs-success)' : 'var(--cs-warning)'
                          : 'var(--cs-surface)',
                        color: chosen ? '#ffffff' : 'var(--cs-muted)',
                      }}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="pt-0.5 leading-snug">{label}</span>
                  </button>
                )
              })}
            </div>

            {pickedIdx !== null && (
              <div
                className="mt-4 flex flex-col gap-3 rounded-xl p-3.5 sm:flex-row sm:items-center sm:justify-between"
                style={{
                  background: isRight ? 'var(--cs-success-soft)' : 'var(--cs-surface-2)',
                }}
              >
                <p className="text-[13px] font-medium leading-relaxed" style={{ color: 'var(--cs-fg)' }}>
                  {ru ? step.explainRu : step.explainUz}
                </p>
                {isRight && (
                  <button type="button" onClick={handleAdvance} className="cs-btn cs-btn-primary cs-btn-sm shrink-0">
                    {stepIdx + 1 < YHQ_CHECKPOINTS.length
                      ? ru ? 'Дальше' : 'Keyingi'
                      : ru ? 'Завершить' : 'Yakunlash'}
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
