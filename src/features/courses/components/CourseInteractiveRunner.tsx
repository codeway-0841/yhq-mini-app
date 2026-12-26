import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, CheckCircle2, Lightbulb, Puzzle } from 'lucide-react'
import { Button } from '../../../shared/components/ui/button'

interface InteractiveCheckpoint {
  promptUz: string
  promptRu: string
  optionsUz: [string, string]
  optionsRu: [string, string]
  correctIdx: 0 | 1
  explainUz: string
  explainRu: string
}

const CHECKPOINTS: readonly InteractiveCheckpoint[] = [
  {
    promptUz: '1-vaziyat: Qizil hoshiyali uchburchak yo‘l belgisi nimani anglatadi?',
    promptRu: 'Ситуация 1: Что означает треугольный дорожный знак с красной каймой?',
    optionsUz: [
      'Xavf haqida oldindan ogohlantiradi — tezlikni moslash kerak',
      'Harakatni butunlay taqiqlaydi — to‘xtash shart',
    ],
    optionsRu: [
      'Предупреждает об опасности впереди — нужно снизить скорость',
      'Полностью запрещает движение — обязательна остановка',
    ],
    correctIdx: 0,
    explainUz: 'Uchburchak ogohlantiruvchi belgilar haydovchini oldindagi xavfli uchastkaga oldindan tayyorlaydi.',
    explainRu: 'Треугольные предупреждающие знаки заранее информируют водителя об опасном участке впереди.',
  },
  {
    promptUz: '2-vaziyat: Aholi punktida ogohlantiruvchi belgi xavfli joydan qancha oldin o‘rnatiladi?',
    promptRu: 'Ситуация 2: За сколько метров до опасного участка ставится предупреждающий знак в населённом пункте?',
    optionsUz: ['50 – 100 metr oldin', '150 – 300 metr oldin'],
    optionsRu: ['За 50 – 100 метров', 'За 150 – 300 метров'],
    correctIdx: 0,
    explainUz: 'Shahar ichida tezlik pastroq bo‘lgani uchun 50–100 m, shahar tashqarisida esa 150–300 m oldin o‘rnatiladi.',
    explainRu: 'В населённых пунктах знак ставится за 50–100 м, а вне населённых пунктов — за 150–300 м.',
  },
]

export interface CourseInteractiveRunnerProps {
  title: string
  interactiveRef: string | null
  lang: 'uz' | 'ru'
  isCompleted: boolean
  onComplete: () => void
}

/**
 * Kurs ichidan chiqmasdan interaktiv tushuncha mashqini bajarish bloki.
 * Agar maxsus laboratoriya yo'li (`interactiveRef`, masalan `/darslik/rus-tili`) bo'lsa,
 * qo'shimcha tugma sifatida ham taklif etadi.
 */
export function CourseInteractiveRunner({
  title,
  interactiveRef,
  lang,
  isCompleted,
  onComplete,
}: CourseInteractiveRunnerProps) {
  const ru = lang === 'ru'
  const navigate = useNavigate()
  const [stepIdx, setStepIdx] = useState(0)
  const [pickedIdx, setPickedIdx] = useState<number | null>(null)
  const [doneLocal, setDoneLocal] = useState(isCompleted)

  const step = CHECKPOINTS[stepIdx]!
  const isRight = pickedIdx === step.correctIdx

  const handlePick = (idx: number) => {
    setPickedIdx(idx)
  }

  const handleAdvance = () => {
    if (stepIdx + 1 < CHECKPOINTS.length) {
      setStepIdx((s) => s + 1)
      setPickedIdx(null)
    } else {
      setDoneLocal(true)
      onComplete()
    }
  }

  return (
    <div className="rounded-3xl bg-pcard p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[rgb(var(--p-primary-rgb)/0.15)] px-3 py-1 text-xs font-bold text-pprimary">
          <Puzzle size={13} />
          {ru ? 'Интерактивный разбор' : 'Interaktiv mashq'}
        </span>
        <span className="font-mono text-xs font-bold tabular-nums text-pmuted">
          {doneLocal ? `${CHECKPOINTS.length}/${CHECKPOINTS.length}` : `${stepIdx + 1}/${CHECKPOINTS.length}`}
        </span>
      </div>

      {doneLocal ? (
        <div className="rounded-2xl bg-psurface p-4 text-center space-y-3">
          <CheckCircle2 size={28} className="mx-auto text-psuccess" />
          <div>
            <p className="text-sm font-extrabold text-pfg">
              {ru ? 'Интерактивный шаг освоен!' : 'Interaktiv mashq muvaffaqiyatli yakunlandi!'}
            </p>
            <p className="mt-1 text-xs text-pmuted">{title}</p>
          </div>
          {interactiveRef && interactiveRef.startsWith('/') && (
            <Button variant="secondary" size="sm" onClick={() => navigate(interactiveRef)}>
              {ru ? 'Открыть полный тренажёр' : 'Kengaytirilgan simulyatorni ochish'}
              <ArrowUpRight size={14} />
            </Button>
          )}
        </div>
      ) : (
        <>
          <p className="text-[15px] font-bold leading-snug text-pfg">
            {ru ? step.promptRu : step.promptUz}
          </p>

          <div className="flex flex-col gap-2">
            {(ru ? step.optionsRu : step.optionsUz).map((label, idx) => {
              const chosen = pickedIdx === idx
              let cls = 'bg-psurface text-pfg hover:bg-pline'
              if (chosen) {
                cls =
                  idx === step.correctIdx
                    ? 'bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess ring-2 ring-psuccess'
                    : 'bg-[rgb(var(--p-warning-rgb)/0.16)] text-pwarning ring-2 ring-pwarning'
              }
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handlePick(idx)}
                  className={`rounded-2xl px-4 py-3 text-left text-sm font-semibold transition-colors ${cls}`}
                >
                  {label}
                </button>
              )
            })}
          </div>

          {pickedIdx !== null && (
            <div className="rounded-2xl bg-psurface p-3.5 space-y-3">
              <div className="flex items-start gap-2 text-xs font-medium leading-relaxed text-pfg">
                {isRight ? (
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-psuccess" />
                ) : (
                  <Lightbulb size={15} className="mt-0.5 shrink-0 text-pwarning" />
                )}
                <p>{ru ? step.explainRu : step.explainUz}</p>
              </div>
              {isRight && (
                <Button variant="primary" size="sm" onClick={handleAdvance}>
                  {stepIdx + 1 < CHECKPOINTS.length
                    ? (ru ? 'Дальше' : 'Keyingi vaziyat')
                    : (ru ? 'Завершить практику' : 'Mashqni yakunlash')}
                </Button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
