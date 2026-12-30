import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, BookOpen, Crown, Lock, PlayCircle } from 'lucide-react'
import { PageHeader } from '../../shared/components/ui/page-header'
import { Button } from '../../shared/components/ui/button'
import { useAppStore } from '../../shared/store/useAppStore'
import { type CourseSummaryItem, type MyCoursesResponse } from '../../shared/api'
import { fetchCoursesCatalog, peekCoursesCatalog } from '../../shared/lib/dashboard-cache'
import { track } from '../../shared/lib/analytics'
import { SUBJECT_BASES } from '../../../shared/subjects'
import { goBack } from '../../shared/lib/navigation'

function formatUzs(amount: number, lang: 'uz' | 'ru'): string {
  return `${amount.toLocaleString('uz-UZ')} ${lang === 'ru' ? 'сум' : 'so‘m'}`
}

export default function CoursesCatalogPage() {
  const navigate = useNavigate()
  const lang = useAppStore((s) => s.settings.language)
  const ru = lang === 'ru'
  const reqIdRef = useRef(0)

  const [searchParams, setSearchParams] = useSearchParams()
  const subject = searchParams.get('subject') ?? ''
  const onlyMine = searchParams.get('mine') === '1'
  const initialSnap = peekCoursesCatalog(subject)
  const [courses, setCourses] = useState<CourseSummaryItem[]>(() => initialSnap?.courses ?? [])
  const [myData, setMyData] = useState<MyCoursesResponse | null>(() => initialSnap?.myData ?? null)
  const [loading, setLoading] = useState(() => initialSnap === null)
  const [error, setError] = useState<string | null>(null)

  const setFilters = useCallback(
    (next: { subject?: string; mine?: boolean }) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev)
          if (next.subject !== undefined) {
            if (next.subject) params.set('subject', next.subject)
            else params.delete('subject')
          }
          if (next.mine !== undefined) {
            if (next.mine) params.set('mine', '1')
            else params.delete('mine')
          }
          return params
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const load = useCallback(async () => {
    const reqId = ++reqIdRef.current
    const cached = peekCoursesCatalog(subject)
    if (cached) {
      setCourses(cached.courses)
      setMyData(cached.myData)
      setLoading(false)
    } else {
      setLoading(true)
    }
    setError(null)
    try {
      const snap = await fetchCoursesCatalog(subject)
      if (reqId !== reqIdRef.current) return
      setCourses(snap.courses)
      setMyData(snap.myData)
    } catch {
      if (reqId !== reqIdRef.current) return
      if (!cached) {
        setError(ru ? 'Не удалось загрузить курсы' : 'Kurslarni yuklashda xatolik yuz berdi')
      }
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

  const resumeCourse = useMemo(() => {
    if (onlyMine || subject !== '' || courses.length === 0) return null
    const owned = courses.find((c) => ownedIds.has(c.id))
    if (owned) return owned
    if ((myData?.progress?.length ?? 0) > 0) {
      return courses.find((c) => c.accessMode === 'free' || ((c.accessMode === 'pro' || c.accessMode === 'pro_or_paid') && hasPro)) ?? null
    }
    return null
  }, [courses, hasPro, myData?.progress?.length, onlyMine, ownedIds, subject])

  const visibleCourses = useMemo(() => {
    if (!onlyMine) return courses
    return courses.filter(
      (c) =>
        c.accessMode === 'free' ||
        ownedIds.has(c.id) ||
        ((c.accessMode === 'pro' || c.accessMode === 'pro_or_paid') && hasPro),
    )
  }, [courses, onlyMine, ownedIds, hasPro])

  return (
    <div className="min-h-dvh bg-pcanvas text-pfg">
      <PageHeader
        title={ru ? 'Курсы' : 'Kurslar'}
        subtitle={ru ? 'Видеоуроки, практика и тесты' : 'Video darsliklar, amaliyot va testlar'}
        size="lg"
        onBack={() => goBack(navigate)}
      />

      <div className="mx-auto max-w-3xl px-4 pb-10">
        {/* Subject + "My Courses" filter chips */}
        <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setFilters({ mine: false, subject: '' })}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
              !onlyMine && subject === '' ? 'bg-pprimary text-ponprimary' : 'bg-psurface text-pmuted hover:text-pfg'
            }`}
          >
            {ru ? 'Все' : 'Barchasi'}
          </button>
          <button
            type="button"
            onClick={() => setFilters({ mine: !onlyMine })}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
              onlyMine ? 'bg-pprimary text-ponprimary' : 'bg-psurface text-pmuted hover:text-pfg'
            }`}
          >
            {ru ? 'Мои курсы' : 'Mening kurslarim'}
          </button>
          {SUBJECT_BASES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setFilters({ subject: s.id })}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                subject === s.id ? 'bg-pprimary text-ponprimary' : 'bg-psurface text-pmuted hover:text-pfg'
              }`}
            >
              {ru ? s.nameRu : s.name}
            </button>
          ))}
        </div>

        {/* Continue Learning quick card */}
        {!loading && !error && resumeCourse && (
          <button
            type="button"
            onClick={() => navigate(`/kurslar/${resumeCourse.slug}`)}
            className="mb-4 flex w-full items-center gap-3.5 rounded-2xl bg-pcard p-3 text-left transition-transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary"
          >
            {resumeCourse.coverUrl ? (
              <img
                src={resumeCourse.coverUrl}
                alt={ru ? resumeCourse.titleRu : resumeCourse.titleUz}
                width={160}
                height={90}
                className="aspect-video w-24 shrink-0 rounded-xl object-cover sm:w-28"
              />
            ) : (
              <div className="flex aspect-video w-24 shrink-0 items-center justify-center rounded-xl bg-psurface sm:w-28">
                <PlayCircle size={26} className="text-pprimary" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-bold text-pprimary">
                {ru ? 'Продолжить обучение' : 'O‘qishni davom ettirish'}
              </span>
              <p className="mt-0.5 line-clamp-1 text-sm font-bold text-pfg">
                {ru ? resumeCourse.titleRu : resumeCourse.titleUz}
              </p>
              {resumeCourse.instructorName && (
                <p className="mt-0.5 truncate text-xs text-pmuted">{resumeCourse.instructorName}</p>
              )}
            </div>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-pprimary text-ponprimary">
              <ArrowRight size={16} />
            </span>
          </button>
        )}

        {loading && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="overflow-hidden rounded-2xl bg-pcard animate-pulse">
                <div className="aspect-video w-full bg-psurface" />
                <div className="space-y-2 p-4">
                  <div className="h-3 w-24 rounded bg-psurface" />
                  <div className="h-4 w-4/5 rounded bg-psurface" />
                  <div className="h-3 w-3/5 rounded bg-psurface" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl bg-pcard p-6 text-center">
            <p role="alert" className="text-sm font-medium text-pdanger">{error}</p>
            <div className="mt-4">
              <Button variant="secondary" size="sm" onClick={() => void load()}>
                {ru ? 'Повторить' : 'Qayta urinish'}
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && visibleCourses.length === 0 && (
          <div className="rounded-2xl bg-pcard p-8 text-center">
            <BookOpen className="mx-auto mb-3 text-pmuted" size={32} />
            <p className="text-base font-semibold text-pfg">
              {onlyMine
                ? (ru ? 'У вас пока нет открытых курсов' : 'Sizda hali ochilgan kurslar yo‘q')
                : (ru ? 'Курсы скоро появятся' : 'Kurslar tez orada qo‘shiladi')}
            </p>
            <p className="mt-1 text-sm text-pmuted">
              {onlyMine
                ? (ru ? 'Откройте бесплатный курс или оформите доступ к выбранному курсу.' : 'Bepul kursni oching yoki kerakli kursga kirish huquqini oling.')
                : (ru ? 'Видеокурсы и интерактивные модули готовятся к публикации.' : 'Video kurslar va interaktiv modullar nashrga tayyorlanmoqda.')}
            </p>
          </div>
        )}

        {!loading && !error && visibleCourses.length > 0 && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {visibleCourses.map((course) => {
              const title = ru ? course.titleRu : course.titleUz
              const subtitle = ru ? course.subtitleRu : course.subtitleUz
              const unlocked =
                course.accessMode === 'free' ||
                ownedIds.has(course.id) ||
                ((course.accessMode === 'pro' || course.accessMode === 'pro_or_paid') && hasPro)

              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => navigate(`/kurslar/${course.slug}`)}
                  className="flex flex-col overflow-hidden rounded-2xl bg-pcard text-left transition-transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary"
                >
                  <div className="relative aspect-video w-full bg-psurface">
                    {course.coverUrl ? (
                      <img
                        src={course.coverUrl}
                        alt={title}
                        width={640}
                        height={360}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center">
                        <PlayCircle size={40} className="text-pprimary opacity-80" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    {(!unlocked || course.instructorName) && (
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        {!unlocked && (
                          course.accessMode === 'pro' ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[rgb(var(--p-primary-rgb)/0.15)] px-2.5 py-0.5 text-[11px] font-semibold text-pprimary">
                              <Crown size={12} />
                              Pro
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-psurface px-2.5 py-0.5 text-[11px] font-semibold text-pfg">
                              <Lock size={12} />
                              {formatUzs(course.priceUzs, lang)}
                            </span>
                          )
                        )}
                        {course.instructorName && (
                          <span className="truncate text-xs text-pmuted">{course.instructorName}</span>
                        )}
                      </div>
                    )}

                    <h3 className="text-base font-bold leading-snug text-pfg">{title}</h3>
                    {subtitle && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-pmuted">{subtitle}</p>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
