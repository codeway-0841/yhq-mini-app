import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, ChevronRight, Crown, Lock, PlayCircle } from 'lucide-react'
import { type CourseSummaryItem, type MyCoursesResponse } from '../../../shared/api'
import { fetchCoursesPreview, peekCoursesPreview } from '../../../shared/lib/dashboard-cache'

interface Props {
  subjectId: string
  lang: 'uz' | 'ru'
}

export function DashboardCoursesSection({ subjectId, lang }: Props) {
  const navigate = useNavigate()
  const ru = lang === 'ru'
  const reqIdRef = useRef(0)
  const initialSnap = peekCoursesPreview(subjectId)
  const [courses, setCourses] = useState<CourseSummaryItem[]>(() => initialSnap?.courses ?? [])
  const [myData, setMyData] = useState<MyCoursesResponse | null>(() => initialSnap?.myData ?? null)
  const [loaded, setLoaded] = useState<boolean>(() => initialSnap !== null)

  useEffect(() => {
    const reqId = ++reqIdRef.current
    const cached = peekCoursesPreview(subjectId)
    if (cached) {
      setCourses(cached.courses)
      setMyData(cached.myData)
      setLoaded(true)
    } else {
      setLoaded(false)
    }
    void fetchCoursesPreview(subjectId)
      .then((snap) => {
        if (reqId !== reqIdRef.current) return
        setCourses(snap.courses)
        setMyData(snap.myData)
      })
      .catch(() => {
        if (reqId !== reqIdRef.current) return
        if (!cached) setCourses([])
      })
      .finally(() => {
        if (reqId === reqIdRef.current) setLoaded(true)
      })
  }, [subjectId])

  const ownedIds = useMemo(
    () => new Set((myData?.entitlements ?? []).map((e) => e.courseId)),
    [myData],
  )
  const hasPro = Boolean(myData?.hasPro)

  if (!loaded) {
    // 1:1 karta balandligidagi skeleton — ma'lumot kelganda pastdagi kontent qimirlamaydi (0 CLS)
    return (
      <section className="px-4 pt-3 pb-2" aria-hidden="true">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="h-4 w-24 animate-pulse rounded bg-psurface" />
          <div className="h-3.5 w-20 animate-pulse rounded bg-psurface" />
        </div>
        <div className="no-scrollbar flex gap-3 overflow-hidden pb-1">
          {[0, 1].map((k) => (
            <div key={k} className="w-56 shrink-0 overflow-hidden rounded-2xl bg-pcard">
              <div className="aspect-video w-full animate-pulse bg-psurface" />
              <div className="space-y-2 p-3">
                <div className="h-3.5 w-4/5 animate-pulse rounded bg-psurface" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-psurface" />
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section className="px-4 pt-3 pb-2">
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="text-sm font-bold text-pfg">
          {ru ? 'Видеокурсы' : 'Video kurslar'}
        </h2>
        <button
          type="button"
          onClick={() => navigate('/kurslar')}
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-pprimary hover:underline"
        >
          {ru ? 'Все курсы' : 'Barcha kurslar'}
          <ChevronRight size={14} />
        </button>
      </div>

      {courses.length === 0 ? (
        <button
          type="button"
          onClick={() => navigate('/kurslar')}
          className="flex w-full items-center justify-between gap-3 rounded-2xl bg-pcard p-4 text-left transition-transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-psurface text-pprimary">
              <PlayCircle size={22} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-pfg">
                {ru ? 'Курсы и видеоуроки' : 'Kurslar va video darsliklar'}
              </p>
              <p className="mt-0.5 truncate text-xs text-pmuted">
                {ru ? 'Видео, интерактивные шаги и тесты' : 'Video, interaktiv mashqlar va testlar'}
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="shrink-0 text-pmuted" />
        </button>
      ) : (
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {courses.map((c) => {
            const title = ru ? c.titleRu : c.titleUz
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => navigate(`/kurslar/${c.slug}`)}
                className="flex w-56 shrink-0 flex-col overflow-hidden rounded-2xl bg-pcard text-left transition-transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary"
              >
                {c.coverUrl ? (
                  <div className="aspect-video w-full overflow-hidden bg-psurface">
                    <img
                      src={c.coverUrl}
                      alt={title}
                      width={448}
                      height={252}
                      loading="eager"
                      decoding="async"
                      className="size-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-video w-full items-center justify-center bg-psurface">
                    <PlayCircle size={32} className="text-pprimary opacity-80" />
                  </div>
                )}
                <div className="p-3">
                  {(() => {
                    const unlocked =
                      c.accessMode === 'free' ||
                      ownedIds.has(c.id) ||
                      ((c.accessMode === 'pro' || c.accessMode === 'pro_or_paid') && hasPro)
                    return unlocked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[rgb(var(--p-success-rgb)/0.15)] px-2 py-0.5 text-[10px] font-semibold text-psuccess">
                        <CheckCircle2 size={10} />
                        {c.accessMode === 'free' ? (ru ? 'Бесплатно' : 'Bepul') : (ru ? 'Открыт' : 'Ochilgan')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-psurface px-2 py-0.5 text-[10px] font-semibold text-pmuted">
                        {c.accessMode === 'pro' ? (
                          <><Crown size={10} className="text-pprimary" /> Pro</>
                        ) : (
                          <><Lock size={10} /> {c.priceUzs.toLocaleString('uz-UZ')} {ru ? 'сум' : 'so‘m'}</>
                        )}
                      </span>
                    )
                  })()}
                  <p className="mt-1.5 line-clamp-2 text-xs font-bold leading-snug text-pfg">{title}</p>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
