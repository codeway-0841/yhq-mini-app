import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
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
import { SUBJECT_BASES } from '../../../shared/subjects'
import { goBack } from '../../shared/lib/navigation'
import { track } from '../../shared/lib/analytics'
import { CourseCheckoutSheet } from './components/CourseCheckoutSheet'
import './courses.css'

function formatDuration(sec: number, ru: boolean): string {
  if (sec <= 0) return ''
  const totalMins = Math.max(1, Math.round(sec / 60))
  if (totalMins >= 60) {
    const h = Math.floor(totalMins / 60)
    const m = totalMins % 60
    return m > 0 ? `${h}${ru ? 'ч' : 's'} ${m}${ru ? 'м' : 'd'}` : `${h} ${ru ? 'ч' : 'soat'}`
  }
  return `${totalMins} ${ru ? 'мин' : 'daq'}`
}

function formatUzs(amount: number, ru: boolean): string {
  return `${amount.toLocaleString('uz-UZ')} ${ru ? 'сум' : 'so‘m'}`
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'K'
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase()
}

function lessonTypeLabel(type: CourseLessonType, ru: boolean): string {
  if (type === 'interactive') return ru ? 'Интерактив' : 'Interaktiv'
  if (type === 'quiz') return ru ? 'Мини-тест' : 'Test'
  if (type === 'live_replay') return ru ? 'Запись эфира' : 'Jonli yozuv'
  return ru ? 'Видео' : 'Video'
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
  const [openModules, setOpenModules] = useState<Record<number, boolean>>({})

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
      const initialOpen: Record<number, boolean> = {}
      detail.modules.forEach((m, idx) => {
        initialOpen[m.id] = detail.modules.length <= 4 || idx === 0
      })
      setOpenModules(initialOpen)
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

  const toggleModule = (modId: number) => {
    setOpenModules((prev) => ({ ...prev, [modId]: !prev[modId] }))
  }

  const subjectLabel = useMemo(() => {
    if (!course?.subjectId) return null
    const found = SUBJECT_BASES.find((s) => s.id === course.subjectId)
    return found ? (ru ? found.nameRu : found.name) : null
  }, [course?.subjectId, ru])

  const title = course ? (ru ? course.titleRu : course.titleUz) : ''
  const subtitle = course ? (ru ? course.subtitleRu : course.subtitleUz) : ''
  const targetResumeLesson = nextLesson ?? firstLesson
  const allDone = totalLessons > 0 && completedLessons === totalLessons

  const highlights = ru
    ? [
        'Короткие понятные видеоразборы без воды',
        'Интерактивные задания прямо внутри урока',
        'Проверочные тесты с реальными вопросами',
        'Отслеживание прогресса и сертификат по завершении',
      ]
    : [
        'Qisqa, aniq va tushunarli video tahlillar',
        'Kurs ichidan chiqmasdan interaktiv mashqlar',
        'Real savollardan iborat mavzu testlari',
        'Progress nazorati va yakuniy sertifikat',
      ]

  const renderPrimaryCta = (compact = false) => {
    if (!course) return null
    if (isCourseUnlocked) {
      if (allDone) {
        return (
          <button
            type="button"
            onClick={() => setCertOpen(true)}
            className={`cs-btn cs-btn-primary ${compact ? 'cs-btn-sm' : 'cs-btn-block'}`}
          >
            <Award size={16} />
            {ru ? 'Сертификат' : 'Sertifikat olish'}
          </button>
        )
      }
      if (targetResumeLesson) {
        return (
          <button
            type="button"
            onClick={() => handleSelectLesson(targetResumeLesson)}
            className={`cs-btn cs-btn-primary ${compact ? 'cs-btn-sm' : 'cs-btn-block'}`}
          >
            <Play size={15} className="fill-current" />
            {completedLessons > 0
              ? ru ? 'Продолжить' : 'Davom ettirish'
              : ru ? 'Начать курс' : 'Kursni boshlash'}
          </button>
        )
      }
      return null
    }

    if (course.accessMode === 'pro') {
      return (
        <button
          type="button"
          onClick={() => navigate('/premium')}
          className={`cs-btn cs-btn-primary ${compact ? 'cs-btn-sm' : 'cs-btn-block'}`}
        >
          <Crown size={15} />
          {ru ? 'Открыть с Pro' : 'Pro bilan ochish'}
        </button>
      )
    }

    return (
      <button
        type="button"
        onClick={() => {
          track('course_checkout_open', { courseId: course.id, slug: course.slug })
          setCheckoutOpen(true)
        }}
        className={`cs-btn cs-btn-primary ${compact ? 'cs-btn-sm' : 'cs-btn-block'}`}
      >
        {compact
          ? ru ? 'Купить' : 'Sotib olish'
          : ru
            ? `Открыть курс · ${formatUzs(course.priceUzs, ru)}`
            : `Kursni ochish · ${formatUzs(course.priceUzs, ru)}`}
      </button>
    )
  }

  if (loading) {
    return (
      <div className="cs-root">
        <div className="aspect-video max-h-[320px] w-full animate-pulse" style={{ background: 'var(--cs-surface)' }} />
        <div className="mx-auto max-w-5xl space-y-4 px-4 pt-6 sm:px-6">
          <div className="h-7 w-3/4 animate-pulse rounded-lg" style={{ background: 'var(--cs-surface)' }} />
          <div className="h-4 w-full animate-pulse rounded-lg" style={{ background: 'var(--cs-surface)' }} />
          <div className="h-36 w-full animate-pulse rounded-2xl" style={{ background: 'var(--cs-surface)' }} />
        </div>
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="cs-root">
        <header className="cs-topbar">
          <div className="cs-topbar-inner mx-auto max-w-5xl">
            <button type="button" onClick={() => goBack(navigate)} aria-label={ru ? 'Назад' : 'Orqaga'} className="cs-icon-btn">
              <ChevronLeft size={22} />
            </button>
          </div>
        </header>
        <div className="mx-auto max-w-md px-4 pt-12 text-center">
          <p className="text-base font-bold" style={{ color: 'var(--cs-danger)' }}>
            {error ?? (ru ? 'Курс не найден' : 'Kurs topilmadi')}
          </p>
          <button type="button" onClick={() => navigate('/kurslar')} className="cs-btn cs-btn-secondary cs-btn-sm mt-5">
            {ru ? 'Все курсы' : 'Kurslarga qaytish'}
          </button>
        </div>
      </div>
    )
  }

  let globalStep = 0

  return (
    <div className="cs-root pb-28 lg:pb-14">
      {/* Mobile Full-Bleed Editorial Hero Cover */}
      <div className="relative -mt-[var(--safe-top-body,0px)] lg:hidden">
        <div className="relative aspect-[16/10] w-full overflow-hidden" style={{ background: '#05060a' }}>
          {course.coverUrl && !coverBroken ? (
            <img
              src={course.coverUrl}
              alt={title}
              onError={() => setCoverBroken(true)}
              className="size-full object-cover"
            />
          ) : (
            <div
              className="flex size-full items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #10172b 0%, #1d2f66 55%, #0b0c10 100%)',
              }}
            >
              <PlayCircle size={56} color="rgba(255,255,255,0.65)" strokeWidth={1.4} />
            </div>
          )}

          {/* Smooth cinematic fade into canvas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.08) 45%, var(--cs-canvas) 100%)',
            }}
          />

          {/* Floating frosted glass back button */}
          <button
            type="button"
            onClick={() => goBack(navigate)}
            aria-label={ru ? 'Назад' : 'Orqaga'}
            className="cs-glass-back absolute top-[calc(var(--safe-top,0px)+12px)] left-4 z-20"
          >
            <ChevronLeft size={22} strokeWidth={2.2} />
          </button>

          {/* Optional quick preview play button on cover */}
          {firstPreviewLesson && (
            <button
              type="button"
              onClick={() => handleSelectLesson(firstPreviewLesson)}
              aria-label={ru ? 'Смотреть вводный урок' : '1-darsni ko‘rish'}
              className="absolute top-1/2 left-1/2 z-10 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-black/45 text-white backdrop-blur-md transition-transform active:scale-95"
            >
              <Play size={22} className="translate-x-0.5 fill-white" />
            </button>
          )}
        </div>
      </div>

      {/* Desktop Top Navigation Bar */}
      <header className="cs-topbar hidden lg:block">
        <div className="cs-topbar-inner mx-auto max-w-5xl">
          <button
            type="button"
            onClick={() => goBack(navigate)}
            aria-label={ru ? 'Назад' : 'Orqaga'}
            className="cs-icon-btn -ml-1.5"
          >
            <ChevronLeft size={22} />
          </button>
          <span className="truncate text-[14px] font-semibold" style={{ color: 'var(--cs-muted)' }}>
            {ru ? 'Все курсы' : 'Kurslar'} / <span style={{ color: 'var(--cs-fg)' }}>{title}</span>
          </span>
        </div>
      </header>

      {/* Main Responsive Layout: single column mobile, 2-col sticky sidebar desktop */}
      <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_360px] lg:items-start lg:gap-8 lg:pt-8">
        {/* LEFT COLUMN: Title, Stats, Progress, Highlights, Curriculum */}
        <div className="cs-enter space-y-6">
          {/* Course Header Block */}
          <div className="-mt-4 lg:mt-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {subjectLabel && <span className="cs-pill cs-pill-accent">{subjectLabel}</span>}
              {isCourseUnlocked ? (
                <span className="cs-pill cs-pill-success">
                  <CheckCircle2 size={12} />
                  {course.accessMode === 'free'
                    ? ru ? 'Бесплатный курс' : 'Bepul kurs'
                    : ru ? 'Доступ открыт' : 'Ochilgan'}
                </span>
              ) : course.accessMode === 'pro' ? (
                <span className="cs-pill cs-pill-warning">
                  <Crown size={12} />
                  Pro
                </span>
              ) : null}
            </div>

            <h1 className="cs-display text-[25px] sm:text-[30px]">{title}</h1>
            {subtitle && (
              <p className="mt-2.5 text-[14.5px] leading-relaxed" style={{ color: 'var(--cs-muted)' }}>
                {subtitle}
              </p>
            )}

            {/* Instructor Row */}
            <div className="mt-4 flex items-center gap-3">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-full text-[12px] font-extrabold"
                style={{ background: 'var(--cs-accent-soft)', color: 'var(--cs-accent)' }}
              >
                {initialsOf(course.instructorName || 'KIVVI')}
              </span>
              <div>
                <p className="text-[13.5px] font-bold leading-tight" style={{ color: 'var(--cs-fg)' }}>
                  {course.instructorName || 'KIVVI Ekspertlar jamoasi'}
                </p>
                <p className="text-[11.5px]" style={{ color: 'var(--cs-subtle)' }}>
                  {ru ? 'Автор курса · KIVVI Studio' : 'Kurs muallifi · KIVVI Studio'}
                </p>
              </div>
            </div>

            {/* Clean 4-Stat Editorial Strip */}
            <div className="cs-stat-strip mt-5">
              <div className="px-2 text-center">
                <p className="text-[16px] font-extrabold" style={{ color: 'var(--cs-fg)' }}>
                  {totalLessons}
                </p>
                <p className="mt-0.5 text-[11px] font-medium" style={{ color: 'var(--cs-muted)' }}>
                  {ru ? 'уроков' : 'dars'}
                </p>
              </div>
              <div className="px-2 text-center">
                <p className="text-[16px] font-extrabold" style={{ color: 'var(--cs-fg)' }}>
                  {totalDurationSec > 0 ? formatDuration(totalDurationSec, ru) : '—'}
                </p>
                <p className="mt-0.5 text-[11px] font-medium" style={{ color: 'var(--cs-muted)' }}>
                  {ru ? 'всего' : 'jami vaqt'}
                </p>
              </div>
              <div className="px-2 text-center">
                <p className="text-[16px] font-extrabold" style={{ color: 'var(--cs-fg)' }}>
                  {course.modules.length}
                </p>
                <p className="mt-0.5 text-[11px] font-medium" style={{ color: 'var(--cs-muted)' }}>
                  {ru ? 'модуля' : 'bo‘lim'}
                </p>
              </div>
              <div className="px-2 text-center">
                <Award size={18} className="mx-auto mb-0.5" style={{ color: 'var(--cs-accent)' }} />
                <p className="text-[11px] font-medium" style={{ color: 'var(--cs-muted)' }}>
                  {ru ? 'сертиф.' : 'sertifikat'}
                </p>
              </div>
            </div>
          </div>

          {/* Mobile Progress Card (if enrolled/started) */}
          {totalLessons > 0 && (isCourseUnlocked || completedLessons > 0) && (
            <section className="cs-surface p-4 lg:hidden">
              <div className="mb-2 flex items-center justify-between text-[13px] font-bold">
                <span style={{ color: 'var(--cs-muted)' }}>
                  {ru ? `Прогресс курса: ${completedLessons} из ${totalLessons}` : `Kurs jarayoni: ${completedLessons} / ${totalLessons} dars`}
                </span>
                <span style={{ color: allDone ? 'var(--cs-success)' : 'var(--cs-fg)' }}>
                  {progressPct}%
                </span>
              </div>
              <div className="cs-progress-track">
                <div
                  className="cs-progress-fill"
                  data-complete={allDone ? 'true' : 'false'}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </section>
          )}

          {/* Curriculum Section (Clean Collapsible Hairline Accordions) */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="cs-section-title">
                {ru ? 'Программа курса' : 'Kurs dasturi'}
              </h2>
              <span className="text-[12px] font-semibold" style={{ color: 'var(--cs-muted)' }}>
                {course.modules.length} {ru ? 'мод.' : 'bo‘lim'} · {totalLessons} {ru ? 'ур.' : 'dars'}
              </span>
            </div>

            <div className="space-y-3">
              {course.modules.map((mod, modIdx) => {
                const isOpen = Boolean(openModules[mod.id])
                const modDone = mod.lessons.filter((l) => Boolean(progressMap.get(l.id)?.completedAt)).length
                const modDur = mod.lessons.reduce((sum, l) => sum + Math.max(0, l.durationSec), 0)

                return (
                  <div key={mod.id} className="cs-surface overflow-hidden">
                    <button
                      type="button"
                      onClick={() => toggleModule(mod.id)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors"
                      style={{
                        background: isOpen ? 'var(--cs-surface)' : 'transparent',
                        borderBottom: isOpen ? '1px solid var(--cs-hairline)' : 'none',
                      }}
                    >
                      <div className="min-w-0">
                        <p className="cs-eyebrow mb-0.5">
                          {ru ? `Модуль ${modIdx + 1}` : `${modIdx + 1}-bo‘lim`}
                        </p>
                        <h3 className="text-[14.5px] font-bold leading-snug" style={{ color: 'var(--cs-fg)' }}>
                          {ru ? mod.titleRu : mod.titleUz}
                        </h3>
                        <p className="mt-0.5 text-[11.5px] font-medium" style={{ color: 'var(--cs-subtle)' }}>
                          {modDone}/{mod.lessons.length} {ru ? 'пройдено' : 'bajarildi'}
                          {modDur > 0 ? ` · ${formatDuration(modDur, ru)}` : ''}
                        </p>
                      </div>
                      <ChevronDown
                        size={18}
                        className="shrink-0 transition-transform duration-200"
                        style={{
                          color: 'var(--cs-muted)',
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        }}
                      />
                    </button>

                    {isOpen && (
                      <div>
                        {mod.lessons.map((lesson) => {
                          globalStep += 1
                          const stepNum = globalStep
                          const done = Boolean(progressMap.get(lesson.id)?.completedAt)
                          const unlocked = lesson.isFreePreview || isCourseUnlocked
                          const isNextUp = unlocked && !done && nextLesson?.id === lesson.id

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
                              data-active={isNextUp ? 'true' : 'false'}
                              onClick={() => handleSelectLesson(lesson)}
                              className="cs-lesson-row"
                            >
                              {/* Status Circle */}
                              <span
                                className="grid size-8 shrink-0 place-items-center rounded-full font-mono text-[11px] font-extrabold"
                                style={{
                                  background: done
                                    ? 'var(--cs-success-soft)'
                                    : isNextUp
                                      ? 'var(--cs-accent)'
                                      : 'var(--cs-surface-2)',
                                  color: done
                                    ? 'var(--cs-success)'
                                    : isNextUp
                                      ? '#ffffff'
                                      : unlocked
                                        ? 'var(--cs-muted)'
                                        : 'var(--cs-subtle)',
                                }}
                              >
                                {done ? (
                                  <Check size={15} strokeWidth={2.8} />
                                ) : !unlocked ? (
                                  <Lock size={13} />
                                ) : (
                                  String(stepNum).padStart(2, '0')
                                )}
                              </span>

                              {/* Full readable title + crisp metadata */}
                              <div className="min-w-0 flex-1">
                                <p
                                  className="text-[14px] font-semibold leading-snug"
                                  style={{ color: unlocked ? 'var(--cs-fg)' : 'var(--cs-muted)' }}
                                >
                                  {ru ? lesson.titleRu : lesson.titleUz}
                                </p>
                                <div
                                  className="mt-1 flex flex-wrap items-center gap-2 text-[11.5px] font-medium"
                                  style={{ color: 'var(--cs-subtle)' }}
                                >
                                  <span className="inline-flex items-center gap-1">
                                    <Icon size={11} />
                                    {lessonTypeLabel(lesson.lessonType, ru)}
                                  </span>
                                  {lesson.durationSec > 0 && (
                                    <span>· {formatDuration(lesson.durationSec, ru)}</span>
                                  )}
                                  {lesson.isFreePreview && !isCourseUnlocked && (
                                    <span className="cs-pill cs-pill-success" style={{ padding: '0.125rem 0.5rem', fontSize: '10px' }}>
                                      {ru ? 'Бесплатно' : 'Bepul'}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <ChevronRight
                                size={16}
                                className="shrink-0"
                                style={{ color: isNextUp ? 'var(--cs-accent)' : 'var(--cs-subtle)' }}
                              />
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>

          {/* What You'll Learn (clean 2-col checklist, zero clutter) */}
          <section className="cs-surface p-5">
            <h2 className="cs-section-title mb-3.5">
              {ru ? 'Что входит в курс' : 'Kurs ichida nimalar bor'}
            </h2>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[13.5px] leading-snug" style={{ color: 'var(--cs-muted)' }}>
                  <span
                    className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full"
                    style={{ background: 'var(--cs-success-soft)', color: 'var(--cs-success)' }}
                  >
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* RIGHT COLUMN (Desktop sticky card): Cover + Progress/Price + Actions */}
        <aside className="hidden lg:sticky lg:top-[4.75rem] lg:block">
          <div className="cs-surface overflow-hidden">
            <div className="relative aspect-video w-full" style={{ background: '#05060a' }}>
              {course.coverUrl && !coverBroken ? (
                <img
                  src={course.coverUrl}
                  alt={title}
                  onError={() => setCoverBroken(true)}
                  className="size-full object-cover"
                />
              ) : (
                <div
                  className="flex size-full items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, #10172b 0%, #1d2f66 60%, #0b0c10 100%)',
                  }}
                >
                  <PlayCircle size={44} color="rgba(255,255,255,0.75)" strokeWidth={1.5} />
                </div>
              )}
              {firstPreviewLesson && (
                <button
                  type="button"
                  onClick={() => handleSelectLesson(firstPreviewLesson)}
                  className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/25 transition-colors hover:bg-black/40"
                >
                  <span className="grid size-14 place-items-center rounded-full border border-white/30 bg-black/55 text-white backdrop-blur-md">
                    <Play size={22} className="translate-x-0.5 fill-white" />
                  </span>
                </button>
              )}
            </div>

            <div className="space-y-4 p-5">
              {isCourseUnlocked ? (
                <div>
                  <div className="mb-2 flex items-center justify-between text-[13px] font-bold">
                    <span style={{ color: 'var(--cs-muted)' }}>
                      {ru ? `${completedLessons} из ${totalLessons} уроков` : `${completedLessons} / ${totalLessons} dars tugallandi`}
                    </span>
                    <span style={{ color: allDone ? 'var(--cs-success)' : 'var(--cs-fg)' }}>
                      {progressPct}%
                    </span>
                  </div>
                  <div className="cs-progress-track">
                    <div
                      className="cs-progress-fill"
                      data-complete={allDone ? 'true' : 'false'}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--cs-subtle)' }}>
                    {course.accessMode === 'pro'
                      ? ru ? 'Доступно по подписке' : 'Obuna orqali kirish'
                      : ru ? 'Разовая покупка' : 'Bir martalik to‘lov'}
                  </p>
                  <p className="mt-0.5 text-[24px] font-extrabold" style={{ color: 'var(--cs-fg)' }}>
                    {course.accessMode === 'pro' ? 'KIVVI Pro' : formatUzs(course.priceUzs, ru)}
                  </p>
                </div>
              )}

              <div className="space-y-2.5">
                {renderPrimaryCta(false)}
                {!isCourseUnlocked && firstPreviewLesson && (
                  <button
                    type="button"
                    onClick={() => handleSelectLesson(firstPreviewLesson)}
                    className="cs-btn cs-btn-secondary cs-btn-block cs-btn-sm"
                  >
                    <Play size={14} />
                    {ru ? 'Смотреть 1-й урок бесплатно' : '1-darsni bepul ko‘rish'}
                  </button>
                )}
                {!isCourseUnlocked && course.accessMode === 'pro_or_paid' && (
                  <button
                    type="button"
                    onClick={() => navigate('/premium')}
                    className="cs-btn cs-btn-ghost cs-btn-block cs-btn-sm"
                  >
                    <Crown size={14} />
                    {ru ? 'Или открыть с Pro подпиской' : 'Yoki Pro obuna bilan ochish'}
                  </button>
                )}
              </div>

              <div className="space-y-2 pt-3 text-[12.5px]" style={{ borderTop: '1px solid var(--cs-hairline)', color: 'var(--cs-muted)' }}>
                <div className="flex items-center gap-2">
                  <Layers size={14} style={{ color: 'var(--cs-subtle)' }} />
                  <span>{totalLessons} {ru ? 'уроков' : 'ta dars'} ({course.modules.length} {ru ? 'мод.' : 'bo‘lim'})</span>
                </div>
                {totalDurationSec > 0 && (
                  <div className="flex items-center gap-2">
                    <Clock size={14} style={{ color: 'var(--cs-subtle)' }} />
                    <span>{formatDuration(totalDurationSec, ru)} {ru ? 'контента' : 'o‘quv vaqti'}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Award size={14} style={{ color: 'var(--cs-subtle)' }} />
                  <span>{ru ? 'Именной сертификат' : 'Kurs yakunida sertifikat'}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="cs-bottom-bar lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="min-w-0">
            {isCourseUnlocked ? (
              <>
                <p className="text-[11px] font-semibold" style={{ color: 'var(--cs-muted)' }}>
                  {ru ? `${completedLessons} из ${totalLessons} пройдено` : `${completedLessons} / ${totalLessons} bajarildi`}
                </p>
                <p className="text-[15px] font-extrabold" style={{ color: allDone ? 'var(--cs-success)' : 'var(--cs-fg)' }}>
                  {allDone ? (ru ? 'Курс завершён!' : 'Kurs yakunlandi!') : `${progressPct}%`}
                </p>
              </>
            ) : (
              <>
                <p className="text-[11px] font-semibold" style={{ color: 'var(--cs-muted)' }}>
                  {course.accessMode === 'pro' ? (ru ? 'Подписка' : 'Obuna') : (ru ? 'Полный доступ' : 'To‘liq kurs')}
                </p>
                <p className="truncate text-[16px] font-extrabold" style={{ color: 'var(--cs-fg)' }}>
                  {course.accessMode === 'pro' ? 'KIVVI Pro' : formatUzs(course.priceUzs, ru)}
                </p>
              </>
            )}
          </div>

          <div className="shrink-0">
            {renderPrimaryCta(true)}
          </div>
        </div>
      </div>

      {/* Checkout Sheet */}
      {checkoutOpen && (
        <CourseCheckoutSheet
          course={course}
          lang={lang}
          onClose={() => setCheckoutOpen(false)}
          onOrderCreated={(orderId) => setPendingOrderId(orderId)}
          onPurchased={() => void loadCourse()}
          onStarsStarted={() => setAwaitingStarsReturn(true)}
        />
      )}

      {/* Certificate Modal */}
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
