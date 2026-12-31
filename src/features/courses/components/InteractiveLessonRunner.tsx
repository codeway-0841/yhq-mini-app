import { useMemo, useRef, useState } from 'react'
import { BookOpen, Check, ChevronDown, ChevronUp, Lightbulb, Sparkles } from 'lucide-react'
import { BrilliantPracticeHeader, BrilliantPracticeFeedbackDock } from '../../../shared/components/BrilliantPracticeChrome'
import { Button } from '../../../shared/components/ui/button'
import { playSound } from '../../../shared/lib/sounds'
import { isLessonFullyAnswered, type AiCourseAnswers, type AiCourseGrading, type AiCourseLessonPublic, type AiCoursePracticePublic } from '../../../../shared/ai-courses'
import { api } from '../../../shared/api'

export interface InteractiveLessonRunnerProps {
  slug: string
  lessonId: number
  title: string
  lang: 'uz' | 'ru'
  initialLesson: AiCourseLessonPublic | null
  initialGrading: AiCourseGrading | null
  hasNext: boolean
  onClose: () => void
  onComplete: (passed: boolean) => void
}

const EMPTY_ANSWERS: AiCourseAnswers = { flashcard: {}, mcq: {}, cloze: {}, order: {} }

function templateParts(template: string): string[] {
  return template.split(/(\{\{[^}]+\}\})/g)
}

function blankIdFromToken(token: string): string {
  return token.replace(/^\{\{|\}\}$/g, '').trim()
}

