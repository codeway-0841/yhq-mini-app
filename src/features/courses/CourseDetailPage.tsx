import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, Award, CheckCircle2, FileQuestion, Lock, Play, Radio, Sparkles } from 'lucide-react'
import { PageHeader } from '../../shared/components/ui/page-header'
import { Button } from '../../shared/components/ui/button'
import { useAppStore } from '../../shared/store/useAppStore'
import { useDailyStore, todayStr } from '../../shared/store/useDailyStore'
import { DEFAULT_SUBJECT_ID } from '../../../shared/subjects'
import { CertificateModal } from '../test'
import {
  api,
  type CourseDetailItem,
  type CourseLessonAccessResponse,
  type CourseLessonItem,
  type CourseLessonProgressItem,
  type MyCoursesResponse,
} from '../../shared/api'
import { goBack } from '../../shared/lib/navigation'
import { track } from '../../shared/lib/analytics'
import { VideoLessonPlayer } from './components/VideoLessonPlayer'
import { CourseCheckoutSheet } from './components/CourseCheckoutSheet'
import { CourseReviewsSection } from './components/CourseReviewsSection'

function formatDuration(sec: number, ru: boolean): string {
  if (sec <= 0) return ''
  const mins = Math.max(1, Math.round(sec / 60))
  return `${mins} ${ru ? 'мин' : 'min'}`
}

