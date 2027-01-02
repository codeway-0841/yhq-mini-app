import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, ChevronRight, Layers, Search } from 'lucide-react'
import { PageHeader } from '../../shared/components/ui/page-header'
import { Button } from '../../shared/components/ui/button'
import { config } from '../../shared/config'
import { goBack } from '../../shared/lib/navigation'
import { useAppStore } from '../../shared/store/useAppStore'

interface BrilliantCatalogCourse {
  slug: string
  title: string
  description: string
  imageUrl: string | null
  section: string
  chaptersCount: number
  lessonsCount: number
  availableLessonsCount: number
}

interface BrilliantCatalogResponse {
  totalCourses: number
  totalLessons: number
  totalAvailableLessons: number
  courses: BrilliantCatalogCourse[]
}

const SECTION_LABELS: Record<string, { uz: string; ru: string }> = {
  ALL: { uz: 'Barchasi', ru: 'Все' },
  MATH: { uz: 'Matematika', ru: 'Математика' },
  PROGRAMMING_CS: { uz: 'Dasturlash va CS', ru: 'Программирование и CS' },
  DATA_SCIENCE: { uz: 'Data & AI', ru: 'Data и AI' },
  YOUNGEST_LEARNERS: { uz: 'Boshlang‘ich', ru: 'Начальные' },
  OTHER: { uz: 'Fan va mantiq', ru: 'Наука и логика' },
}

const SECTION_ORDER = ['ALL', 'MATH', 'PROGRAMMING_CS', 'DATA_SCIENCE', 'YOUNGEST_LEARNERS', 'OTHER'] as const
const CATALOG_CACHE_KEY = 'kivvi-brilliant-catalog-v1'
let memoryCatalogCache: BrilliantCatalogResponse | null = null

function readInitialCatalog(): BrilliantCatalogResponse | null {
  if (memoryCatalogCache) return memoryCatalogCache
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(CATALOG_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as BrilliantCatalogResponse
    if (parsed && Array.isArray(parsed.courses) && parsed.courses.length > 0) {
      memoryCatalogCache = parsed
      return parsed
    }
  } catch {
    // ignore storage errors
  }
  return null
}

function saveCatalogCache(payload: BrilliantCatalogResponse): void {
  memoryCatalogCache = payload
  if (typeof window === 'undefined') return
  try {
    sessionStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify(payload))
  } catch {
    // ignore storage quota errors
  }
}

export default function BrilliantCatalogPage() {
  const navigate = useNavigate()
  const lang = useAppStore((s) => s.settings.language)
  const ru = lang === 'ru'

  const [data, setData] = useState<BrilliantCatalogResponse | null>(() => readInitialCatalog())
  const [loading, setLoading] = useState(() => readInitialCatalog() === null)
  const [error, setError] = useState(false)
  const [query, setQuery] = useState('')
  const [section, setSection] = useState<string>('ALL')
  const [retryNonce, setRetryNonce] = useState(0)

  useEffect(() => {
    if (memoryCatalogCache && retryNonce === 0) return
    let active = true
    setLoading(true)
    setError(false)
    void fetch(`${config.apiBaseUrl}/brilliant/catalog`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json() as Promise<BrilliantCatalogResponse>
      })
      .then((payload) => {
        if (!active) return
        saveCatalogCache(payload)
        setData(payload)
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setError(true)
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [retryNonce])

  const availableSections = useMemo(() => {
    if (!data) return ['ALL']
    const present = new Set(data.courses.map((c) => c.section))
    return SECTION_ORDER.filter((key) => key === 'ALL' || present.has(key))
  }, [data])

  const filtered = useMemo(() => {
    if (!data) return []
    const q = query.trim().toLowerCase()
    return data.courses.filter((c) => {
      if (section !== 'ALL' && c.section !== section) return false
      if (!q) return true
      return (
        c.title.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      )
    })
  }, [data, query, section])

  return (
    <div className="min-h-full bg-pcanvas text-pfg">
      <PageHeader
        title="Brilliant 1:1"
        subtitle={
          data
            ? ru
              ? `${data.totalCourses} курсов · ${data.totalAvailableLessons} уроков`
              : `${data.totalCourses} ta kurs · ${data.totalAvailableLessons} ta dars`
            : undefined
        }
        size="lg"
        onBack={() => goBack(navigate)}
      />

      <div className="mx-auto w-full max-w-[920px] space-y-4 px-4 pb-10 pt-2">
        <div className="relative">
          <Search
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-pmuted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ru ? 'Поиск по 74 курсам...' : '74 ta kurs ichidan qidirish...'}
            className="h-11 w-full rounded-2xl border border-pborder bg-pcard pl-10 pr-4 text-[15px] text-pfg placeholder:text-pmuted focus:border-pprimary focus:outline-none"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {availableSections.map((key) => {
            const active = section === key
            const label = SECTION_LABELS[key]?.[ru ? 'ru' : 'uz'] ?? key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSection(key)}
                className={
                  active
                    ? 'shrink-0 cursor-pointer rounded-full bg-pfg px-3.5 py-1.5 text-[13px] font-bold text-pcanvas transition-opacity'
                    : 'shrink-0 cursor-pointer rounded-full border border-pborder bg-pcard px-3.5 py-1.5 text-[13px] font-semibold text-pfg transition-opacity hover:opacity-80'
                }
              >
                {label}
              </button>
            )
          })}
        </div>

        {loading && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-psurface" />
            ))}
          </div>
        )}

        {error && !loading && (
          <div className="space-y-3 rounded-2xl border border-pborder bg-pcard p-5 text-center">
            <p className="text-sm font-semibold text-pdanger">
              {ru
                ? 'Не удалось загрузить каталог Brilliant 1:1. Убедитесь, что локальный сервер запущен.'
                : 'Brilliant 1:1 katalogini yuklab bo‘lmadi. Lokal server ishlab turganini tekshiring.'}
            </p>
            <Button variant="secondary" size="sm" onClick={() => setRetryNonce((n) => n + 1)}>
              {ru ? 'Повторить' : 'Qayta urinish'}
            </Button>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="rounded-2xl border border-pborder bg-pcard p-6 text-center text-sm text-pmuted">
            {ru ? 'Курсы не найдены.' : 'Hech qanday kurs topilmadi.'}
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filtered.map((course) => (
              <button
                key={course.slug}
                type="button"
                onClick={() => navigate(`/brilliant/${course.slug}`)}
                className="group flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border border-pborder bg-pcard p-4 text-left transition-transform active:scale-[0.99]"
              >
                {course.imageUrl ? (
                  <img
                    src={course.imageUrl}
                    alt=""
                    loading="lazy"
                    className="size-14 shrink-0 rounded-xl bg-psurface object-contain p-1.5"
                  />
                ) : (
                  <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-psurface text-pprimary">
                    <BookOpen size={24} />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15.5px] font-bold text-pfg">{course.title}</div>
                  {course.description && (
                    <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-pmuted">
                      {course.description}
                    </p>
                  )}
                  <div className="mt-2 flex items-center gap-3 text-[12px] font-semibold text-pmuted">
                    <span className="inline-flex items-center gap-1">
                      <Layers size={13} />
                      {course.chaptersCount} {ru ? 'глав' : 'bob'}
                    </span>
                    <span>
                      {course.availableLessonsCount} {ru ? 'уроков' : 'dars'}
                    </span>
                  </div>
                </div>

                <ChevronRight
                  size={18}
                  className="shrink-0 text-pmuted transition-transform group-hover:translate-x-0.5"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
