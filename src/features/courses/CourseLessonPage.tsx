import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileQuestion,
  Lock,
  Play,
  Radio,
  Sparkles,
} from 'lucide-react'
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
import { CourseCheckoutSheet } from './components/CourseCheckoutSheet'
import './courses.css'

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
  if (type === 'interactive') return ru ? 'Интерактивная практика' : 'Interaktiv mashq'
  if (type === 'quiz') return ru ? 'Проверочный тест' : 'Mavzu testi'
  if (type === 'live_replay') return ru ? 'Запись эфира' : 'Jonli dars yozuvi'
  return ru ? 'Видеоурок' : 'Video dars'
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
  const [mobileTab, setMobileTab] = useState<'playlist' | 'overview'>('playlist')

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
  const previousEntry = currentEntry && currentEntry.orderIndex > 0 ? orderedEntries[currentEntry.orderIndex - 1]! : null
  const followingEntry = currentEntry ? (orderedEntries[currentEntry.orderIndex + 1] ?? null) : null
  const completedCount = useMemo(
    () => orderedEntries.filter((e) => Boolean(progressMap.get(e.lesson.id)?.completedAt)).length,
    [orderedEntries, progressMap],
  )
  const coursePct = orderedEntries.length > 0 ? Math.round((completedCount / orderedEntries.length) * 100) : 0
  const allDone = orderedEntries.length > 0 && completedCount === orderedEntries.length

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
      window.scrollTo({ top: 0, behavior: 'auto' })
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

  const isCurrentDone = activeLesson ? Boolean(progressMap.get(activeLesson.id)?.completedAt) : false

  const handleNextStep = () => {
    if (!activeLesson) return
    if (!isCurrentDone && (activeLesson.lessonType === 'video' || activeLesson.lessonType === 'live_replay')) {
      persistProgress(
        activeLesson,
        Math.max(progressMap.get(activeLesson.id)?.watchedSec ?? 0, activeLesson.durationSec || 60),
        true,
      )
    }
    if (followingEntry) {
      handleJumpToEntry(followingEntry)
    } else if (allDone) {
      setCertOpen(true)
    } else {
      navigate(`/kurslar/${slug}`)
    }
  }

  const renderPlaylist = () => {
    if (!course) return null
    let counter = 0
    return (
      <div className="space-y-4">
        {course.modules.map((mod, modIdx) => {
          const modDone = mod.lessons.filter((l) => Boolean(progressMap.get(l.id)?.completedAt)).length
          return (
            <div key={mod.id} className="cs-surface overflow-hidden">
              <div
                className="flex items-center justify-between gap-2 px-4 py-3"
                style={{ borderBottom: '1px solid var(--cs-hairline)' }}
              >
                <div className="min-w-0">
                  <p className="cs-eyebrow" style={{ fontSize: '10px' }}>
                    {ru ? `Модуль ${modIdx + 1}` : `${modIdx + 1}-bo‘lim`}
                  </p>
                  <p className="truncate text-[13.5px] font-bold" style={{ color: 'var(--cs-fg)' }}>
                    {ru ? mod.titleRu : mod.titleUz}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[11px] font-bold" style={{ color: 'var(--cs-muted)' }}>
                  {modDone}/{mod.lessons.length}
                </span>
              </div>

              <div>
                {mod.lessons.map((item) => {
                  counter += 1
                  const num = counter
                  const entry = orderedEntries.find((e) => e.lesson.id === item.id)
                  const isCurrent = item.id === activeLesson?.id
                  const done = Boolean(progressMap.get(item.id)?.completedAt)
                  const unlocked = item.isFreePreview || isCourseUnlocked
                  const Icon =
                    item.lessonType === 'interactive'
                      ? Sparkles
                      : item.lessonType === 'quiz'
                        ? FileQuestion
                        : item.lessonType === 'live_replay'
                          ? Radio
                          : Play

                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-active={isCurrent ? 'true' : 'false'}
                      onClick={() => entry && handleJumpToEntry(entry)}
                      className="cs-lesson-row"
                    >
                      <span
                        className="grid size-7 shrink-0 place-items-center rounded-full font-mono text-[10.5px] font-extrabold"
                        style={{
                          background: isCurrent
                            ? 'var(--cs-accent)'
                            : done
                              ? 'var(--cs-success-soft)'
                              : 'var(--cs-surface-2)',
                          color: isCurrent
                            ? '#ffffff'
                            : done
                              ? 'var(--cs-success)'
                              : unlocked
                                ? 'var(--cs-muted)'
                                : 'var(--cs-subtle)',
                        }}
                      >
                        {isCurrent ? (
                          <Play size={11} className="translate-x-px fill-current" />
                        ) : done ? (
                          <Check size={13} strokeWidth={2.8} />
                        ) : !unlocked ? (
                          <Lock size={11} />
                        ) : (
                          String(num).padStart(2, '0')
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p
                          className="text-[13.5px] font-semibold leading-snug"
                          style={{ color: isCurrent ? 'var(--cs-fg)' : unlocked ? 'var(--cs-fg)' : 'var(--cs-muted)' }}
                        >
                          {ru ? item.titleRu : item.titleUz}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--cs-subtle)' }}>
                          <Icon size={11} />
                          <span>{lessonTypeLabel(item.lessonType, ru)}</span>
                          {item.durationSec > 0 && <span>· {formatDuration(item.durationSec, ru)}</span>}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="cs-root pb-24 lg:pb-12">
      {/* Minimal Studio Topbar */}
      <header className="cs-topbar">
        <div className="cs-topbar-inner mx-auto max-w-[1280px]">
          <button
            type="button"
            onClick={() => navigate(`/kurslar/${slug}`)}
            aria-label={ru ? 'К программе курса' : 'Kurs dasturiga qaytish'}
            className="cs-icon-btn -ml-1.5"
          >
            <ChevronLeft size={22} strokeWidth={2.2} />
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-bold leading-tight" style={{ color: 'var(--cs-fg)' }}>
              {course ? (ru ? course.titleRu : course.titleUz) : (ru ? 'Урок' : 'Dars')}
            </p>
            {currentEntry && (
              <p className="truncate text-[11.5px] font-medium" style={{ color: 'var(--cs-muted)' }}>
                {ru
                  ? `Урок ${currentEntry.orderIndex + 1} из ${orderedEntries.length}`
                  : `${currentEntry.orderIndex + 1} / ${orderedEntries.length}-dars`}
                {currentModule ? ` · ${ru ? currentModule.titleRu : currentModule.titleUz}` : ''}
              </p>
            )}
          </div>

          {orderedEntries.length > 0 && (
            <span
              className="cs-pill"
              style={{
                background: allDone ? 'var(--cs-success-soft)' : 'var(--cs-surface-2)',
                color: allDone ? 'var(--cs-success)' : 'var(--cs-fg)',
              }}
            >
              {coursePct}%
            </span>
          )}
        </div>

        {/* Ultra-clean hairline overall course progress strip */}
        {orderedEntries.length > 0 && (
          <div className="h-[2.5px] w-full" style={{ background: 'var(--cs-hairline)' }}>
            <div
              className="h-full transition-[width] duration-300"
              style={{
                width: `${coursePct}%`,
                background: allDone ? 'var(--cs-success)' : 'var(--cs-accent)',
              }}
            />
          </div>
        )}
      </header>

      {loading && (
        <div className="mx-auto max-w-[1280px] lg:grid lg:grid-cols-[1fr_360px] lg:gap-6 lg:px-6 lg:pt-6">
          <div className="aspect-video w-full animate-pulse lg:rounded-2xl" style={{ background: 'var(--cs-surface)' }} />
          <div className="hidden h-96 animate-pulse rounded-2xl lg:block" style={{ background: 'var(--cs-surface)' }} />
        </div>
      )}

      {!loading && (error || !course || !activeLesson || !currentEntry) && (
        <div className="mx-auto max-w-md px-4 pt-12 text-center">
          <p className="text-base font-bold" style={{ color: 'var(--cs-danger)' }}>
            {error ?? (ru ? 'Урок не найден' : 'Dars topilmadi')}
          </p>
          <button type="button" onClick={() => navigate(`/kurslar/${slug}`)} className="cs-btn cs-btn-secondary cs-btn-sm mt-4">
            {ru ? 'Вернуться к курсу' : 'Kurs dasturiga qaytish'}
          </button>
        </div>
      )}

      {!loading && course && activeLesson && currentEntry && (
        <div className="mx-auto max-w-[1280px] lg:grid lg:grid-cols-[1fr_360px] lg:items-start lg:gap-7 lg:px-6 lg:pt-6">
          {/* MAIN THEATRE COLUMN */}
          <div className="min-w-0">
            {/* Stage Area */}
            {lockedPrompt ? (
              <div className="cs-surface m-4 p-8 text-center lg:m-0">
                <div
                  className="mx-auto mb-3 grid size-14 place-items-center rounded-2xl"
                  style={{ background: 'var(--cs-surface-2)', color: 'var(--cs-muted)' }}
                >
                  <Lock size={26} />
                </div>
                <h1 className="cs-display text-[20px]">
                  {ru ? activeLesson.titleRu : activeLesson.titleUz}
                </h1>
                <p className="mx-auto mt-1.5 max-w-sm text-[13.5px]" style={{ color: 'var(--cs-muted)' }}>
                  {ru
                    ? 'Этот урок доступен после открытия полного курса.'
                    : 'Bu dars to‘liq kurs ochilgandan so‘ng mavjud bo‘ladi.'}
                </p>
                <div className="mt-5 flex justify-center">
                  {(course.accessMode === 'paid' || course.accessMode === 'pro_or_paid') && course.priceUzs > 0 ? (
                    <button type="button" onClick={() => setCheckoutOpen(true)} className="cs-btn cs-btn-primary">
                      {ru
                        ? `Открыть курс · ${course.priceUzs.toLocaleString('uz-UZ')} сум`
                        : `Kursni ochish · ${course.priceUzs.toLocaleString('uz-UZ')} so‘m`}
                    </button>
                  ) : (
                    <button type="button" onClick={() => navigate('/premium')} className="cs-btn cs-btn-primary">
                      {ru ? 'Оформить Pro' : 'Pro obuna olish'}
                    </button>
                  )}
                </div>
              </div>
            ) : accessLoading ? (
              <div className="aspect-video w-full animate-pulse lg:rounded-2xl" style={{ background: 'var(--cs-surface)' }} />
            ) : (
              <>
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
                      edgeToEdge
                      onProgress={handleVideoProgress}
                    />
                  ) : (
                    <div
                      className="flex aspect-video w-full flex-col items-center justify-center p-6 text-center lg:rounded-2xl"
                      style={{ background: '#0b0d12' }}
                    >
                      <Play size={36} style={{ color: 'var(--cs-subtle)' }} />
                      <p className="mt-2 text-sm font-semibold" style={{ color: 'var(--cs-muted)' }}>
                        {ru ? 'Видео скоро будет загружено' : 'Video dars tez orada yuklanadi'}
                      </p>
                    </div>
                  )
                )}

                {activeLesson.lessonType === 'interactive' && (
                  <CourseInteractiveRunner
                    key={activeLesson.id}
                    title={ru ? activeLesson.titleRu : activeLesson.titleUz}
                    subjectId={course.subjectId}
                    interactiveRef={lessonAccess?.interactiveRef ?? null}
                    lang={lang}
                    isCompleted={isCurrentDone}
                    onComplete={() =>
                      persistProgress(activeLesson, Math.max(60, activeLesson.durationSec || 60), true)
                    }
                    onNextLesson={followingEntry ? handleNextStep : undefined}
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
                    onNextLesson={followingEntry ? handleNextStep : undefined}
                  />
                )}
              </>
            )}

            {/* Calm Lesson Title & Status Block */}
            <div className="px-4 pt-4 pb-3 lg:px-0 lg:pt-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="cs-pill cs-pill-neutral">
                  {lessonTypeLabel(activeLesson.lessonType, ru)}
                </span>
                {activeLesson.durationSec > 0 && (
                  <span className="inline-flex items-center gap-1 text-[12px] font-medium" style={{ color: 'var(--cs-muted)' }}>
                    <Clock size={12} />
                    {formatDuration(activeLesson.durationSec, ru)}
                  </span>
                )}
                {isCurrentDone ? (
                  <span className="cs-pill cs-pill-success ml-auto">
                    <CheckCircle2 size={12} />
                    {ru ? 'Пройдено' : 'Tugallandi'}
                  </span>
                ) : !lockedPrompt && (
                  <button
                    type="button"
                    onClick={() =>
                      persistProgress(
                        activeLesson,
                        Math.max(progressMap.get(activeLesson.id)?.watchedSec ?? 0, activeLesson.durationSec || 60),
                        true,
                      )
                    }
                    className="cs-pill cs-pill-accent ml-auto cursor-pointer border-0"
                  >
                    <Check size={12} strokeWidth={2.5} />
                    {ru ? 'Отметить' : 'Belgilash'}
                  </button>
                )}
              </div>

              <h1 className="cs-display mt-2.5 text-[19px] sm:text-[22px]">
                {ru ? activeLesson.titleRu : activeLesson.titleUz}
              </h1>

              {/* Desktop inline Prev / Next controls */}
              <div className="mt-5 hidden items-center justify-between gap-3 pt-4 lg:flex" style={{ borderTop: '1px solid var(--cs-hairline)' }}>
                <button
                  type="button"
                  disabled={!previousEntry}
                  onClick={() => previousEntry && handleJumpToEntry(previousEntry)}
                  className="cs-btn cs-btn-secondary cs-btn-sm"
                >
                  <ChevronLeft size={16} />
                  {ru ? 'Предыдущий урок' : 'Oldingi dars'}
                </button>

                {followingEntry ? (
                  followingEntry.lesson.isFreePreview || isCourseUnlocked ? (
                    <button type="button" onClick={handleNextStep} className="cs-btn cs-btn-primary cs-btn-sm">
                      {ru ? 'Следующий урок' : 'Keyingi dars'}
                      <ArrowRight size={15} />
                    </button>
                  ) : (
                    <button type="button" onClick={() => setCheckoutOpen(true)} className="cs-btn cs-btn-primary cs-btn-sm">
                      <Lock size={14} />
                      {ru ? 'Открыть продолжение' : 'Davomini ochish'}
                    </button>
                  )
                ) : allDone ? (
                  <button type="button" onClick={() => setCertOpen(true)} className="cs-btn cs-btn-primary cs-btn-sm">
                    <Award size={15} />
                    {ru ? 'Получить сертификат' : 'Sertifikat olish'}
                  </button>
                ) : (
                  <button type="button" onClick={() => navigate(`/kurslar/${slug}`)} className="cs-btn cs-btn-secondary cs-btn-sm">
                    {ru ? 'К программе курса' : 'Kurs dasturi'}
                  </button>
                )}
              </div>
            </div>

            {/* Mobile Segmented Tabs (Darslar / Haqida) */}
            <div className="lg:hidden">
              <div className="cs-tabs">
                <button
                  type="button"
                  data-active={mobileTab === 'playlist' ? 'true' : 'false'}
                  onClick={() => setMobileTab('playlist')}
                  className="cs-tab"
                >
                  {ru ? 'Программа' : 'Darslar'} ({orderedEntries.length})
                </button>
                <button
                  type="button"
                  data-active={mobileTab === 'overview' ? 'true' : 'false'}
                  onClick={() => setMobileTab('overview')}
                  className="cs-tab"
                >
                  {ru ? 'О уроке' : 'Haqida'}
                </button>
              </div>

              <div className="p-4">
                {mobileTab === 'playlist' ? (
                  renderPlaylist()
                ) : (
                  <div className="cs-surface space-y-4 p-4">
                    <div>
                      <p className="cs-eyebrow mb-1">{ru ? 'Курс' : 'Kurs'}</p>
                      <p className="text-[14.5px] font-bold" style={{ color: 'var(--cs-fg)' }}>
                        {ru ? course.titleRu : course.titleUz}
                      </p>
                      {course.instructorName && (
                        <p className="mt-1 text-[12.5px]" style={{ color: 'var(--cs-muted)' }}>
                          {ru ? 'Преподаватель: ' : 'Ustoz: '}
                          {course.instructorName}
                        </p>
                      )}
                    </div>

                    <div className="pt-3" style={{ borderTop: '1px solid var(--cs-hairline)' }}>
                      <div className="mb-1.5 flex justify-between text-[12px] font-bold">
                        <span style={{ color: 'var(--cs-muted)' }}>
                          {ru ? `${completedCount} из ${orderedEntries.length} пройдено` : `${completedCount} / ${orderedEntries.length} dars tugallandi`}
                        </span>
                        <span>{coursePct}%</span>
                      </div>
                      <div className="cs-progress-track">
                        <div className="cs-progress-fill" data-complete={allDone ? 'true' : 'false'} style={{ width: `${coursePct}%` }} />
                      </div>
                    </div>

                    {lessonAccess?.interactiveRef && lessonAccess.interactiveRef.startsWith('/') && (
                      <button
                        type="button"
                        onClick={() => navigate(lessonAccess.interactiveRef!)}
                        className="cs-btn cs-btn-secondary cs-btn-block cs-btn-sm"
                      >
                        {ru ? 'Открыть расширенный тренажёр' : 'Kengaytirilgan simulyatorni ochish'}
                        <ArrowUpRight size={14} />
                      </button>
                    )}

                    {allDone && (
                      <button
                        type="button"
                        onClick={() => setCertOpen(true)}
                        className="cs-btn cs-btn-primary cs-btn-block cs-btn-sm"
                      >
                        <Award size={15} />
                        {ru ? 'Получить сертификат' : 'Sertifikatni olish'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* DESKTOP STICKY PLAYLIST RAIL */}
          <aside className="hidden lg:sticky lg:top-[4.75rem] lg:block lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:pb-6">
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 className="cs-section-title">{ru ? 'Содержание курса' : 'Kurs tarkibi'}</h2>
              <span className="text-[12px] font-semibold" style={{ color: 'var(--cs-muted)' }}>
                {completedCount}/{orderedEntries.length}
              </span>
            </div>
            {renderPlaylist()}
          </aside>
        </div>
      )}

      {/* Mobile Calm Sticky Bottom Stepper (never clips text!) */}
      {!loading && course && activeLesson && currentEntry && (
        <div className="cs-bottom-bar lg:hidden">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={!previousEntry}
              onClick={() => previousEntry && handleJumpToEntry(previousEntry)}
              className="cs-btn cs-btn-secondary cs-btn-sm"
              style={{ padding: '0 0.875rem' }}
            >
              <ChevronLeft size={16} />
              {ru ? 'Назад' : 'Oldingi'}
            </button>

            <span className="font-mono text-[12px] font-bold" style={{ color: 'var(--cs-muted)' }}>
              {currentEntry.orderIndex + 1} / {orderedEntries.length}
            </span>

            {followingEntry ? (
              followingEntry.lesson.isFreePreview || isCourseUnlocked ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="cs-btn cs-btn-primary cs-btn-sm"
                  style={{ padding: '0 1rem' }}
                >
                  {ru ? 'Далее' : 'Keyingi'}
                  <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className="cs-btn cs-btn-primary cs-btn-sm"
                  style={{ padding: '0 1rem' }}
                >
                  <Lock size={13} />
                  {ru ? 'Открыть' : 'Ochish'}
                </button>
              )
            ) : allDone ? (
              <button
                type="button"
                onClick={() => setCertOpen(true)}
                className="cs-btn cs-btn-primary cs-btn-sm"
                style={{ padding: '0 1rem' }}
              >
                <Award size={14} />
                {ru ? 'Диплом' : 'Sertifikat'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextStep}
                className="cs-btn cs-btn-primary cs-btn-sm"
                style={{ padding: '0 1rem' }}
              >
                {ru ? 'Готово' : 'Tugatish'}
                <Check size={15} />
              </button>
            )}
          </div>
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
