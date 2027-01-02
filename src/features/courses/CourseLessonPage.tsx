import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileQuestion,
  Lock,
  Play,
  Puzzle,
  Radio,
} from 'lucide-react'
import { PageHeader } from '../../shared/components/ui/page-header'
import { Button } from '../../shared/components/ui/button'
import { goBack } from '../../shared/lib/navigation'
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
  type CourseLessonType,
  type CourseModuleItem,
  type MyCoursesResponse,
} from '../../shared/api'
import { track } from '../../shared/lib/analytics'
import { VideoLessonPlayer } from './components/VideoLessonPlayer'
import { CourseInlineQuiz } from './components/CourseInlineQuiz'
import { CourseInteractiveRunner } from './components/CourseInteractiveRunner'
import { InteractiveLessonRunner } from './components/InteractiveLessonRunner'
import { CourseCheckoutSheet } from './components/CourseCheckoutSheet'

interface FlatLessonEntry {
  lesson: CourseLessonItem
  module: CourseModuleItem
  orderIndex: number
}

function formatDuration(sec: number, ru: boolean): string {
  if (sec <= 0) return ''
  const mins = Math.max(1, Math.round(sec / 60))
  return `${mins} ${ru ? 'мин' : 'daq'}`
}

function lessonTypeLabel(type: CourseLessonType, ru: boolean): string {
  if (type === 'interactive') return ru ? 'Интерактив' : 'Interaktiv'
  if (type === 'quiz') return ru ? 'Тест' : 'Test'
  if (type === 'live_replay') return ru ? 'Эфир' : 'Jonli dars'
  return ru ? 'Видео' : 'Video'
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
  const interactiveReqIdRef = useRef(0)

  const [course, setCourse] = useState<CourseDetailItem | null>(null)
  const [myData, setMyData] = useState<MyCoursesResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [lessonAccess, setLessonAccess] = useState<CourseLessonAccessResponse | null>(null)
  const [accessLoading, setAccessLoading] = useState(true)
  const [lockedPrompt, setLockedPrompt] = useState(false)

  const [activeTab, setActiveTab] = useState<'lessons' | 'about'>('lessons')
  const [expandedModules, setExpandedModules] = useState<Record<number, boolean>>({})

  const [interactiveData, setInteractiveData] = useState<{
    lessonId: number
    lesson: import('../../../shared/ai-courses').AiCourseLessonPublic
    grading: import('../../../shared/ai-courses').AiCourseGrading | null
  } | null>(null)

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
  const progressPct = orderedEntries.length > 0 ? Math.round((completedCount / orderedEntries.length) * 100) : 0

  // Keep current module expanded when navigating between lessons
  useEffect(() => {
    if (!course || !currentModule) return
    setExpandedModules((prev) => {
      if (prev[currentModule.id]) return prev
      const next = { ...prev, [currentModule.id]: true }
      if (course.modules.length <= 2) {
        for (const m of course.modules) next[m.id] = true
      }
      return next
    })
  }, [course, currentModule])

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

  // Brilliant-uslubidagi interaktiv dars payloadi (javob kalitlari serverda qoladi)
  useEffect(() => {
    if (!course || !activeLesson || lessonAccess?.interactiveRef !== 'brilliant-style') {
      setInteractiveData(null)
      return
    }
    const reqId = ++interactiveReqIdRef.current
    void api.getInteractiveLesson(course.slug, activeLesson.id)
      .then((res) => {
        if (reqId === interactiveReqIdRef.current) setInteractiveData(res)
      })
      .catch(() => {
        if (reqId === interactiveReqIdRef.current) setInteractiveData(null)
      })
  }, [course, activeLesson, lessonAccess?.interactiveRef])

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

  const courseTitle = course ? (ru ? course.titleRu : course.titleUz) : (ru ? 'Урок' : 'Dars')
  const courseSubtitle = course ? (ru ? course.subtitleRu : course.subtitleUz) : ''
  const headerSubtitle = currentEntry
    ? (ru
        ? `Урок ${currentEntry.orderIndex + 1} из ${orderedEntries.length}`
        : `${currentEntry.orderIndex + 1} / ${orderedEntries.length}-dars`)
    : undefined
  const isCurrentDone = activeLesson ? Boolean(progressMap.get(activeLesson.id)?.completedAt) : false
  const isVideoStage = Boolean(
    activeLesson && (activeLesson.lessonType === 'video' || activeLesson.lessonType === 'live_replay'),
  )

  let globalLessonNum = 0

  if (interactiveData && activeLesson && course) {
    return (
      <InteractiveLessonRunner
        key={activeLesson.id}
        slug={course.slug}
        lessonId={activeLesson.id}
        title={ru ? activeLesson.titleRu : activeLesson.titleUz}
        lang={lang}
        initialLesson={interactiveData.lesson}
        initialGrading={interactiveData.grading}
        hasNext={Boolean(followingEntry)}
        onClose={() => navigate(`/kurslar/${course.slug}`)}
        onComplete={(passed) => {
          if (passed) {
            persistProgress(activeLesson, Math.max(60, activeLesson.durationSec || 60), true)
            if (followingEntry) navigate(`/kurslar/${course.slug}/dars/${followingEntry.lesson.id}`)
            else navigate(`/kurslar/${course.slug}`)
          } else {
            setInteractiveData(null)
          }
        }}
      />
    )
  }

  return (
    <div className="min-h-dvh bg-pcanvas text-pfg">
      <PageHeader
        title={courseTitle}
        subtitle={headerSubtitle}
        size="md"
        onBack={() => goBack(navigate, { fallback: `/kurslar/${slug}` })}
      />

      {loading && (
        <div className="mx-auto max-w-2xl px-4 pt-3 space-y-4">
          <div className="aspect-video w-full animate-pulse rounded-2xl bg-psurface" />
          <div className="h-28 animate-pulse rounded-2xl bg-psurface" />
        </div>
      )}

      {!loading && (error || !course || !activeLesson) && (
        <div className="mx-auto max-w-2xl px-4 pt-4">
          <div className="rounded-2xl bg-pcard p-6 text-center space-y-3">
            <p className="text-sm font-semibold text-pdanger">
              {error ?? (ru ? 'Урок не найден' : 'Dars topilmadi')}
            </p>
            <Button variant="secondary" size="sm" onClick={() => navigate(`/kurslar/${slug}`)}>
              {ru ? 'Вернуться к курсу' : 'Kurs dasturiga qaytish'}
            </Button>
          </div>
        </div>
      )}

      {!loading && course && activeLesson && currentEntry && (
        <div className="mx-auto max-w-2xl pb-12">
          {/* 1. Sticky Top Stage (Edge-to-edge on mobile for video, Udemy/Coursera pattern) */}
          {lockedPrompt ? (
            <div className="px-4 pt-3">
              <div className="rounded-2xl bg-pcard p-6 text-center space-y-4">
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
                      ? `Открыть курс — ${course.priceUzs.toLocaleString('uz-UZ')} сум`
                      : `Kursni ochish — ${course.priceUzs.toLocaleString('uz-UZ')} so‘m`}
                  </Button>
                ) : (
                  <Button variant="primary" size="lg" block onClick={() => navigate('/premium')}>
                    {ru ? 'Оформить Pro' : 'Pro obuna olish'}
                  </Button>
                )}
              </div>
            </div>
          ) : accessLoading ? (
            <div className="sm:px-4 sm:pt-2">
              <div className="aspect-video w-full animate-pulse bg-psurface sm:rounded-2xl" />
            </div>
          ) : (
            <>
              {isVideoStage ? (
                <div className="sticky top-[var(--safe-top)] z-20 bg-pcanvas sm:static sm:px-4 sm:pt-2">
                  {lessonAccess?.playback?.hlsUrl ? (
                    <VideoLessonPlayer
                      key={activeLesson.id}
                      hlsUrl={lessonAccess.playback.hlsUrl}
                      title={ru ? activeLesson.titleRu : activeLesson.titleUz}
                      initialWatchedSec={progressMap.get(activeLesson.id)?.watchedSec ?? 0}
                      fallbackDurationSec={activeLesson.durationSec}
                      posterUrl={course.coverUrl ?? undefined}
                      watermarkText={userId ? `KIVVI #${userId}` : undefined}
                      lang={lang}
                      edgeToEdge
                      onProgress={handleVideoProgress}
                    />
                  ) : (
                    <div className="flex aspect-video w-full flex-col items-center justify-center bg-pcard p-6 text-center sm:rounded-2xl">
                      <p className="text-sm font-bold text-pfg">
                        {ru ? 'Видео готовится к публикации' : 'Video dars nashrga tayyorlanmoqda'}
                      </p>
                    </div>
                  )}
                  {/* Thin course progress bar right below video */}
                  <div className="h-1 w-full bg-psurface sm:hidden">
                    <div
                      className="h-full bg-pprimary transition-[width] duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div className="px-4 pt-3">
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
                </div>
              )}

              {/* 2. Compact Lesson Title & Next Action Strip */}
              <div className="px-4 pt-4 pb-3 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h1 className="text-base font-extrabold leading-snug text-pfg sm:text-lg">
                      {ru ? activeLesson.titleRu : activeLesson.titleUz}
                    </h1>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-pmuted">
                      {currentModule && (
                        <span className="truncate">{ru ? currentModule.titleRu : currentModule.titleUz}</span>
                      )}
                      {activeLesson.durationSec > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Clock size={11} /> {formatDuration(activeLesson.durationSec, ru)}
                        </span>
                      )}
                    </div>
                  </div>
                  {isCurrentDone && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[rgb(var(--p-success-rgb)/0.15)] px-2.5 py-1 text-[11px] font-bold text-psuccess">
                      <CheckCircle2 size={12} />
                      {ru ? 'Пройдено' : 'Tugatildi'}
                    </span>
                  )}
                </div>

                {/* Single clean primary forward CTA */}
                <div className="flex items-center gap-2">
                  {followingEntry ? (
                    followingEntry.lesson.isFreePreview || isCourseUnlocked ? (
                      <Button
                        variant="primary"
                        size="default"
                        block
                        onClick={() => {
                          if (!isCurrentDone && isVideoStage) {
                            persistProgress(
                              activeLesson,
                              Math.max(progressMap.get(activeLesson.id)?.watchedSec ?? 0, activeLesson.durationSec || 60),
                              true,
                            )
                          }
                          handleJumpToEntry(followingEntry)
                        }}
                      >
                        {ru ? 'Следующий урок' : 'Keyingi dars'}
                        <ArrowRight size={15} className="shrink-0" />
                      </Button>
                    ) : (
                      <Button variant="primary" size="default" block onClick={() => setCheckoutOpen(true)}>
                        <Lock size={14} />
                        {ru
                          ? `Открыть продолжение — ${course.priceUzs.toLocaleString('uz-UZ')} сум`
                          : `Davomini ochish — ${course.priceUzs.toLocaleString('uz-UZ')} so‘m`}
                      </Button>
                    )
                  ) : orderedEntries.length > 0 && completedCount === orderedEntries.length ? (
                    <Button variant="primary" size="default" block onClick={() => setCertOpen(true)}>
                      <Award size={16} />
                      {ru ? 'Получить сертификат' : 'Sertifikatni olish'}
                    </Button>
                  ) : isVideoStage && !isCurrentDone ? (
                    <Button
                      variant="primary"
                      size="default"
                      block
                      onClick={() =>
                        persistProgress(
                          activeLesson,
                          Math.max(progressMap.get(activeLesson.id)?.watchedSec ?? 0, activeLesson.durationSec || 60),
                          true,
                        )
                      }
                    >
                      <Check size={16} />
                      {ru ? 'Отметить как пройденный' : 'Darsni tugatish'}
                    </Button>
                  ) : (
                    <Button variant="secondary" size="default" block onClick={() => navigate(`/kurslar/${slug}`)}>
                      {ru ? 'К программе курса' : 'Kurs dasturiga qaytish'}
                    </Button>
                  )}
                </div>
              </div>

              {/* 3. Udemy / Coursera Segmented Tabs below the Player */}
              <div className="px-4 pt-1">
                <div
                  role="tablist"
                  aria-label={ru ? 'Разделы урока' : 'Dars bo‘limlari'}
                  className="mb-3 grid grid-cols-2 gap-1 rounded-2xl bg-psurface p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'lessons'}
                    onClick={() => setActiveTab('lessons')}
                    className={`rounded-xl py-2 text-xs font-bold transition-colors ${
                      activeTab === 'lessons'
                        ? 'bg-pcard text-pfg shadow-sm'
                        : 'text-pmuted hover:text-pfg'
                    }`}
                  >
                    {ru ? `Уроки (${orderedEntries.length})` : `Darslar (${orderedEntries.length})`}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'about'}
                    onClick={() => setActiveTab('about')}
                    className={`rounded-xl py-2 text-xs font-bold transition-colors ${
                      activeTab === 'about'
                        ? 'bg-pcard text-pfg shadow-sm'
                        : 'text-pmuted hover:text-pfg'
                    }`}
                  >
                    {ru ? 'О курсе' : 'Kurs haqida'}
                  </button>
                </div>

                {activeTab === 'lessons' ? (
                  <div className="space-y-2.5">
                    {course.modules.map((mod, modIdx) => {
                      const modDone = mod.lessons.filter((l) => Boolean(progressMap.get(l.id)?.completedAt)).length
                      const isExpanded = Boolean(expandedModules[mod.id])
                      const startIdx = globalLessonNum
                      globalLessonNum += mod.lessons.length

                      return (
                        <div key={mod.id} className="overflow-hidden rounded-2xl bg-pcard">
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedModules((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))
                            }
                            className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-psurface"
                          >
                            <div className="min-w-0 flex-1">
                              <span className="text-[10.5px] font-bold text-pprimary">
                                {ru ? `Раздел ${modIdx + 1}` : `${modIdx + 1}-bo‘lim`}
                              </span>
                              <p className="truncate text-xs font-extrabold text-pfg sm:text-sm">
                                {ru ? mod.titleRu : mod.titleUz}
                              </p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="rounded-full bg-psurface px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-pmuted">
                                {modDone}/{mod.lessons.length}
                              </span>
                              <ChevronDown
                                size={16}
                                className={`text-pmuted transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                              />
                            </div>
                          </button>

                          {isExpanded && (
                            <div className="flex flex-col gap-1 px-2.5 pb-2.5">
                              {mod.lessons.map((lesson, idxInMod) => {
                                const entry = orderedEntries.find((e) => e.lesson.id === lesson.id)
                                const num = startIdx + idxInMod + 1
                                const isSelected = lesson.id === activeLesson.id
                                const done = Boolean(progressMap.get(lesson.id)?.completedAt)
                                const unlocked = lesson.isFreePreview || isCourseUnlocked
                                const Icon =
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
                                    onClick={() => entry && handleJumpToEntry(entry)}
                                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                                      isSelected
                                        ? 'bg-[rgb(var(--p-primary-rgb)/0.14)] text-pfg'
                                        : 'bg-psurface text-pfg hover:bg-pline'
                                    }`}
                                  >
                                    <span
                                      className={`grid size-7 shrink-0 place-items-center rounded-full font-mono text-[11px] font-bold ${
                                        done
                                          ? 'bg-psuccess text-white'
                                          : isSelected
                                            ? 'bg-pprimary text-ponprimary'
                                            : 'bg-pcard text-pmuted'
                                      }`}
                                    >
                                      {done ? (
                                        <Check size={13} strokeWidth={3} />
                                      ) : !unlocked ? (
                                        <Lock size={12} />
                                      ) : (
                                        num
                                      )}
                                    </span>

                                    <div className="min-w-0 flex-1">
                                      <p className="line-clamp-1 text-xs font-bold leading-snug text-pfg">
                                        {ru ? lesson.titleRu : lesson.titleUz}
                                      </p>
                                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-pmuted">
                                        <span className="inline-flex items-center gap-1">
                                          <Icon size={10} className={isSelected ? 'text-pprimary' : ''} />
                                          <span>{lessonTypeLabel(lesson.lessonType, ru)}</span>
                                        </span>
                                        {lesson.durationSec > 0 && (
                                          <span>{formatDuration(lesson.durationSec, ru)}</span>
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
                  </div>
                ) : (
                  <div className="rounded-2xl bg-pcard p-4 space-y-4">
                    <div>
                      <h2 className="text-sm font-extrabold text-pfg">{courseTitle}</h2>
                      {course.instructorName && (
                        <p className="mt-0.5 text-xs font-medium text-pmuted">{course.instructorName}</p>
                      )}
                      {courseSubtitle && (
                        <p className="mt-2 text-xs leading-relaxed text-pmuted">{courseSubtitle}</p>
                      )}
                    </div>

                    <div className="rounded-xl bg-psurface p-3">
                      <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                        <span className="text-pmuted">
                          {ru
                            ? `Прогресс: ${completedCount} из ${orderedEntries.length}`
                            : `Jarayon: ${completedCount} / ${orderedEntries.length} dars`}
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

                    <Button variant="secondary" size="sm" block onClick={() => navigate(`/kurslar/${slug}`)}>
                      {ru ? 'Открыть страницу курса' : 'Kurs sahifasiga o‘tish'}
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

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