export default function CourseDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const lang = useAppStore((s) => s.settings.language)
  const userId = useAppStore((s) => s.user?.id)
  const ru = lang === 'ru'
  const courseReqIdRef = useRef(0)
  const lessonReqIdRef = useRef(0)

  const [course, setCourse] = useState<CourseDetailItem | null>(null)
  const [myData, setMyData] = useState<MyCoursesResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [activeLesson, setActiveLesson] = useState<CourseLessonItem | null>(null)
  const [lessonAccess, setLessonAccess] = useState<CourseLessonAccessResponse | null>(null)
  const [accessError, setAccessError] = useState<string | null>(null)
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
      track('course_view', { courseId: detail.id, slug: detail.slug })
    } catch {
      if (reqId !== courseReqIdRef.current) return
      setError(ru ? 'Курс не найден' : 'Kurs topilmadi')
    } finally {
      if (reqId === courseReqIdRef.current) setLoading(false)
    }
  }, [slug, ru])

  useEffect(() => {
    lessonReqIdRef.current++
    setActiveLesson(null)
    setLessonAccess(null)
    setAccessError(null)
    setCheckoutOpen(false)
    setCertOpen(false)
    setPendingOrderId(null)
    setAwaitingStarsReturn(false)
    void loadCourse()
  }, [slug, loadCourse])

  // Telegram Stars botdan qaytganda kurs holatini bir marta yangilash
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

  // Post-checkout entitlement refresh: to'lovdan qaytganda buyurtma holatini tekshiramiz (max 10 daqiqa)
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

  const { totalLessons, completedLessons, progressPct, nextLesson, orderedLessons } = useMemo(() => {
    if (!course) {
      return {
        totalLessons: 0,
        completedLessons: 0,
        progressPct: 0,
        nextLesson: null as CourseLessonItem | null,
        orderedLessons: [] as CourseLessonItem[],
      }
    }
    let total = 0
    let done = 0
    let firstIncomplete: CourseLessonItem | null = null
    const flat: CourseLessonItem[] = []
    for (const m of course.modules) {
      for (const l of m.lessons) {
        flat.push(l)
        total += 1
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
      nextLesson: firstIncomplete,
      orderedLessons: flat,
    }
  }, [course, progressMap])

  const followingLesson = useMemo(() => {
    if (!activeLesson) return null
    const idx = orderedLessons.findIndex((l) => l.id === activeLesson.id)
    if (idx < 0 || idx + 1 >= orderedLessons.length) return null
    return orderedLessons[idx + 1] ?? null
  }, [activeLesson, orderedLessons])

  const isCourseUnlocked = useMemo(() => {
    if (!course) return false
    if (course.accessMode === 'free') return true
    const owned = (myData?.entitlements ?? []).some((e) => e.courseId === course.id)
    const hasPro = Boolean(myData?.hasPro)
    if (course.accessMode === 'pro') return hasPro
    if (course.accessMode === 'paid') return owned
    return hasPro || owned
  }, [course, myData])

  const handleOpenLesson = async (lesson: CourseLessonItem) => {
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

    const reqId = ++lessonReqIdRef.current
    track('course_lesson_open', { courseId: course.id, lessonId: lesson.id, type: lesson.lessonType })
    setActiveLesson(lesson)
    setLessonAccess(null)
    setAccessError(null)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    try {
      const res = await api.getCourseLessonAccess(course.slug, lesson.id)
      if (reqId !== lessonReqIdRef.current) return
      setLessonAccess(res)
    } catch {
      if (reqId !== lessonReqIdRef.current) return
      setAccessError(ru ? 'Не удалось открыть урок' : 'Darsni ochishda xatolik yuz berdi')
    }
  }

  const persistLessonProgress = useCallback(
    (lesson: CourseLessonItem, watchedSec: number, completed: boolean) => {
      const alreadyDone = Boolean(progressMap.get(lesson.id)?.completedAt)
      if (completed && !alreadyDone) {
        track('course_lesson_complete', { lessonId: lesson.id, type: lesson.lessonType })
        if (userId && userId !== '0') {
          void useDailyStore
            .getState()
            .touchActivity(userId, todayStr(), course?.subjectId || DEFAULT_SUBJECT_ID)
            .catch(() => {})
        }
      }
      void api
        .saveCourseLessonProgress(lesson.id, { watchedSec, completed })
        .then((saved) => {
          setMyData((prev) => {
            const base: MyCoursesResponse = prev ?? { hasPro: false, entitlements: [], progress: [] }
            const rest = base.progress.filter((p) => p.lessonId !== saved.lessonId)
            return { ...base, progress: [...rest, saved] }
          })
        })
        .catch(() => {})
    },
    [course?.subjectId, progressMap, userId],
  )

  const handleVideoProgress = useCallback(
    (watchedSec: number, completed: boolean) => {
      if (!activeLesson) return
      persistLessonProgress(activeLesson, watchedSec, completed)
    },
    [activeLesson, persistLessonProgress],
  )

  const handleLaunchActivityLesson = () => {
    if (!activeLesson || !lessonAccess) return
    persistLessonProgress(activeLesson, Math.max(60, activeLesson.durationSec || 60), true)
    if (lessonAccess.lessonType === 'quiz' && lessonAccess.quizTopicId) {
      navigate('/test/1', { state: { mode: 'topic', topicId: lessonAccess.quizTopicId } })
    } else if (lessonAccess.lessonType === 'interactive') {
      const ref = lessonAccess.interactiveRef
      navigate(ref && ref.startsWith('/') ? ref : '/darslik')
    }
  }

  const title = course ? (ru ? course.titleRu : course.titleUz) : (ru ? 'Курс' : 'Kurs')
  const subtitle = course ? (ru ? course.subtitleRu : course.subtitleUz) : ''

  return (
    <div className="min-h-dvh bg-pcanvas text-pfg">
      <PageHeader title={title} subtitle={course?.instructorName || undefined} size="md" onBack={() => goBack(navigate)} />

      <div className="px-4 pb-10">
        {loading && <div className="h-44 animate-pulse rounded-2xl bg-psurface" />}

        {!loading && error && (
          <div className="rounded-2xl bg-pcard p-6 text-center">
            <p role="alert" className="text-sm font-medium text-pdanger">{error}</p>
          </div>
        )}

        {!loading && course && (
          <div className="flex flex-col gap-4">
            {/* Active video player or pending-video placeholder */}
            {activeLesson && lessonAccess?.playback?.hlsUrl && (
              <VideoLessonPlayer
                hlsUrl={lessonAccess.playback.hlsUrl}
                title={ru ? activeLesson.titleRu : activeLesson.titleUz}
                initialWatchedSec={progressMap.get(activeLesson.id)?.watchedSec ?? 0}
                posterUrl={course.coverUrl ?? undefined}
                watermarkText={userId ? `KIVVI · ${userId}` : undefined}
                lang={lang}
                onProgress={handleVideoProgress}
              />
            )}
            {activeLesson &&
              (activeLesson.lessonType === 'video' || activeLesson.lessonType === 'live_replay') &&
              lessonAccess &&
              !lessonAccess.playback?.hlsUrl && (
                <div className="rounded-2xl bg-pcard p-6 text-center">
                  <p className="text-sm font-semibold text-pfg">
                    {ru ? 'Видео скоро появится' : 'Video tez orada qo‘shiladi'}
                  </p>
                </div>
              )}

            {/* Interactive or Quiz lesson runner card inside the course flow */}
            {activeLesson &&
              (activeLesson.lessonType === 'interactive' || activeLesson.lessonType === 'quiz') &&
              lessonAccess && (
                <div className="rounded-2xl bg-pcard p-5 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[rgb(var(--p-primary-rgb)/0.15)] text-pprimary">
                      {activeLesson.lessonType === 'interactive' ? <Sparkles size={17} /> : <FileQuestion size={17} />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-pprimary">
                        {activeLesson.lessonType === 'interactive'
                          ? (ru ? 'Интерактивная практика' : 'Interaktiv amaliyot')
                          : (ru ? 'Проверка знаний (Тест)' : 'Bilimni tekshirish (Test)')}
                      </p>
                      <h2 className="truncate text-base font-bold text-pfg">
                        {ru ? activeLesson.titleRu : activeLesson.titleUz}
                      </h2>
                    </div>
                  </div>
                  <p className="text-xs text-pmuted">
                    {activeLesson.lessonType === 'interactive'
                      ? (ru
                          ? 'Закрепите тему на интерактивном тренажёре и переходите к следующему шагу.'
                          : 'Mavzuni interaktiv mashqda mustahkamlang va keyingi darsga o‘ting.')
                      : (ru
                          ? 'Решите тематический тест, чтобы проверить усвоение модуля.'
                          : 'Modul qanchalik o‘zlashtirilganini mavzu testi orqali tekshiring.')}
                  </p>
                  <Button variant="primary" size="default" block onClick={handleLaunchActivityLesson}>
                    {activeLesson.lessonType === 'interactive'
                      ? (ru ? 'Открыть практику' : 'Amaliy mashqni boshlash')
                      : (ru ? 'Начать тест по теме' : 'Mavzu testini boshlash')}
                    <ArrowRight size={15} />
                  </Button>
                </div>
              )}

            {/* Continuous Brilliant Lesson Chain Bar (mark complete & advance to next lesson) */}
            {activeLesson && lessonAccess && (() => {
              const isCurrentDone = Boolean(progressMap.get(activeLesson.id)?.completedAt)
              const nextTitle = followingLesson ? (ru ? followingLesson.titleRu : followingLesson.titleUz) : ''
              return (
                <div className="flex flex-col gap-2.5 rounded-2xl bg-pcard p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    {isCurrentDone ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-psuccess">
                        <CheckCircle2 size={15} />
                        {ru ? 'Урок пройден' : 'Dars yakunlandi'}
                      </span>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          persistLessonProgress(
                            activeLesson,
                            Math.max(progressMap.get(activeLesson.id)?.watchedSec ?? 0, activeLesson.durationSec || 60),
                            true,
                          )
                        }
                      >
                        <CheckCircle2 size={14} />
                        {ru ? 'Отметить пройденным' : 'Yakunlandi deb belgilash'}
                      </Button>
                    )}
                  </div>

                  {followingLesson ? (
                    <Button
                      variant={isCurrentDone ? 'primary' : 'secondary'}
                      size="sm"
                      onClick={() => void handleOpenLesson(followingLesson)}
                    >
                      <span className="max-w-[180px] truncate">
                        {ru ? `Далее: ${nextTitle}` : `Keyingi: ${nextTitle}`}
                      </span>
                      <ArrowRight size={14} />
                    </Button>
                  ) : totalLessons > 0 && completedLessons === totalLessons ? (
                    <Button variant="primary" size="sm" onClick={() => setCertOpen(true)}>
                      <Award size={14} />
                      {ru ? 'Сертификат' : 'Sertifikat olish'}
                    </Button>
                  ) : null}
                </div>
              )
            })()}

            {accessError && (
              <p role="alert" className="rounded-2xl bg-[rgb(var(--p-danger-rgb)/0.12)] px-4 py-3 text-sm font-medium text-pdanger">
                {accessError}
              </p>
            )}

            {/* Course summary, progress & CTA */}
            <div className="rounded-2xl bg-pcard p-4">
              {subtitle && <p className="text-sm text-pmuted">{subtitle}</p>}

              {totalLessons > 0 && (isCourseUnlocked || completedLessons > 0) && (
                <div className="mt-3">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                    <span className="text-pmuted">
                      {ru
                        ? `Пройдено ${completedLessons} из ${totalLessons}`
                        : `${completedLessons} / ${totalLessons} dars tugallandi`}
                    </span>
                    <span className="text-pfg">{progressPct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-psurface">
                    <div
                      className="h-full rounded-full bg-pprimary transition-[width] duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {totalLessons > 0 && completedLessons === totalLessons && (
                <div className="mt-4 flex flex-col gap-3 rounded-xl bg-psurface p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5">
                    <Award size={20} className="shrink-0 text-psuccess" />
                    <p className="text-xs font-bold text-pfg">
                      {ru ? 'Курс завершён! Ваш сертификат готов.' : 'Kurs yakunlandi! Sertifikatingiz tayyor.'}
                    </p>
                  </div>
                  <Button variant="primary" size="sm" onClick={() => setCertOpen(true)}>
                    {ru ? 'Получить сертификат' : 'Sertifikat olish'}
                  </Button>
                </div>
              )}

              {isCourseUnlocked && nextLesson && (
                <div className="mt-4">
                  <Button variant="primary" size="default" block onClick={() => void handleOpenLesson(nextLesson)}>
                    <Play size={15} />
                    {completedLessons > 0
                      ? (ru ? 'Продолжить обучение' : 'O‘qishni davom ettirish')
                      : (ru ? 'Начать курс' : 'Kursni boshlash')}
                  </Button>
                </div>
              )}

              {!isCourseUnlocked && (
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  {(course.accessMode === 'paid' || course.accessMode === 'pro_or_paid') && course.priceUzs > 0 && (
                    <Button
                      variant="primary"
                      size="default"
                      block
                      onClick={() => {
                        track('course_checkout_open', { courseId: course.id, slug: course.slug })
                        setCheckoutOpen(true)
                      }}
                    >
                      {ru
                        ? `Купить курс · ${course.priceUzs.toLocaleString('uz-UZ')} сум`
                        : `Kursni sotib olish · ${course.priceUzs.toLocaleString('uz-UZ')} so‘m`}
                    </Button>
                  )}
                  {(course.accessMode === 'pro' || course.accessMode === 'pro_or_paid') && (
                    <Button variant="secondary" size="default" block onClick={() => navigate('/premium')}>
                      {ru ? 'Открыть с Pro' : 'Pro obuna bilan ochish'}
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Modules & lessons */}
            {course.modules.map((mod) => (
              <section key={mod.id} className="rounded-2xl bg-pcard p-4">
                <h2 className="mb-3 text-sm font-bold text-pfg">
                  {ru ? mod.titleRu : mod.titleUz}
                </h2>
                <div className="flex flex-col gap-2">
                  {mod.lessons.map((lesson) => {
                    const done = Boolean(progressMap.get(lesson.id)?.completedAt)
                    const unlocked = lesson.isFreePreview || isCourseUnlocked
                    const isSelected = activeLesson?.id === lesson.id
                    const Icon =
                      lesson.lessonType === 'interactive'
                        ? Sparkles
                        : lesson.lessonType === 'quiz'
                          ? FileQuestion
                          : lesson.lessonType === 'live_replay'
                            ? Radio
                            : Play

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => void handleOpenLesson(lesson)}
                        className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left transition-colors ${
                          isSelected ? 'bg-[rgb(var(--p-primary-rgb)/0.15)] text-pfg' : 'bg-psurface hover:bg-pline'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-pcard text-pprimary">
                            {done ? <CheckCircle2 size={16} className="text-psuccess" /> : unlocked ? <Icon size={15} /> : <Lock size={14} className="text-pmuted" />}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-pfg">
                              {ru ? lesson.titleRu : lesson.titleUz}
                            </p>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-pmuted">
                              {lesson.durationSec > 0 && <span>{formatDuration(lesson.durationSec, ru)}</span>}
                              {lesson.isFreePreview && !isCourseUnlocked && (
                                <span className="rounded-full bg-[rgb(var(--p-success-rgb)/0.15)] px-2 py-0.5 font-semibold text-psuccess">
                                  {ru ? 'Бесплатно' : 'Bepul'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </section>
            ))}

            <CourseReviewsSection
              subjectId={course.subjectId}
              lang={lang}
              canWrite={isCourseUnlocked}
            />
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
