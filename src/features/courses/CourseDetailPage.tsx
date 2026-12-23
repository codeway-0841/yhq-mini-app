import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Award,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  FileQuestion,
  Layers,
  Lock,
  Play,
  PlayCircle,
  Radio,
  Sparkles,
} from 'lucide-react'
import { PageHeader } from '../../shared/components/ui/page-header'
import { Button } from '../../shared/components/ui/button'
import { useAppStore } from '../../shared/store/useAppStore'
import { CertificateModal } from '../test'
import {
  api,
  type CourseDetailItem,
  type CourseLessonItem,
  type CourseLessonProgressItem,
  type CourseLessonType,
  type MyCoursesResponse,
} from '../../shared/api'
import { goBack } from '../../shared/lib/navigation'
import { track } from '../../shared/lib/analytics'
import { CourseCheckoutSheet } from './components/CourseCheckoutSheet'

function formatDuration(sec: number, ru: boolean): string {
  if (sec <= 0) return ''
  const mins = Math.max(1, Math.round(sec / 60))
  return `${mins} ${ru ? 'мин' : 'daq'}`
}

function lessonTypeLabel(type: CourseLessonType, ru: boolean): string {
  if (type === 'interactive') return ru ? 'Интерактив' : 'Interaktiv mashq'
  if (type === 'quiz') return ru ? 'Проверка (Тест)' : 'Mavzu testi'
  if (type === 'live_replay') return ru ? 'Запись эфира' : 'Jonli dars yozuvi'
  return ru ? 'Видеоурок' : 'Video dars'
}