export function InteractiveLessonRunner({
  slug, lessonId, title, lang, initialLesson, initialGrading, hasNext, onClose, onComplete,
}: InteractiveLessonRunnerProps) {
  const ru = lang === 'ru'
  const [lesson] = useState<AiCourseLessonPublic | null>(initialLesson)
  const [answers, setAnswers] = useState<AiCourseAnswers>(EMPTY_ANSWERS)
  const [grading, setGrading] = useState<AiCourseGrading | null>(initialGrading)
  const [coinsEarned, setCoinsEarned] = useState(0)
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [explainOpen, setExplainOpen] = useState(false)
  const [pageIdx, setPageIdx] = useState(0)
  const [practiceIdx, setPracticeIdx] = useState(0)
  const [showPractice, setShowPractice] = useState(false)
  const clientTokenRef = useRef(`ic-${lessonId}-${Math.random().toString(36).slice(2, 12)}-${Date.now()}`)
  const explainRef = useRef<HTMLDivElement | null>(null)

  const practices = lesson?.practices ?? []
  const practice = practices[practiceIdx] as AiCoursePracticePublic | undefined
  const page = lesson?.pages[pageIdx]
  const fullAnswered = useMemo(() => lesson ? isLessonFullyAnswered(lesson.practices, answers) : false, [lesson, answers])
  const submitted = Boolean(grading)
  const allCorrect = submitted && grading?.passed === true
  const answeredStatus = submitted ? (allCorrect ? 'correct' : 'wrong') : (fullAnswered ? 'pending' : null)

  const setMcq = (id: string, optId: string) =>
    setAnswers((prev) => ({ ...prev, mcq: { ...prev.mcq, [id]: optId } }))
  const setCloze = (practiceId: string, blankId: string, value: string) =>
    setAnswers((prev) => ({
      ...prev,
      cloze: { ...prev.cloze, [practiceId]: { ...(prev.cloze[practiceId] ?? {}), [blankId]: value } },
    }))
  const setOrder = (practiceId: string, ids: string[]) =>
    setAnswers((prev) => ({ ...prev, order: { ...prev.order, [practiceId]: ids } }))
  const moveOrder = (practiceId: string, ids: string[], from: number, to: number) => {
    if (to < 0 || to >= ids.length) return
    const next = [...ids]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    setOrder(practiceId, next)
  }

  const submit = async () => {
    if (!lesson || !fullAnswered || checking || submitted) return
    setChecking(true)
    setError(null)
    try {
      const res = await api.completeInteractiveLesson(slug, lessonId, {
        answers,
        clientToken: clientTokenRef.current,
      })
      setGrading(res.grading)
      setCoinsEarned(res.coinsAwarded)
      playSound(res.grading.passed ? 'correct' : 'incorrect')
      setExplainOpen(!res.grading.passed)
    } catch (e) {
      setError(ru ? 'Yuborishda xatolik. Qayta urining.' : 'Yuborishda xatolik. Qayta urining.')
      console.error('[interactive-lesson] submit failed', e)
    } finally {
      setChecking(false)
    }
  }

  const handleExplain = () => {
    setExplainOpen(true)
    setTimeout(() => explainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60)
  }

  const handleContinue = () => {
    if (submitted) {
      onComplete(allCorrect)
    } else if (practiceIdx + 1 < practices.length) {
      setPracticeIdx((i) => i + 1)
    } else if (!showPractice) {
      setShowPractice(true)
    }
  }

  const total = lesson ? lesson.pages.length + practices.length : 1
  const currentIndex = showPractice ? lesson!.pages.length + practiceIdx : pageIdx

  if (!lesson) {
    return (
      <div className="flex min-h-dvh flex-col bg-pcanvas">
        <BrilliantPracticeHeader
          currentIndex={0} total={1} answeredCount={0} outcomes={{}}
          onClose={onClose} closeLabel={ru ? 'Yopish' : 'Yopish'} language={lang}
        />
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <p className="text-base font-bold text-pfg">{ru ? 'Dars yuklanmoqda...' : 'Dars yuklanmoqda...'}</p>
          <Button variant="secondary" onClick={() => window.location.reload()}>
            {ru ? 'Qayta yuklash' : 'Qayta yuklash'}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col bg-pcanvas">
      <BrilliantPracticeHeader
        currentIndex={currentIndex}
        total={total}
        answeredCount={Object.keys(answers.mcq).length + Object.keys(answers.cloze).length + Object.keys(answers.order).length + Object.keys(answers.flashcard).length}
        outcomes={Object.fromEntries(Object.values(grading?.perTask ?? {}).map((v, i) => [i, v.correct ? 'correct' : 'wrong']))}
        onClose={onClose}
        closeLabel={ru ? 'Yopish' : 'Yopish'}
        language={lang}
        streakHot={allCorrect}
      />

      <main className="mx-auto w-full max-w-[540px] flex-1 px-4 pt-4 pb-44">
        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-pmuted">
          {ru ? 'Урок' : 'Dars'} · {title}
        </p>

        {!showPractice && page && (
          <div className="brilliant-practice-run space-y-4">
            <article className="rounded-3xl bg-pcard p-5">
              {page.kind === 'text' ? (
                <>
                  <h1 className="text-[22px] font-extrabold leading-tight text-pfg">{page.heading}</h1>
                  <p className="mt-3 text-[15px] leading-relaxed text-pfg/90">{page.body}</p>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 text-pprimary">
                    <BookOpen size={16} />
                    <h2 className="text-[16px] font-extrabold">{page.heading}</h2>
                  </div>
                  <div className="mt-4 space-y-3">
                    {page.items.map((item, idx) => (
                      <div key={`${item.label}-${idx}`} className="space-y-1">
                        <div className="flex justify-between text-[13px] font-semibold text-pfg">
                          <span>{item.label}</span>
                          <span className="tabular-nums text-pmuted">{item.value}</span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-psurface">
                          <div className="h-full rounded-full bg-pprimary transition-[width] duration-500" style={{ width: `${item.value}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              <div className="mt-5 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-pmuted">
                  {pageIdx + 1} / {lesson.pages.length}
                </span>
                <Button
                  variant="primary"
                  onClick={() => {
                    if (pageIdx + 1 < lesson.pages.length) setPageIdx((p) => p + 1)
                    else setShowPractice(true)
                  }}
                >
                  {ru ? 'Далее' : 'Keyingi'}
                </Button>
              </div>
            </article>
            <div className="rounded-2xl bg-psurface px-4 py-3 text-[13px] font-medium text-pmuted">
              <Sparkles size={14} className="mr-1.5 inline text-pprimary" />
              {lesson.tldr}
            </div>
          </div>
        )}

        {showPractice && practice && (
          <section className="brilliant-practice-run space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-pmuted">
                {ru ? 'Практика' : 'Mashq'} · {practiceIdx + 1} / {practices.length}
              </span>
              <span className="rounded-full bg-[rgb(var(--p-primary-rgb)/0.14)] px-2.5 py-1 text-[11px] font-bold text-pprimary">
                {practice.kind === 'mcq' ? (ru ? 'Выбор' : 'Tanlov')
                  : practice.kind === 'cloze' ? (ru ? 'Заполнить' : 'To‘ldirish')
                    : practice.kind === 'order' ? (ru ? 'Порядок' : 'Tartib')
                      : (ru ? 'Карточка' : 'Karta')}
              </span>
            </div>

            <div className="rounded-3xl bg-pcard p-5">
              <h2 className="text-[18px] font-extrabold leading-snug text-pfg">{practice.prompt}</h2>

              {practice.kind === 'mcq' && (
                <div className="mt-4 space-y-2.5">
                  {practice.options.map((opt, idx) => {
                    const selected = answers.mcq[practice.id] === opt.id
                    const verdict = grading?.perTask[practice.id]
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={submitted}
                        onClick={() => setMcq(practice.id, opt.id)}
                        className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-[15px] font-semibold transition-colors ${
                          verdict
                            ? (selected && verdict.correct) ? 'border-emerald-500 bg-emerald-500/10 text-pfg'
                              : (selected && !verdict.correct) ? 'border-rose-500 bg-rose-500/10 text-pfg'
                                : 'border-pline bg-psurface text-pfg'
                            : selected ? 'border-[#3557ff] bg-[rgb(var(--p-primary-rgb)/0.12)] text-pfg'
                              : 'border-pline bg-psurface text-pfg'
                        }`}
                      >
                        <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-extrabold ${
                          selected ? 'bg-[#3557ff] text-white' : 'bg-pcanvas text-pmuted'
                        }`}>{`A${idx + 1}`}</span>
                        <span className="min-w-0 flex-1">{opt.text}</span>
                        {selected && !verdict && <Check size={17} className="shrink-0 text-[#3557ff]" />}
                      </button>
                    )
                  })}
                </div>
              )}

              {practice.kind === 'cloze' && (
                <div className="mt-4 space-y-4">
                  <p className="text-[16px] font-semibold leading-loose text-pfg">
                    {templateParts(practice.template).map((part, idx) => {
                      if (!part.startsWith('{{')) return <span key={idx}>{part}</span>
                      const bid = blankIdFromToken(part)
                      return (
                        <input
                          key={idx}
                          type="text"
                          disabled={submitted}
                          value={answers.cloze[practice.id]?.[bid] ?? ''}
                          onChange={(e) => setCloze(practice.id, bid, e.target.value)}
                          placeholder="..."
                          className="mx-1 inline-block w-28 rounded-xl border-2 border-pline bg-psurface px-2.5 py-1 text-center text-[15px] font-bold text-pfg outline-none focus:border-[#3557ff]"
                        />
                      )
                    })}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {practice.pool.map((word) => {
                      const used = Object.values(answers.cloze[practice.id] ?? {}).includes(word)
                      return (
                        <button
                          key={word}
                          type="button"
                          disabled={submitted || used}
                          onClick={() => {
                            const firstBlank = practice.blanks.find((b) => !answers.cloze[practice.id]?.[b.id])
                            if (firstBlank) setCloze(practice.id, firstBlank.id, word)
                          }}
                          className={`cursor-pointer rounded-full border border-pline px-3.5 py-1.5 text-[13px] font-bold ${
                            used ? 'opacity-40' : 'bg-psurface text-pfg hover:border-[#3557ff]'
                          }`}
                        >{word}</button>
                      )
                    })}
                  </div>
                </div>
              )}

              {practice.kind === 'order' && (
                <div className="mt-4 space-y-2">
                  {(() => {
                    const chosen = answers.order[practice.id] ?? []
                    const byId = new Map(practice.steps.map((s) => [s.id, s.text]))
                    return chosen.map((stepId, idx) => (
                      <div key={stepId} className="flex items-center gap-2 rounded-2xl border-2 border-pline bg-psurface px-3 py-2.5">
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#3557ff] text-xs font-extrabold text-white">{idx + 1}</span>
                        <span className="min-w-0 flex-1 text-[14px] font-semibold text-pfg">{byId.get(stepId) ?? stepId}</span>
                        {!submitted && (
                          <div className="flex flex-col">
                            <button type="button" aria-label="Yuqori" disabled={idx === 0}
                              onClick={() => moveOrder(practice.id, chosen, idx, idx - 1)}
                              className="cursor-pointer p-0.5 text-pmuted disabled:opacity-30"><ChevronUp size={16} /></button>
                            <button type="button" aria-label="Pastki" disabled={idx === chosen.length - 1}
                              onClick={() => moveOrder(practice.id, chosen, idx, idx + 1)}
                              className="cursor-pointer p-0.5 text-pmuted disabled:opacity-30"><ChevronDown size={16} /></button>
                          </div>
                        )}
                      </div>
                    ))
                  })()}
                  {!submitted && (answers.order[practice.id]?.length ?? 0) < practice.steps.length && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {practice.steps
                        .filter((s) => !(answers.order[practice.id] ?? []).includes(s.id))
                        .map((s) => (
                          <button key={s.id} type="button"
                            onClick={() => setOrder(practice.id, [...(answers.order[practice.id] ?? []), s.id])}
                            className="cursor-pointer rounded-full border border-pline bg-psurface px-3 py-1.5 text-[13px] font-semibold text-pfg hover:border-[#3557ff]"
                          >{s.text}</button>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {practice.kind === 'flashcard' && (
                <div className="mt-4 space-y-3">
                  <div className="rounded-2xl bg-psurface p-4 text-[15px] font-semibold text-pfg">
                    {answers.flashcard[practice.id] ? practice.answer : (ru ? 'Kartani ochish uchun bosing' : 'Kartani ochish uchun bosing')}
                  </div>
                  {!submitted && (
                    <div className="flex gap-2">
                      <Button variant="secondary" className="flex-1" onClick={() => setAnswers((p) => ({ ...p, flashcard: { ...p.flashcard, [practice.id]: 'unknown' } }))}>
                        {ru ? 'Ещё учу' : 'Hali o‘rganyapman'}
                      </Button>
                      <Button variant="primary" className="flex-1" onClick={() => setAnswers((p) => ({ ...p, flashcard: { ...p.flashcard, [practice.id]: 'known' } }))}>
                        {ru ? 'Знаю' : 'Bilaman'}
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {error && <p className="rounded-2xl bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-600">{error}</p>}
          </section>
        )}

        {explainOpen && submitted && (
          <div ref={explainRef} className="mt-4 space-y-3 rounded-3xl bg-pcard p-5">
            <div className="flex items-center gap-2 text-pprimary">
              <Lightbulb size={17} />
              <h3 className="text-[16px] font-extrabold">{ru ? 'Nima uchun?' : 'Nima uchun?'}</h3>
            </div>
            {lesson.knowledgeCards.map((card) => (
              <div key={card.id} className="rounded-2xl bg-psurface p-3.5">
                <p className="text-[13px] font-extrabold text-pfg">{card.title}</p>
                <p className="mt-1 text-[13.5px] leading-relaxed text-pfg/90">{card.body}</p>
              </div>
            ))}
            {grading && (
              <p className="text-[13px] font-bold text-pmuted">
                {ru ? 'To‘g‘ri javoblar' : 'To‘g‘ri javoblar'}: {grading.correctCount} / {grading.totalCount}
              </p>
            )}
          </div>
        )}
      </main>

      <BrilliantPracticeFeedbackDock
        answeredStatus={answeredStatus}
        isPhase2={false}
        coinsEarned={coinsEarned}
        language={lang}
        canCheck={fullAnswered}
        checking={checking}
        onCheck={submit}
        onExplain={handleExplain}
        onContinue={handleContinue}
        continueLabel={submitted
          ? (hasNext ? (ru ? 'Далее' : 'Keyingi dars') : (ru ? 'Готово' : 'Tugatish'))
          : (ru ? 'Продолжить' : 'Davom etish')}
      />
    </div>
  )
}
