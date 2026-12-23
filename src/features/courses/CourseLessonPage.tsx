import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  FileQuestion,
  Lock,
  Play,
  Radio,
  Sparkles,
} from 'lucide-react'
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
  type CourseModuleItem,
  type MyCoursesResponse,
} from '../../shared/api'
import { track } from '../../shared/lib/analytics'
import { VideoLessonPlayer } from './components/VideoLessonPlayer'
import { CourseInlineQuiz } from './components/CourseInlineQuiz'
import { CourseInteractiveRunner } from './components/CourseInteractiveRunner'
import { CourseCheckoutSheet } from './components/CourseCheckoutSheet'

interface FlatLessonEntry {
  lesson: CourseLessonItem
  module: CourseModuleItem
  orderIndex: number
}

export default function CourseLessonPage() {
  const { slug = '', lessonId: rawLessonId = '' } = useParams<{ slug: string; lessonId: string }>()
  const activeLessonId = Number(rawLessonId)
  const navigate = useNavigate()
  const lang = useAppStore((s) => s.settings.language)
  const userId = useAppStore((s) => s.user?.id)
  const ru = lang === 'ru'

  const loadReqIdRef = useRef(0)
  const accessReqIdRef = useRef(0)

  const [course, setCourse] = useState<CourseDetailItem | null>(null)
  const [myData, setMyData] = useState<MyCoursesResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [lessonAccess, setLessonAccess] = useState<CourseLessonAccessResponse | null>(null)
  const [accessLoading, setAccessLoading] = useState(true)
  const [lockedPrompt, setLockedPrompt] = useState(false)

  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [certOpen, setCertOpen] = useState(false)
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null)
  const [awaitingStarsReturn, setAwaitingStarsReturn] = useState(false)

  const loadCourseAndProgress = useCallback(async () => {
    if (!slug) return
    const reqId = ++loadReqIdRef.current
    setLoading(true)
    setError(null)
    try {
      const [detail, mine] = await Promise.all([
        api.getCourseDetail(slug),
        api.getMyCourses().catch(() => null),
      ])
      if (reqId !== loadReqIdRef.current) return
      setCourse(detail)
      setMyData(mine)
    } catch {
      if (reqId !== loadReqIdRef.current) return
      setError(ru ? 'Курс не найден' : 'Kurs topilmadi')
    } finally {
      if (reqId === loadReqIdRef.current) setLoading(false)
    }
  }, [slug, ru])

  useEffect(() => {
    void loadCourseAndProgress()
  }, [loadCourseAndProgress])

  useEffect(() => {
    if (!awaitingStarsReturn) return
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        setAwaitingStarsReturn(false)
        void loadCourseAndProgress()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [awaitingStarsReturn, loadCourseAndProgress])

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
          void loadCourseAndProgress()
        } else if (res.status === 'cancelled' || res.status === 'failed') {
          setPendingOrderId(null)
        }
      } catch {
        // best-effort polling
      }
    }
    const timer = window.setInterval(() => void checkOrder(), 4000)
    return () => {
      stopped = true
      window.clearInterval(timer)
    }
  }, [pendingOrderId, loadCourseAndProgress])

  const progressMap = useMemo(() => {
    const map = new Map<number, CourseLessonProgressItem>()
    for (const p of myData?.progress ?? []) map.set(p.lessonId, p)
    return map
  }, [myData])

  const isCourseUnlocked = useMemo(() => {
    if (!course) return false
    if (course.accessMode === 'free') return true
    const owned = (myData?.entitlements ?? []).some((e) => e.courseId === course.id)
    const hasPro = Boolean(myData?.hasPro)
    if (course.accessMode === 'pro') return hasPro
    if (course.accessMode === 'paid') return owned
    return hasPro || owned
  }, [course, myData])

  const orderedEntries = useMemo<FlatLessonEntry[]>(() => {
    if (!course) return []
    const list: FlatLessonEntry[] = []
    for (const mod of course.modules) {
      for (const lesson of mod.lessons) {
        list.push({ lesson, module: mod, orderIndex: list.length })
      }
    }
    return list
  }, [course])

  const currentEntry = useMemo(
    () => orderedEntries.find((e) => e.lesson.id === activeLessonId) ?? null,
    [orderedEntries, activeLessonId],
  )
  const activeLesson = currentEntry?.lesson ?? null
  const currentModule = currentEntry?.module ?? null
  const followingEntry = currentEntry ? (orderedEntries[currentEntry.orderIndex + 1] ?? null) : null
  const completedCount = useMemo(
    () => orderedEntries.filter((e) => Boolean(progressMap.get(e.lesson.id)?.completedAt)).length,
    [orderedEntries, progressMap],
  )

  // Fetch lesson playback/access whenever activeLesson or entitlement changes
  useEffect(() => {
    if (!course || !activeLesson) return
    const allowed = activeLesson.isFreePreview || isCourseUnlocked
    if (!allowed) {
      setLessonAccess(null)
      setAccessLoading(false)
      setLockedPrompt(true)
      return
    }

    const reqId = ++accessReqIdRef.current
    setLockedPrompt(false)
    setAccessLoading(true)
    setLessonAccess(null)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    track('course_lesson_open', {
      courseId: course.id,
      lessonId: activeLesson.id,
      type: activeLesson.lessonType,
    })

    void api
      .getCourseLessonAccess(course.slug, activeLesson.id)
      .then((res) => {
        if (reqId !== accessReqIdRef.current) return
        setLessonAccess(res)
      })
      .catch(() => {
        if (reqId !== accessReqIdRef.current) return
        setLockedPrompt(true)
      })
      .finally(() => {
        if (reqId === accessReqIdRef.current) setAccessLoading(false)
      })
  }, [course, activeLesson, isCourseUnlocked])

  const persistProgress = useCallback(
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
      persistProgress(activeLesson, watchedSec, completed)
    },
    [activeLesson, persistProgress],
  )

  const handleJumpToEntry = (entry: FlatLessonEntry) => {
    if (!course) return
    const allowed = entry.lesson.isFreePreview || isCourseUnlocked
    if (!allowed) {
      if (course.accessMode === 'pro') {
        navigate('/premium')
      } else {
        setCheckoutOpen(true)
      }
      return
    }
    navigate(`/kurslar/${course.slug}/dars/${entry.lesson.id}`)
  }

  const headerTitle = currentEntry
    ? (ru
        ? `Шаг ${currentEntry.orderIndex + 1} из ${orderedEntries.length}`
        : `${currentEntry.orderIndex + 1} / ${orderedEntries.length}-dars`)
    : (ru ? 'Урок' : 'Dars')
  const headerSubtitle = currentModule ? (ru ? currentModule.titleRu : currentModule.titleUz) : undefined
  const isCurrentDone = activeLesson ? Boolean(progressMap.get(activeLesson.id)?.completedAt) : false

  return (
    <div className="min-h-dvh bg-pcanvas text-pfg">
      <PageHeader
        title={headerTitle}
        subtitle={headerSubtitle}
        size="md"
        onBack={() => navigate(`/kurslar/${slug}`)}
      />

      <div className="mx-auto max-w-2xl px-4 pt-2 pb-12">
        {loading && <div className="h-64 animate-pulse rounded-3xl bg-psurface" />}

        {!loading && (error || !course || !activeLesson) && (
          <div className="rounded-3xl bg-pcard p-6 text-center space-y-3">
            <p className="text-sm font-semibold text-pdanger">
              {error ?? (ru ? 'Урок не найден' : 'Dars topilmadi')}
            </p>
            <Button variant="secondary" size="sm" onClick={() => navigate(`/kurslar/${slug}`)}>
              {ru ? 'Вернуться к курсу' : 'Kurs dasturiga qaytish'}
            </Button>
          </div>
        )}

        {!loading && course && activeLesson && currentEntry && (
          <div className="flex flex-col gap-4">
            {/* Brilliant Segmented Lesson Step Bar */}
            <div className="flex items-center gap-1.5">
              {orderedEntries.map((entry) => {
                const done = Boolean(progressMap.get(entry.lesson.id)?.completedAt)
                const isCurrent = entry.lesson.id === activeLesson.id
                const unlocked = entry.lesson.isFreePreview || isCourseUnlocked
                return (
                  <button
                    key={entry.lesson.id}
                    type="button"
                    onClick={() => handleJumpToEntry(entry)}
                    aria-label={`${entry.orderIndex + 1}-dars`}
                    className={`h-2 flex-1 rounded-full transition-colors ${
                      isCurrent
                        ? 'bg-pprimary'
                        : done
                          ? 'bg-psuccess'
                          : unlocked
                            ? 'bg-psurface hover:bg-pline'
                            : 'bg-psurface opacity-45'
                    }`}
                  />
                )
              })}
            </div>

            {/* Locked Gate if student navigated to a locked lesson */}
            {lockedPrompt ? (
              <div className="rounded-3xl bg-pcard p-6 text-center space-y-4">
                <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-psurface text-pmuted">
                  <Lock size={26} />
                </div>
                <div>
                  <h1 className="text-base font-extrabold text-pfg">
                    {ru ? activeLesson.titleRu : activeLesson.titleUz}
                  </h1>
                  <p className="mt-1 text-xs text-pmuted">
                    {ru
                      ? 'Откройте полный доступ к курсу, чтобы продолжить обучение.'
                      : 'Keyingi darslar va amaliy testlarni davom ettirish uchun to‘liq kursni oching.'}
                  </p>
                </div>
                {(course.accessMode === 'paid' || course.accessMode === 'pro_or_paid') && course.priceUzs > 0 ? (
                  <Button variant="primary" size="lg" block onClick={() => setCheckoutOpen(true)}>
                    {ru
                      ? `Открыть курс · ${course.priceUzs.toLocaleString('uz-UZ')} сум`
                      : `Kursni ochish · ${course.priceUzs.toLocaleString('uz-UZ')} so‘m`}
                  </Button>
                ) : (
                  <Button variant="primary" size="lg" block onClick={() => navigate('/premium')}>
                    {ru ? 'Оформить Pro' : 'Pro obuna olish'}
                  </Button>
                )}
              </div>
            ) : accessLoading ? (
              <div className="aspect-video w-full animate-pulse rounded-3xl bg-psurface" />
            ) : (
              <>
                {/* Focused Main Stage: Video OR Interactive OR Inline Quiz */}
                {(activeLesson.lessonType === 'video' || activeLesson.lessonType === 'live_replay') && (
                  lessonAccess?.playback?.hlsUrl ? (
                    <VideoLessonPlayer
                      key={activeLesson.id}
                      hlsUrl={lessonAccess.playback.hlsUrl}
                      title={ru ? activeLesson.titleRu : activeLesson.titleUz}
                      initialWatchedSec={progressMap.get(activeLesson.id)?.watchedSec ?? 0}
                      fallbackDurationSec={activeLesson.durationSec}
                      posterUrl={course.coverUrl ?? undefined}
                      watermarkText={userId ? `KIVVI · ${userId}` : undefined}
                      lang={lang}
                      onProgress={handleVideoProgress}
                    />
                  ) : (
                    <div className="flex aspect-video w-full flex-col items-center justify-center rounded-3xl bg-pcard p-6 text-center">
                      <p className="text-sm font-bold text-pfg">
                        {ru ? 'Видео готовится к публикации' : 'Video dars nashrga tayyorlanmoqda'}
                      </p>
                    </div>
                  )
                )}

                {activeLesson.lessonType === 'interactive' && (
                  <CourseInteractiveRunner
                    key={activeLesson.id}
                    title={ru ? activeLesson.titleRu : activeLesson.titleUz}
                    interactiveRef={lessonAccess?.interactiveRef ?? null}
                    lang={lang}
                    isCompleted={isCurrentDone}
                    onComplete={() =>
                      persistProgress(activeLesson, Math.max(60, activeLesson.durationSec || 60), true)
                    }
                  />
                )}

                {activeLesson.lessonType === 'quiz' && (
                  <CourseInlineQuiz
                    key={activeLesson.id}
                    subjectId={course.subjectId || DEFAULT_SUBJECT_ID}
                    topicId={lessonAccess?.quizTopicId ?? null}
                    lang={lang}
                    onComplete={() =>
                      persistProgress(activeLesson, Math.max(60, activeLesson.durationSec || 60), true)
                    }
                  />
                )}

                {/* Focused Lesson Title + Next Step Flow Card */}
                <section className="rounded-3xl bg-pcard p-4 sm:p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h1 className="text-base font-extrabold leading-snug text-pfg sm:text-lg">
                        {ru ? activeLesson.titleRu : activeLesson.titleUz}
                      </h1>
                      {course.instructorName && (
                        <p className="mt-0.5 text-xs text-pmuted">{course.instructorName}</p>
                      )}
                    </div>
                    {isCurrentDone && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[rgb(var(--p-success-rgb)/0.15)] px-2.5 py-1 text-[11px] font-bold text-psuccess">
                        <CheckCircle2 size={13} />
                        {ru ? 'Пройдено' : 'O‘zlashtirildi'}
                      </span>
                    )}
                  </div>

                  {/* Single clean forward transition */}
                  {followingEntry && (
                    <p className="text-xs font-medium text-pmuted">
                      {ru ? 'Далее по курсу: ' : 'Keyingi mavzu: '}
                      <span className="font-bold text-pfg">
                        {ru ? followingEntry.lesson.titleRu : followingEntry.lesson.titleUz}
                      </span>
                    </p>
                  )}

                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    {followingEntry ? (
                      followingEntry.lesson.isFreePreview || isCourseUnlocked ? (
                        <Button
                          variant="primary"
                          size="lg"
                          block
                          onClick={() => {
                            if (!isCurrentDone && (activeLesson.lessonType === 'video' || activeLesson.lessonType === 'live_replay')) {
                              persistProgress(
                                activeLesson,
                                Math.max(progressMap.get(activeLesson.id)?.watchedSec ?? 0, activeLesson.durationSec || 60),
                                true,
                              )
                            }
                            handleJumpToEntry(followingEntry)
                          }}
                        >
                          {ru ? 'Перейти к следующему уроку' : 'Keyingi darsga o‘tish'}
                          <ArrowRight size={16} className="shrink-0" />
                        </Button>
                      ) : (
                        <Button variant="primary" size="lg" block onClick={() => setCheckoutOpen(true)}>
                          <Lock size={15} />
                          {ru
                            ? `Открыть продолжение · ${course.priceUzs.toLocaleString('uz-UZ')} сум`
                            : `Davomini ochish · ${course.priceUzs.toLocaleString('uz-UZ')} so‘m`}
                        </Button>
                      )
                    ) : orderedEntries.length > 0 && completedCount === orderedEntries.length ? (
                      <Button variant="primary" size="lg" block onClick={() => setCertOpen(true)}>
                        <Award size={17} />
                        {ru ? 'Получить сертификат курса' : 'Kurs sertifikatini olish'}
                      </Button>
                    ) : (
                      <Button variant="secondary" size="lg" block onClick={() => navigate(`/kurslar/${slug}`)}>
                        {ru ? 'К программе курса' : 'Kurs dasturiga qaytish'}
                      </Button>
                    )}
                  </div>
                </section>

                {/* Current Module Sibling Steps (quick context without clutter) */}
                {currentModule && currentModule.lessons.length > 1 && (
                  <section className="rounded-3xl bg-pcard p-4 space-y-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-pmuted">
                      {ru ? currentModule.titleRu : currentModule.titleUz}
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {currentModule.lessons.map((sibling) => {
                        const siblingEntry = orderedEntries.find((e) => e.lesson.id === sibling.id)
                        const isSelected = sibling.id === activeLesson.id
                        const done = Boolean(progressMap.get(sibling.id)?.completedAt)
                        const unlocked = sibling.isFreePreview || isCourseUnlocked
                        const Icon =
                          sibling.lessonType === 'interactive'
                            ? Sparkles
                            : sibling.lessonType === 'quiz'
                              ? FileQuestion
                              : sibling.lessonType === 'live_replay'
                                ? Radio
                                : Play

                        return (
                          <button
                            key={sibling.id}
                            type="button"
                            onClick={() => siblingEntry && handleJumpToEntry(siblingEntry)}
                            className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors ${
                              isSelected
                                ? 'bg-[rgb(var(--p-primary-rgb)/0.15)] text-pfg'
                                : 'bg-psurface text-pfg hover:bg-pline'
                            }`}
                          >
                            <span
                              className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                                done
                                  ? 'bg-psuccess text-white'
                                  : isSelected
                                    ? 'bg-pprimary text-ponprimary'
                                    : 'bg-pcard text-pmuted'
                              }`}
                            >
                              {done ? <Check size={13} strokeWidth={3} /> : !unlocked ? <Lock size={12} /> : <Icon size={13} />}
                            </span>
                            <span className="line-clamp-1 flex-1 text-xs font-bold">
                              {ru ? sibling.titleRu : sibling.titleUz}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {checkoutOpen && course && (
        <CourseCheckoutSheet
          course={course}
          lang={lang}
          onClose={() => setCheckoutOpen(false)}
          onOrderCreated={(orderId) => setPendingOrderId(orderId)}
          onPurchased={() => void loadCourseAndProgress()}
          onStarsStarted={() => setAwaitingStarsReturn(true)}
        />
      )}

      {certOpen && orderedEntries.length > 0 && (
        <CertificateModal
          score={completedCount}
          total={orderedEntries.length}
          percent={100}
          onClose={() => setCertOpen(false)}
        />
      )}
    </div>
  )
}