export default function CourseDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const lang = useAppStore((s) => s.settings.language)
  const ru = lang === 'ru'
  const courseReqIdRef = useRef(0)

  const [course, setCourse] = useState<CourseDetailItem | null>(null)
  const [myData, setMyData] = useState<MyCoursesResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [coverBroken, setCoverBroken] = useState(false)

  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [certOpen, setCertOpen] = useState(false)
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null)
  const [awaitingStarsReturn, setAwaitingStarsReturn] = useState(false)

  const loadCourse = useCallback(async () => {
    if (!slug) return
    const reqId = ++courseReqIdRef.current
    setLoading(true)
    setError(null)
    try {
      const [detail, mine] = await Promise.all([
        api.getCourseDetail(slug),
        api.getMyCourses().catch(() => null),
      ])
      if (reqId !== courseReqIdRef.current) return
      setCourse(detail)
      setMyData(mine)
      setCoverBroken(false)
      track('course_view', { courseId: detail.id, slug: detail.slug })
    } catch {
      if (reqId !== courseReqIdRef.current) return
      setError(ru ? 'Курс не найден' : 'Kurs topilmadi')
    } finally {
      if (reqId === courseReqIdRef.current) setLoading(false)
    }
  }, [slug, ru])

  useEffect(() => {
    setCheckoutOpen(false)
    setCertOpen(false)
    setPendingOrderId(null)
    setAwaitingStarsReturn(false)
    void loadCourse()
  }, [slug, loadCourse])

  useEffect(() => {
    if (!awaitingStarsReturn) return
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        setAwaitingStarsReturn(false)
        void loadCourse()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [awaitingStarsReturn, loadCourse])

  useEffect(() => {
    if (!pendingOrderId) return
    let stopped = false
    const deadline = Date.now() + 10 * 60 * 1000

    const checkOrder = async () => {
      if (Date.now() > deadline) {
        setPendingOrderId(null)
        return
      }
      try {
        const res = await api.checkPaymentOrder(pendingOrderId)
        if (stopped) return
        if (res.status === 'completed') {
          setPendingOrderId(null)
          void loadCourse()
        } else if (res.status === 'cancelled' || res.status === 'failed') {
          setPendingOrderId(null)
        }
      } catch {
        // best-effort polling
      }
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible') void checkOrder()
    }
    const timer = window.setInterval(() => void checkOrder(), 4000)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stopped = true
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [pendingOrderId, loadCourse])

  const progressMap = useMemo(() => {
    const map = new Map<number, CourseLessonProgressItem>()
    for (const p of myData?.progress ?? []) map.set(p.lessonId, p)
    return map
  }, [myData])

  const {
    totalLessons,
    completedLessons,
    progressPct,
    totalDurationSec,
    firstLesson,
    nextLesson,
    firstPreviewLesson,
  } = useMemo(() => {
    if (!course) {
      return {
        totalLessons: 0,
        completedLessons: 0,
        progressPct: 0,
        totalDurationSec: 0,
        firstLesson: null as CourseLessonItem | null,
        nextLesson: null as CourseLessonItem | null,
        firstPreviewLesson: null as CourseLessonItem | null,
      }
    }
    let total = 0
    let done = 0
    let durSum = 0
    let first: CourseLessonItem | null = null
    let firstIncomplete: CourseLessonItem | null = null
    let preview: CourseLessonItem | null = null

    for (const m of course.modules) {
      for (const l of m.lessons) {
        if (!first) first = l
        if (!preview && l.isFreePreview) preview = l
        total += 1
        durSum += Math.max(0, l.durationSec)
        if (progressMap.get(l.id)?.completedAt) {
          done += 1
        } else if (!firstIncomplete) {
          firstIncomplete = l
        }
      }
    }
    return {
      totalLessons: total,
      completedLessons: done,
      progressPct: total > 0 ? Math.round((done / total) * 100) : 0,
      totalDurationSec: durSum,
      firstLesson: first,
      nextLesson: firstIncomplete,
      firstPreviewLesson: preview,
    }
  }, [course, progressMap])

  const isCourseUnlocked = useMemo(() => {
    if (!course) return false
    if (course.accessMode === 'free') return true
    const owned = (myData?.entitlements ?? []).some((e) => e.courseId === course.id)
    const hasPro = Boolean(myData?.hasPro)
    if (course.accessMode === 'pro') return hasPro
    if (course.accessMode === 'paid') return owned
    return hasPro || owned
  }, [course, myData])

  const handleSelectLesson = (lesson: CourseLessonItem) => {
    if (!course) return
    const allowed = lesson.isFreePreview || isCourseUnlocked
    if (!allowed) {
      if (course.accessMode === 'pro') {
        navigate('/premium')
      } else {
        track('course_checkout_open', { courseId: course.id, slug: course.slug })
        setCheckoutOpen(true)
      }
      return
    }
    navigate(`/kurslar/${course.slug}/dars/${lesson.id}`)
  }

  const title = course ? (ru ? course.titleRu : course.titleUz) : (ru ? 'Курс' : 'Kurs')
  const subtitle = course ? (ru ? course.subtitleRu : course.subtitleUz) : ''
  const targetResumeLesson = nextLesson ?? firstLesson

  let globalStepNumber = 0

  return (
    <div className="min-h-dvh bg-pcanvas text-pfg">
      <PageHeader
        title={ru ? 'Программа курса' : 'Kurs dasturi'}
        subtitle={course?.instructorName || undefined}
        size="md"
        onBack={() => goBack(navigate)}
      />

      <div className="mx-auto max-w-2xl px-4 pt-2 pb-12">
        {loading && (
          <div className="space-y-4">
            <div className="h-64 animate-pulse rounded-3xl bg-psurface" />
            <div className="h-44 animate-pulse rounded-3xl bg-psurface" />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl bg-pcard p-6 text-center">
            <p role="alert" className="text-sm font-medium text-pdanger">{error}</p>
          </div>
        )}

        {!loading && course && (
          <div className="flex flex-col gap-5">
            {/* 1. Clean Hero Overview Card */}
            <section className="overflow-hidden rounded-3xl bg-pcard">
              <div className="relative aspect-video w-full bg-psurface">
                {course.coverUrl && !coverBroken ? (
                  <img
                    src={course.coverUrl}
                    alt={title}
                    onError={() => setCoverBroken(true)}
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex size-full flex-col items-center justify-center gap-2 bg-psurface">
                    <div className="grid size-14 place-items-center rounded-2xl bg-[rgb(var(--p-primary-rgb)/0.15)] text-pprimary">
                      <PlayCircle size={32} />
                    </div>
                  </div>
                )}

                {/* Meta chips over bottom of cover */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-4 pt-8 pb-3 text-white">
                  <div className="flex items-center gap-2 text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1">
                      <Layers size={12} />
                      {totalLessons} {ru ? 'уроков' : 'ta dars'}
                    </span>
                    {totalDurationSec > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1">
                        <Clock size={12} />
                        {formatDuration(totalDurationSec, ru)}
                      </span>
                    )}
                  </div>

                  {isCourseUnlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[rgb(var(--p-success-rgb)/0.25)] px-2.5 py-1 text-[11px] font-extrabold text-[#6ee7a0]">
                      <CheckCircle2 size={12} />
                      {course.accessMode === 'free' ? (ru ? 'Бесплатно' : 'Bepul') : (ru ? 'Доступ открыт' : 'Ochilgan')}
                    </span>
                  ) : course.accessMode === 'pro' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-pprimary px-2.5 py-1 text-[11px] font-extrabold text-ponprimary">
                      <Crown size={12} /> Pro
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                <div>
                  <h1 className="text-lg font-extrabold leading-snug text-pfg sm:text-xl">{title}</h1>
                  {subtitle && (
                    <p className="mt-1.5 text-xs leading-relaxed text-pmuted sm:text-sm">{subtitle}</p>
                  )}
                </div>

                {/* Progress bar (shown when unlocked or already started) */}
                {totalLessons > 0 && (isCourseUnlocked || completedLessons > 0) && (
                  <div className="rounded-2xl bg-psurface p-3">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                      <span className="text-pmuted">
                        {ru
                          ? `Освоено ${completedLessons} из ${totalLessons}`
                          : `${completedLessons} / ${totalLessons} qadam o‘zlashtirildi`}
                      </span>
                      <span className="tabular-nums text-pfg">{progressPct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-pcard">
                      <div
                        className="h-full rounded-full bg-pprimary transition-[width] duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* ONE Decisive Primary Action */}
                {isCourseUnlocked ? (
                  totalLessons > 0 && completedLessons === totalLessons ? (
                    <div className="flex flex-col gap-2.5 sm:flex-row">
                      <Button variant="primary" size="lg" block onClick={() => setCertOpen(true)}>
                        <Award size={17} />
                        {ru ? 'Получить сертификат' : 'Sertifikatni olish'}
                      </Button>
                      {firstLesson && (
                        <Button variant="secondary" size="lg" block onClick={() => handleSelectLesson(firstLesson)}>
                          {ru ? 'Повторить курс' : 'Qayta ko‘rish'}
                        </Button>
                      )}
                    </div>
                  ) : targetResumeLesson ? (
                    <Button variant="primary" size="lg" block onClick={() => handleSelectLesson(targetResumeLesson)}>
                      <Play size={16} className="fill-current" />
                      {completedLessons > 0
                        ? (ru ? 'Продолжить обучение' : 'O‘qishni davom ettirish')
                        : (ru ? 'Начать 1-й урок' : '1-darsni boshlash')}
                    </Button>
                  ) : null
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {(course.accessMode === 'paid' || course.accessMode === 'pro_or_paid') && course.priceUzs > 0 && (
                      <Button
                        variant="primary"
                        size="lg"
                        block
                        onClick={() => {
                          track('course_checkout_open', { courseId: course.id, slug: course.slug })
                          setCheckoutOpen(true)
                        }}
                      >
                        {ru
                          ? `Открыть полный курс · ${course.priceUzs.toLocaleString('uz-UZ')} сум`
                          : `To‘liq kursni ochish · ${course.priceUzs.toLocaleString('uz-UZ')} so‘m`}
                      </Button>
                    )}

                    <div className="flex flex-col gap-2 sm:flex-row">
                      {firstPreviewLesson && (
                        <Button variant="secondary" size="default" block onClick={() => handleSelectLesson(firstPreviewLesson)}>
                          <Play size={15} />
                          {ru ? 'Бесплатный пробный урок' : '1-darsni bepul ko‘rish'}
                        </Button>
                      )}
                      {(course.accessMode === 'pro' || course.accessMode === 'pro_or_paid') && (
                        <Button
                          variant={course.accessMode === 'pro' ? 'primary' : 'secondary'}
                          size="default"
                          block
                          onClick={() => navigate('/premium')}
                        >
                          <Crown size={15} />
                          {ru ? 'Открыть с подпиской Pro' : 'Pro obuna bilan ochish'}
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* 2. Brilliant Connected Step-Path Syllabus */}
            <div className="space-y-4">
              {course.modules.map((mod, modIdx) => {
                const modDone = mod.lessons.filter((l) => Boolean(progressMap.get(l.id)?.completedAt)).length
                return (
                  <section key={mod.id} className="rounded-3xl bg-pcard p-4 sm:p-5">
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono text-[10.5px] font-extrabold uppercase tracking-wider text-pprimary">
                          {ru ? `МОДУЛЬ ${modIdx + 1}` : `${modIdx + 1}-BO‘LIM`}
                        </span>
                        <h2 className="mt-0.5 text-[15px] font-extrabold leading-snug text-pfg">
                          {ru ? mod.titleRu : mod.titleUz}
                        </h2>
                      </div>
                      <span className="shrink-0 rounded-full bg-psurface px-2.5 py-1 font-mono text-[11px] font-bold tabular-nums text-pmuted">
                        {modDone}/{mod.lessons.length}
                      </span>
                    </div>

                    <div className="flex flex-col">
                      {mod.lessons.map((lesson, idxInMod) => {
                        globalStepNumber += 1
                        const stepNum = globalStepNumber
                        const done = Boolean(progressMap.get(lesson.id)?.completedAt)
                        const unlocked = lesson.isFreePreview || isCourseUnlocked
                        const isNextUp = unlocked && !done && nextLesson?.id === lesson.id
                        const isLastInMod = idxInMod === mod.lessons.length - 1

                        const TypeIcon =
                          lesson.lessonType === 'interactive'
                            ? Sparkles
                            : lesson.lessonType === 'quiz'
                              ? FileQuestion
                              : lesson.lessonType === 'live_replay'
                                ? Radio
                                : Play

                        return (
                          <div key={lesson.id} className="relative flex items-stretch gap-3.5">
                            {/* Connected step timeline rail */}
                            <div className="flex flex-col items-center">
                              <span
                                className={`grid size-9 shrink-0 place-items-center rounded-full font-mono text-xs font-black transition-colors ${
                                  done
                                    ? 'bg-psuccess text-white'
                                    : isNextUp
                                      ? 'bg-pprimary text-ponprimary ring-4 ring-[rgb(var(--p-primary-rgb)/0.2)]'
                                      : unlocked
                                        ? 'bg-psurface text-pfg'
                                        : 'bg-psurface text-pmuted'
                                }`}
                              >
                                {done ? (
                                  <Check size={16} strokeWidth={3} />
                                ) : !unlocked ? (
                                  <Lock size={14} />
                                ) : (
                                  String(stepNum).padStart(2, '0')
                                )}
                              </span>
                              {!isLastInMod && (
                                <span
                                  className={`my-1 w-0.5 flex-1 rounded-full ${
                                    done ? 'bg-psuccess' : 'bg-pline'
                                  }`}
                                />
                              )}
                            </div>

                            {/* Lesson card row */}
                            <button
                              type="button"
                              onClick={() => handleSelectLesson(lesson)}
                              className={`mb-2.5 flex flex-1 items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-left transition-colors ${
                                isNextUp
                                  ? 'bg-[rgb(var(--p-primary-rgb)/0.14)] hover:bg-[rgb(var(--p-primary-rgb)/0.2)]'
                                  : 'bg-psurface hover:bg-pline'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <p className="line-clamp-2 text-sm font-bold leading-snug text-pfg">
                                  {ru ? lesson.titleRu : lesson.titleUz}
                                </p>
                                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-pmuted">
                                  <span className="inline-flex items-center gap-1">
                                    <TypeIcon size={12} className={isNextUp ? 'text-pprimary' : ''} />
                                    {lessonTypeLabel(lesson.lessonType, ru)}
                                  </span>
                                  {lesson.durationSec > 0 && (
                                    <span>· {formatDuration(lesson.durationSec, ru)}</span>
                                  )}
                                  {lesson.isFreePreview && !isCourseUnlocked && (
                                    <span className="rounded-full bg-[rgb(var(--p-success-rgb)/0.15)] px-2 py-0.5 text-[10px] font-bold text-psuccess">
                                      {ru ? 'Бесплатно' : 'Bepul'}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  </section>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {checkoutOpen && course && (
        <CourseCheckoutSheet
          course={course}
          lang={lang}
          onClose={() => setCheckoutOpen(false)}
          onOrderCreated={(orderId) => setPendingOrderId(orderId)}
          onPurchased={() => void loadCourse()}
          onStarsStarted={() => setAwaitingStarsReturn(true)}
        />
      )}

      {certOpen && totalLessons > 0 && (
        <CertificateModal
          score={completedLessons}
          total={totalLessons}
          percent={100}
          onClose={() => setCertOpen(false)}
        />
      )}
    </div>
  )
}
