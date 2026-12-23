import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Crown,
  Lock,
  Play,
  PlayCircle,
  Search,
  X,
} from 'lucide-react'
import { useAppStore } from '../../shared/store/useAppStore'
import { api, type CourseSummaryItem, type MyCoursesResponse } from '../../shared/api'
import { track } from '../../shared/lib/analytics'
import { SUBJECT_BASES } from '../../../shared/subjects'
import { goBack } from '../../shared/lib/navigation'
import './courses.css'

function formatUzs(amount: number, lang: 'uz' | 'ru'): string {
  return `${amount.toLocaleString('uz-UZ')} ${lang === 'ru' ? 'сум' : 'so‘m'}`
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'K'
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase()
}

export default function CoursesCatalogPage() {
  const navigate = useNavigate()
  const lang = useAppStore((s) => s.settings.language)
  const ru = lang === 'ru'
  const reqIdRef = useRef(0)

  const [subject, setSubject] = useState<string>('')
  const [onlyMine, setOnlyMine] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [courses, setCourses] = useState<CourseSummaryItem[]>([])
  const [myData, setMyData] = useState<MyCoursesResponse | null>(null)
  const [brokenCovers, setBrokenCovers] = useState<Record<number, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    const reqId = ++reqIdRef.current
    setLoading(true)
    setError(null)
    try {
      const [list, mine] = await Promise.all([
        api.getCourses(subject || undefined),
        api.getMyCourses().catch(() => null),
      ])
      if (reqId !== reqIdRef.current) return
      setCourses(list)
      setMyData(mine)
    } catch {
      if (reqId !== reqIdRef.current) return
      setError(ru ? 'Не удалось загрузить курсы' : 'Kurslarni yuklashda xatolik yuz berdi')
    } finally {
      if (reqId === reqIdRef.current) setLoading(false)
    }
  }, [subject, ru])

  useEffect(() => {
    track('course_catalog_view', { subject: subject || 'all' })
    void load()
  }, [load, subject])

  const ownedIds = useMemo(
    () => new Set((myData?.entitlements ?? []).map((e) => e.courseId)),
    [myData],
  )
  const hasPro = Boolean(myData?.hasPro)

  const isUnlocked = useCallback(
    (course: CourseSummaryItem) =>
      course.accessMode === 'free' ||
      ownedIds.has(course.id) ||
      ((course.accessMode === 'pro' || course.accessMode === 'pro_or_paid') && hasPro),
    [ownedIds, hasPro],
  )

  const subjectLabel = useCallback(
    (id: string | null) => {
      if (!id) return null
      const match = SUBJECT_BASES.find((s) => s.id === id)
      return match ? (ru ? match.nameRu : match.name) : null
    },
    [ru],
  )

  const visibleCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return courses.filter((c) => {
      if (onlyMine && !isUnlocked(c)) return false
      if (!q) return true
      return (
        c.titleUz.toLowerCase().includes(q) ||
        c.titleRu.toLowerCase().includes(q) ||
        c.subtitleUz.toLowerCase().includes(q) ||
        c.subtitleRu.toLowerCase().includes(q) ||
        c.instructorName.toLowerCase().includes(q)
      )
    })
  }, [courses, onlyMine, isUnlocked, searchQuery])

  const showFeatured = !loading && !error && !searchQuery.trim() && !onlyMine && subject === '' && visibleCourses.length > 0
  const featured = showFeatured ? visibleCourses[0]! : null
  const gridCourses = showFeatured ? visibleCourses.slice(1) : visibleCourses

  const markCoverBroken = (id: number) => {
    setBrokenCovers((prev) => ({ ...prev, [id]: true }))
  }

  return (
    <div className="cs-root pb-12">
      {/* Minimal Studio Top Bar */}
      <header className="cs-topbar">
        <div className="cs-topbar-inner mx-auto max-w-5xl">
          <button
            type="button"
            onClick={() => goBack(navigate)}
            aria-label={ru ? 'Назад' : 'Orqaga'}
            className="cs-icon-btn -ml-1.5"
          >
            <ChevronLeft size={22} strokeWidth={2.2} />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[18px] font-extrabold tracking-tight" style={{ color: 'var(--cs-fg)' }}>
              {ru ? 'Курсы' : 'Kurslar'}
            </h1>
          </div>
          {!loading && !error && (
            <span className="cs-pill cs-pill-neutral">
              {visibleCourses.length} {ru ? 'курс' : 'ta'}
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-5 sm:px-6">
        {/* Intro Heading */}
        <div className="mb-5">
          <p className="cs-eyebrow mb-1">{ru ? 'KIVVI STUDIO' : 'KIVVI STUDIO'}</p>
          <h2 className="cs-display text-[24px] sm:text-[28px]">
            {ru ? 'Учитесь в удобном темпе' : 'Tizimli video kurslar va amaliyot'}
          </h2>
          <p className="mt-1.5 max-w-xl text-[13.5px] leading-relaxed" style={{ color: 'var(--cs-muted)' }}>
            {ru
              ? 'Короткие видеоразборы, интерактивная практика и проверка знаний в одном потоке.'
              : 'Qisqa video darslar, interaktiv mashqlar va mavzu testlari bitta qulay oqimda.'}
          </p>
        </div>

        {/* Search Input */}
        <div className="relative mb-3.5 max-w-md">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"
            style={{ color: 'var(--cs-subtle)' }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={ru ? 'Поиск курса или преподавателя...' : 'Kurs yoki ustoz nomi bo‘yicha qidirish...'}
            aria-label={ru ? 'Поиск курсов' : 'Kurslarni qidirish'}
            className="h-11 w-full rounded-xl pl-10 pr-9 text-[13.5px] font-medium outline-none transition-colors"
            style={{
              background: 'var(--cs-surface)',
              color: 'var(--cs-fg)',
              border: '1px solid var(--cs-hairline)',
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={ru ? 'Очистить' : 'Tozalash'}
              className="absolute top-1/2 right-2.5 grid size-6 -translate-y-1/2 place-items-center rounded-full"
              style={{ color: 'var(--cs-muted)' }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            data-active={!onlyMine && subject === ''}
            onClick={() => {
              setOnlyMine(false)
              setSubject('')
            }}
            className="cs-chip"
          >
            {ru ? 'Все курсы' : 'Barchasi'}
          </button>
          <button
            type="button"
            data-active={onlyMine}
            onClick={() => setOnlyMine((v) => !v)}
            className="cs-chip"
          >
            {ru ? 'Мои курсы' : 'Mening kurslarim'}
          </button>
          {SUBJECT_BASES.map((s) => (
            <button
              key={s.id}
              type="button"
              data-active={subject === s.id}
              onClick={() => setSubject(s.id)}
              className="cs-chip"
            >
              {ru ? s.nameRu : s.name}
            </button>
          ))}
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-4">
            <div className="h-64 animate-pulse rounded-2xl" style={{ background: 'var(--cs-surface)' }} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[1, 2].map((i) => (
                <div key={i} className="h-64 animate-pulse rounded-2xl" style={{ background: 'var(--cs-surface)' }} />
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="cs-surface p-8 text-center">
            <p role="alert" className="text-sm font-semibold" style={{ color: 'var(--cs-danger)' }}>
              {error}
            </p>
            <div className="mt-4">
              <button type="button" onClick={() => void load()} className="cs-btn cs-btn-secondary cs-btn-sm">
                {ru ? 'Повторить' : 'Qayta urinish'}
              </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && visibleCourses.length === 0 && (
          <div className="cs-surface p-10 text-center">
            <div
              className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl"
              style={{ background: 'var(--cs-surface-2)', color: 'var(--cs-muted)' }}
            >
              <BookOpen size={22} />
            </div>
            <p className="text-[15px] font-bold" style={{ color: 'var(--cs-fg)' }}>
              {searchQuery.trim()
                ? ru ? 'Ничего не найдено' : 'Hech narsa topilmadi'
                : onlyMine
                  ? ru ? 'У вас пока нет открытых курсов' : 'Sizda hali ochilgan kurslar yo‘q'
                  : ru ? 'Курсы скоро появятся' : 'Kurslar tez orada qo‘shiladi'}
            </p>
            <p className="mx-auto mt-1 max-w-xs text-[13px]" style={{ color: 'var(--cs-muted)' }}>
              {searchQuery.trim()
                ? ru ? 'Попробуйте изменить запрос или сбросить фильтр.' : 'Boshqa so‘z yozib ko‘ring yoki filtrni tozalang.'
                : onlyMine
                  ? ru ? 'Выберите курс из каталога и начните бесплатный урок.' : 'Katalogdan kurs tanlab, bepul darsni boshlang.'
                  : ru ? 'Новые видеокурсы готовятся к публикации.' : 'Yangi video kurslar nashrga tayyorlanmoqda.'}
            </p>
            {(searchQuery.trim() || onlyMine || subject !== '') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setOnlyMine(false)
                  setSubject('')
                }}
                className="cs-btn cs-btn-secondary cs-btn-sm mt-4"
              >
                {ru ? 'Сбросить фильтры' : 'Filtrlarni tozalash'}
              </button>
            )}
          </div>
        )}

        {/* Featured Editorial Hero Card */}
        {featured && (() => {
          const title = ru ? featured.titleRu : featured.titleUz
          const subtitle = ru ? featured.subtitleRu : featured.subtitleUz
          const unlocked = isUnlocked(featured)
          const subLabel = subjectLabel(featured.subjectId)

          return (
            <button
              type="button"
              onClick={() => navigate(`/kurslar/${featured.slug}`)}
              className="cs-course-card cs-enter mb-6 overflow-hidden lg:grid lg:grid-cols-[1.15fr_1fr]"
            >
              <div className="relative aspect-video w-full overflow-hidden lg:aspect-auto lg:min-h-[290px]" style={{ background: '#05060a' }}>
                {featured.coverUrl && !brokenCovers[featured.id] ? (
                  <img
                    src={featured.coverUrl}
                    alt={title}
                    onError={() => markCoverBroken(featured.id)}
                    className="cs-card-media-img"
                  />
                ) : (
                  <div
                    className="flex size-full items-center justify-center"
                    style={{
                      background: 'linear-gradient(135deg, #10172b 0%, #1d2f66 55%, #0e1424 100%)',
                    }}
                  >
                    <PlayCircle size={52} color="rgba(255,255,255,0.75)" strokeWidth={1.5} />
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20"
                />

                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <span className="cs-pill cs-pill-media">
                    {ru ? 'Рекомендуем' : 'Tavsiya etiladi'}
                  </span>
                  {subLabel && <span className="cs-pill cs-pill-media">{subLabel}</span>}
                </div>

                <span
                  aria-hidden="true"
                  className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full border border-white/25 bg-black/55 text-white backdrop-blur-md"
                >
                  <Play size={18} className="translate-x-px fill-white" />
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    {unlocked ? (
                      <span className="cs-pill cs-pill-success">
                        <CheckCircle2 size={12} />
                        {featured.accessMode === 'free'
                          ? ru ? 'Бесплатно' : 'Bepul'
                          : ru ? 'Открыт' : 'Ochilgan'}
                      </span>
                    ) : featured.accessMode === 'pro' ? (
                      <span className="cs-pill cs-pill-accent">
                        <Crown size={12} />
                        Pro
                      </span>
                    ) : (
                      <span className="cs-pill cs-pill-neutral">
                        <Lock size={12} />
                        {formatUzs(featured.priceUzs, lang)}
                      </span>
                    )}
                  </div>

                  <h3 className="cs-display text-[20px] sm:text-[23px]">{title}</h3>
                  {subtitle && (
                    <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed" style={{ color: 'var(--cs-muted)' }}>
                      {subtitle}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 pt-4" style={{ borderTop: '1px solid var(--cs-hairline)' }}>
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-extrabold"
                      style={{ background: 'var(--cs-accent-soft)', color: 'var(--cs-accent)' }}
                    >
                      {initialsOf(featured.instructorName || 'KIVVI')}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-bold" style={{ color: 'var(--cs-fg)' }}>
                        {featured.instructorName || 'KIVVI Studio'}
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--cs-subtle)' }}>
                        {ru ? 'Видео + практика' : 'Video + amaliyot'}
                      </p>
                    </div>
                  </div>

                  <span
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-bold text-white"
                    style={{ background: 'var(--cs-accent)' }}
                  >
                    {unlocked
                      ? ru ? 'Открыть' : 'Kirish'
                      : ru ? 'Смотреть' : 'Ko‘rish'}
                    <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </button>
          )
        })()}

        {/* Course Grid */}
        {!loading && !error && gridCourses.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {gridCourses.map((course) => {
              const title = ru ? course.titleRu : course.titleUz
              const subtitle = ru ? course.subtitleRu : course.subtitleUz
              const unlocked = isUnlocked(course)
              const subLabel = subjectLabel(course.subjectId)

              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => navigate(`/kurslar/${course.slug}`)}
                  className="cs-course-card cs-enter"
                >
                  <div className="relative aspect-video w-full overflow-hidden" style={{ background: '#05060a' }}>
                    {course.coverUrl && !brokenCovers[course.id] ? (
                      <img
                        src={course.coverUrl}
                        alt={title}
                        width={640}
                        height={360}
                        loading="lazy"
                        decoding="async"
                        onError={() => markCoverBroken(course.id)}
                        className="cs-card-media-img"
                      />
                    ) : (
                      <div
                        className="flex size-full items-center justify-center"
                        style={{
                          background: 'linear-gradient(135deg, #10172b 0%, #1d2f66 60%, #0e1424 100%)',
                        }}
                      >
                        <PlayCircle size={40} color="rgba(255,255,255,0.75)" strokeWidth={1.5} />
                      </div>
                    )}

                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      {unlocked ? (
                        <span className="cs-pill cs-pill-media-green">
                          <CheckCircle2 size={11} />
                          {course.accessMode === 'free'
                            ? ru ? 'Бесплатно' : 'Bepul'
                            : ru ? 'Открыт' : 'Ochilgan'}
                        </span>
                      ) : course.accessMode === 'pro' ? (
                        <span className="cs-pill cs-pill-media">
                          <Crown size={11} />
                          Pro
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    {subLabel && (
                      <span className="mb-1.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--cs-accent)' }}>
                        {subLabel}
                      </span>
                    )}
                    <h3 className="line-clamp-2 text-[15.5px] font-bold leading-snug" style={{ color: 'var(--cs-fg)' }}>
                      {title}
                    </h3>
                    {subtitle && (
                      <p className="mt-1.5 mb-4 line-clamp-2 text-[12.5px] leading-relaxed" style={{ color: 'var(--cs-muted)' }}>
                        {subtitle}
                      </p>
                    )}

                    <div
                      className="mt-auto flex items-center justify-between gap-2 pt-4"
                      style={{ borderTop: '1px solid var(--cs-hairline)' }}
                    >
                      <span className="truncate text-[12px] font-medium" style={{ color: 'var(--cs-muted)' }}>
                        {course.instructorName || 'KIVVI Studio'}
                      </span>
                      <span
                        className="shrink-0 text-[13px] font-bold"
                        style={{ color: unlocked ? 'var(--cs-success)' : 'var(--cs-fg)' }}
                      >
                        {unlocked
                          ? ru ? 'Перейти →' : 'Davom etish →'
                          : course.accessMode === 'pro'
                            ? 'Pro'
                            : formatUzs(course.priceUzs, lang)}
                      </span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
