import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Award,
  Check,
  ChevronDown,
  Clock,
  Crown,
  FileQuestion,
  Layers,
  Lock,
  Play,
  PlayCircle,
  Puzzle,
  Radio,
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
  if (mins >= 60) {
    const h = Math.floor(mins / 60)
    const m = mins % 60
    return m > 0 ? `${h}${ru ? 'ч' : 's'} ${m}${ru ? 'м' : 'd'}` : `${h}${ru ? 'ч' : 's'}`
  }
  return `${mins} ${ru ? 'мин' : 'daq'}`
}

function lessonTypeLabel(type: CourseLessonType, ru: boolean): string {
  if (type === 'interactive') return ru ? 'Интерактив' : 'Interaktiv mashq'
  if (type === 'quiz') return ru ? 'Тест' : 'Mavzu testi'
  if (type === 'live_replay') return ru ? 'Запись эфира' : 'Jonli dars'
  return ru ? 'Видео' : 'Video dars'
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
  const [expandedModules, setExpandedModules] = useState<Record<number, boolean>>({})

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
    setExpandedModules({})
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

  // Auto-expand active module (or all modules when <= 2)
  useEffect(() => {
    if (!course || course.modules.length === 0) return
    setExpandedModules((prev) => {
      if (Object.keys(prev).length > 0) return prev
      const next: Record<number, boolean> = {}
      if (course.modules.length <= 2) {
        for (const m of course.modules) next[m.id] = true
      } else {
        const targetModId = nextLesson?.moduleId ?? course.modules[0]!.id
        next[targetModId] = true
      }
      return next
    })
  }, [course, nextLesson?.moduleId])

  const toggleModule = (moduleId: number) => {
    setExpandedModules((prev) => ({ ...prev, [moduleId]: !prev[moduleId] }))
  }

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
  const showStickyBuyBar = Boolean(
    !loading &&
      course &&
      !isCourseUnlocked &&
      (course.accessMode === 'paid' || course.accessMode === 'pro_or_paid') &&
      course.priceUzs > 0,
  )

  let globalStepNumber = 0

  return (
    <div className="min-h-dvh bg-pcanvas text-pfg">
      <PageHeader
        title={ru ? 'Курс' : 'Kurs'}
        subtitle={course?.instructorName || undefined}
        size="md"
        onBack={() => goBack(navigate)}
      />

      <div className={`mx-auto max-w-2xl px-4 pt-2 ${showStickyBuyBar ? 'pb-28' : 'pb-12'}`}>
        {loading && (
          <div className="space-y-4 animate-pulse">
            <div className="rounded-2xl bg-pcard p-4 space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="aspect-video w-24 shrink-0 rounded-xl bg-psurface sm:w-32" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-28 rounded bg-psurface" />
                  <div className="h-5 w-4/5 rounded bg-psurface" />
                </div>
              </div>
              <div className="h-12 w-full rounded-xl bg-psurface" />
              <div className="h-12 w-full rounded-full bg-psurface" />
            </div>
            <div className="rounded-2xl bg-pcard p-4 space-y-2.5">
              <div className="h-4 w-36 rounded bg-psurface" />
              <div className="h-12 w-full rounded-xl bg-psurface" />
              <div className="h-12 w-full rounded-xl bg-psurface" />
            </div>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl bg-pcard p-6 text-center">
            <p role="alert" className="text-sm font-medium text-pdanger">{error}</p>
          </div>
        )}

        {!loading && course && (
          <div className="flex flex-col gap-5">
            {/* 1. Adaptive Overview Card: Compact for enrolled learners, rich preview for visitors */}
            {isCourseUnlocked ? (
              <section className="rounded-2xl bg-pcard p-4 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-xl bg-psurface sm:w-32">
                    {course.coverUrl && !coverBroken ? (
                      <img
                        src={course.coverUrl}
                        alt={title}
                        onError={() => setCoverBroken(true)}
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center">
                        <PlayCircle size={26} className="text-pprimary" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-pmuted">
                      <span>{totalLessons} {ru ? 'уроков' : 'ta dars'}</span>
                      {totalDurationSec > 0 && <span>{formatDuration(totalDurationSec, ru)}</span>}
                    </div>
                    <h1 className="mt-1.5 text-base font-extrabold leading-snug text-pfg sm:text-lg">
                      {title}
                    </h1>
                  </div>
                </div>

                {totalLessons > 0 && (
                  <div className="rounded-xl bg-psurface p-3">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                      <span className="text-pmuted">
                        {ru
                          ? `Пройдено ${completedLessons} из ${totalLessons}`
                          : `${completedLessons} / ${totalLessons} dars tugatildi`}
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

                {totalLessons > 0 && completedLessons === totalLessons ? (
                  <div className="flex flex-col gap-2 sm:flex-row">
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
                ) : null}
              </section>
            ) : (
              <section className="overflow-hidden rounded-2xl bg-pcard">
                <div className="relative aspect-video w-full bg-psurface">
                  {course.coverUrl && !coverBroken ? (
                    <img
                      src={course.coverUrl}
                      alt={title}
                      onError={() => setCoverBroken(true)}
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center bg-psurface">
                      <PlayCircle size={40} className="text-pprimary opacity-80" />
                    </div>
                  )}

                  {firstPreviewLesson && (
                    <button
                      type="button"
                      onClick={() => handleSelectLesson(firstPreviewLesson)}
                      aria-label={ru ? 'Смотреть бесплатный урок' : 'Bepul darsni ko‘rish'}
                      className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors hover:bg-black/35"
                    >
                      <span className="inline-flex items-center gap-2 rounded-full bg-pprimary px-4 py-2.5 text-xs font-bold text-ponprimary shadow-lg">
                        <Play size={14} className="fill-current" />
                        {ru ? 'Бесплатный урок' : 'Bepul darsni ko‘rish'}
                      </span>
                    </button>
                  )}
                </div>

                <div className="p-4 sm:p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-pmuted">
                    <span className="inline-flex items-center gap-1 rounded-full bg-psurface px-2.5 py-1 text-pfg">
                      <Layers size={12} />
                      {totalLessons} {ru ? 'уроков' : 'ta dars'}
                    </span>
                    {totalDurationSec > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-psurface px-2.5 py-1 text-pfg">
                        <Clock size={12} />
                        {formatDuration(totalDurationSec, ru)}
                      </span>
                    )}
                    {course.accessMode === 'pro' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[rgb(var(--p-primary-rgb)/0.15)] px-2.5 py-1 font-bold text-pprimary">
                        <Crown size={12} /> Pro
                      </span>
                    )}
                  </div>

                  <div>
                    <h1 className="text-lg font-extrabold leading-snug text-pfg sm:text-xl">{title}</h1>
                    {subtitle && (
                      <p className="mt-1.5 text-xs leading-relaxed text-pmuted sm:text-sm">{subtitle}</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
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
                          ? `Открыть курс — ${course.priceUzs.toLocaleString('uz-UZ')} сум`
                          : `Kursni ochish — ${course.priceUzs.toLocaleString('uz-UZ')} so‘m`}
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
              </section>
            )}

            {/* 2. Collapsible Curriculum Accordions (Udemy / Coursera Pattern) */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-extrabold text-pfg">
                  {ru ? 'Программа курса' : 'Kurs tarkibi'}
                </h2>
                <div className="flex items-center gap-3 text-xs font-semibold text-pmuted">
                  <span>{course.modules.length} {ru ? 'разделов' : 'bo‘lim'}</span>
                  <span>{totalLessons} {ru ? 'уроков' : 'dars'}</span>
                </div>
              </div>

              {course.modules.map((mod, modIdx) => {
                const modDone = mod.lessons.filter((l) => Boolean(progressMap.get(l.id)?.completedAt)).length
                const isExpanded = Boolean(expandedModules[mod.id])
                const startStep = globalStepNumber
                globalStepNumber += mod.lessons.length

                return (
                  <div key={mod.id} className="overflow-hidden rounded-2xl bg-pcard">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => toggleModule(mod.id)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-psurface"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] font-bold text-pprimary">
                          {ru ? `Раздел ${modIdx + 1}` : `${modIdx + 1}-bo‘lim`}
                        </span>
                        <h3 className="mt-0.5 text-sm font-extrabold leading-snug text-pfg">
                          {ru ? mod.titleRu : mod.titleUz}
                        </h3>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="rounded-full bg-psurface px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-pmuted">
                          {modDone}/{mod.lessons.length}
                        </span>
                        <ChevronDown
                          size={18}
                          className={`text-pmuted transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                        />
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="flex flex-col gap-1.5 px-3 pb-3">
                        {mod.lessons.map((lesson, idxInMod) => {
                          const stepNum = startStep + idxInMod + 1
                          const done = Boolean(progressMap.get(lesson.id)?.completedAt)
                          const unlocked = lesson.isFreePreview || isCourseUnlocked
                          const isNextUp = unlocked && !done && nextLesson?.id === lesson.id

                          const TypeIcon =
                            lesson.lessonType === 'interactive'
                              ? Puzzle
                              : lesson.lessonType === 'quiz'
                                ? FileQuestion
                                : lesson.lessonType === 'live_replay'
                                  ? Radio
                                  : Play

                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => handleSelectLesson(lesson)}
                              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                                isNextUp
                                  ? 'bg-[rgb(var(--p-primary-rgb)/0.14)] hover:bg-[rgb(var(--p-primary-rgb)/0.2)]'
                                  : 'bg-psurface hover:bg-pline'
                              }`}
                            >
                              <span
                                className={`grid size-8 shrink-0 place-items-center rounded-full font-mono text-xs font-bold ${
                                  done
                                    ? 'bg-psuccess text-white'
                                    : isNextUp
                                      ? 'bg-pprimary text-ponprimary'
                                      : unlocked
                                        ? 'bg-pcard text-pfg'
                                        : 'bg-pcard text-pmuted'
                                }`}
                              >
                                {done ? (
                                  <Check size={14} strokeWidth={3} />
                                ) : !unlocked ? (
                                  <Lock size={13} />
                                ) : (
                                  stepNum
                                )}
                              </span>

                              <div className="min-w-0 flex-1">
                                <p className="line-clamp-2 text-xs font-bold leading-snug text-pfg sm:text-sm">
                                  {ru ? lesson.titleRu : lesson.titleUz}
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-medium text-pmuted">
                                  <span className="inline-flex items-center gap-1">
                                    <TypeIcon size={11} className={isNextUp ? 'text-pprimary' : ''} />
                                    {lessonTypeLabel(lesson.lessonType, ru)}
                                  </span>
                                  {lesson.durationSec > 0 && (
                                    <span>{formatDuration(lesson.durationSec, ru)}</span>
                                  )}
                                  {lesson.isFreePreview && !isCourseUnlocked && (
                                    <span className="rounded-full bg-[rgb(var(--p-success-rgb)/0.15)] px-2 py-0.5 text-[10px] font-bold text-psuccess">
                                      {ru ? 'Бесплатно' : 'Bepul'}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </section>
          </div>
        )}
      </div>

      {/* Sticky Bottom CTA on mobile for paid locked courses */}
      {showStickyBuyBar && course && (
        <div className="fixed inset-x-0 bottom-0 z-30 bg-pcanvas px-4 pt-2.5 pb-[calc(0.75rem+var(--safe-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.08)] sm:hidden">
          <div className="mx-auto flex max-w-2xl items-center gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-pmuted">{ru ? 'Полный доступ' : 'To‘liq kurs'}</p>
              <p className="text-sm font-extrabold tabular-nums text-pfg">
                {course.priceUzs.toLocaleString('uz-UZ')} {ru ? 'сум' : 'so‘m'}
              </p>
            </div>
            <div className="flex-1">
              <Button
                variant="primary"
                size="default"
                block
                onClick={() => {
                  track('course_checkout_open', { courseId: course.id, slug: course.slug })
                  setCheckoutOpen(true)
                }}
              >
                {ru ? 'Открыть курс' : 'Kursni ochish'}
              </Button>
            </div>
          </div>
        </div>
      )}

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
