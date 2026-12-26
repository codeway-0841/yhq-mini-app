import { useEffect, useState, useCallback, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, MessageSquare, ChevronLeft, Star, X } from 'lucide-react'
import { goBack } from '@/shared/lib/navigation'
import { useAppStore } from '@/shared/store/useAppStore'
import { useReviewPromptStore } from '@/shared/store/useReviewPromptStore'
import { useT } from '@/shared/i18n'
import { api, type ReviewItem, type ReviewSummary } from '@/shared/api'
import { haptics } from '@/platform/haptics'
import { EmptyState } from '@/shared/components/ui/empty-state'
import { SUBJECTS, getSubject } from '@/shared/config/subjects'
import WriteReviewSheet from './components/WriteReviewSheet'
import ReviewCard from './components/ReviewCard'
import RatingSummary from './components/RatingSummary'
import FilterSortSheet, { type TimeRange, type SortOrder } from './components/FilterSortSheet'

export type { ReviewItem, ReviewSummary }

const RATING_FILTERS = [undefined, 5, 4, 3, 2, 1] as const
const VALID_TIME_RANGES: readonly TimeRange[] = ['7D', '30D', '90D', '1Y']
const VALID_SORT_ORDERS: readonly SortOrder[] = ['newest', 'highest', 'helpful']

export default function ReviewsPage() {
  const navigate = useNavigate()
  const settings = useAppStore((s) => s.settings)
  const lang = settings.language
  const tt = useT(lang)

  const [searchParams, setSearchParams] = useSearchParams()
  const writeRequested = searchParams.get('write') === '1'

  const activeRatingFilter = useMemo(() => {
    const raw = Number(searchParams.get('rating'))
    return Number.isInteger(raw) && raw >= 1 && raw <= 5 ? raw : undefined
  }, [searchParams])

  const selectedSubject = searchParams.get('subject') || undefined

  const timeRange: TimeRange = useMemo(() => {
    const raw = searchParams.get('range') as TimeRange | null
    return raw && VALID_TIME_RANGES.includes(raw) ? raw : '7D'
  }, [searchParams])

  const sortOrder: SortOrder = useMemo(() => {
    const raw = searchParams.get('sort') as SortOrder | null
    return raw && VALID_SORT_ORDERS.includes(raw) ? raw : 'newest'
  }, [searchParams])

  const updateParam = useCallback(
    (key: string, value: string | undefined) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (value) next.set(key, value)
          else next.delete(key)
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  const setTimeRange = useCallback(
    (range: TimeRange) => updateParam('range', range === '7D' ? undefined : range),
    [updateParam],
  )
  const setSelectedSubject = useCallback(
    (subjectId?: string) => updateParam('subject', subjectId),
    [updateParam],
  )
  const setSortOrder = useCallback(
    (sort: SortOrder) => updateParam('sort', sort === 'newest' ? undefined : sort),
    [updateParam],
  )

  const [reviews, setReviews] = useState<ReviewItem[]>([])
  const [summary, setSummary] = useState<ReviewSummary | null>(null)
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(true)
  const [showWriteSheet, setShowWriteSheet] = useState(false)
  const [showFilterSheet, setShowFilterSheet] = useState(false)

  const activeSubjects = useMemo(() => SUBJECTS.filter((s) => s.available), [])
  const currentSubject = useMemo(
    () => (selectedSubject ? getSubject(selectedSubject) : null),
    [selectedSubject],
  )

  const fetchReviews = useCallback(async (rating?: number, subject?: string) => {
    try {
      setLoading(true)
      const data = await api.getReviews({ rating, subjectId: subject, limit: 50 })
      if (data) {
        setReviews(data.reviews)
        setSummary(data.summary)
        setLikedIds(new Set(data.likedIds))
      }
    } catch {
      // silently fallback
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchReviews(activeRatingFilter, selectedSubject)
  }, [activeRatingFilter, selectedSubject, fetchReviews])

  const handleRatingFilterChange = (rating?: number) => {
    haptics.impact('light')
    updateParam('rating', rating !== undefined ? String(rating) : undefined)
  }

  const handleSubjectFilterChange = (subjectId?: string) => {
    haptics.selection()
    setSelectedSubject(subjectId)
  }

  const handleLikeToggle = async (reviewId: number) => {
    haptics.impact('light')
    const wasLiked = likedIds.has(reviewId)
    // Optimistic update
    setLikedIds((prev) => {
      const next = new Set(prev)
      if (next.has(reviewId)) {
        next.delete(reviewId)
      } else {
        next.add(reviewId)
      }
      return next
    })
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id === reviewId) {
          return { ...r, helpfulCount: r.helpfulCount + (wasLiked ? -1 : 1) }
        }
        return r
      }),
    )
    try {
      await api.toggleHelpfulReview(reviewId)
    } catch {
      // Revert on failure
      setLikedIds((prev) => {
        const next = new Set(prev)
        if (wasLiked) next.add(reviewId)
        else next.delete(reviewId)
        return next
      })
      setReviews((prev) =>
        prev.map((r) => {
          if (r.id === reviewId) {
            return { ...r, helpfulCount: r.helpfulCount + (wasLiked ? 1 : -1) }
          }
          return r
        }),
      )
    }
  }

  const handleReviewSubmitted = () => {
    setShowWriteSheet(false)
    // Kontekstli promptdan kelgan bo'lsa ham, sharh yozilgach boshqa so'ramaymiz
    useReviewPromptStore.getState().markWritten()
    fetchReviews(activeRatingFilter, selectedSubject)
  }

  // Kontekstli prompt `?write=1` bilan keladi — sheet darhol ochiladi
  useEffect(() => {
    if (writeRequested) {
      setShowWriteSheet(true)
      useReviewPromptStore.getState().clearPending()
    }
  }, [writeRequested])

  // Saralash
  const sortedReviews = useMemo(() => {
    const list = [...reviews]
    if (sortOrder === 'highest') {
      return list.sort((a, b) => b.rating - a.rating)
    }
    if (sortOrder === 'helpful') {
      return list.sort((a, b) => b.helpfulCount - a.helpfulCount)
    }
    // newest
    return list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
  }, [reviews, sortOrder])

  // Subheader davr yorlig'i — UZ/RU
  const timeRangeLabel = useMemo(() => {
    const ru = lang === 'ru'
    if (timeRange === '7D') return ru ? 'Последние 7 дней' : 'So‘nggi 7 kun'
    if (timeRange === '30D') return ru ? 'Последние 30 дней' : 'So‘nggi 30 kun'
    if (timeRange === '90D') return ru ? 'Последние 90 дней' : 'So‘nggi 90 kun'
    return ru ? 'За всё время' : 'Butun davr'
  }, [timeRange, lang])

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col min-h-full bg-pcanvas text-pfg">
      {/* ── Top App Bar ──────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 -mt-[var(--safe-top-body,0px)] pt-[var(--safe-top,0px)] px-4 py-2.5 bg-pcanvas flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Orqaga tugmasi */}
          <button
            onClick={() => goBack(navigate)}
            aria-label={lang === 'ru' ? 'Назад' : 'Orqaga'}
            className="flex size-9 items-center justify-center text-pfg hover:opacity-80 active:scale-90 transition-transform"
          >
            <ChevronLeft size={20} className="text-pfg stroke-[2.4]" />
          </button>

          {/* Filter/Sort tugmasi */}
          <button
            onClick={() => {
              haptics.impact('light')
              setShowFilterSheet(true)
            }}
            aria-label={lang === 'ru' ? 'Фильтр' : 'Filtr'}
            className="flex size-9 items-center justify-center text-pfg hover:opacity-80 active:scale-90 transition-transform"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              className="text-pfg"
            >
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="7" y1="12" x2="17" y2="12" />
              <line x1="10" y1="18" x2="14" y2="18" />
            </svg>
          </button>

          {/* Sarlavha: Sharhlar / Отзывы */}
          <h1 className="text-lg font-bold tracking-tight text-pfg ml-0.5">
            {tt('reviewsTitle')}
          </h1>
        </div>

        {/* O'ng tomon: Fanlar selektori */}
        {currentSubject ? (
          <button
            onClick={() => {
              haptics.selection()
              setShowFilterSheet(true)
            }}
            className="flex items-center gap-1.5 bg-pcard px-2.5 py-1 rounded-full shadow-xs active:scale-95 transition-transform"
          >
            <span className="text-[11px] font-bold text-pprimary max-w-[100px] truncate">
              {lang === 'ru' ? currentSubject.nameRu : currentSubject.name}
            </span>
            <span
              onClick={(e) => {
                e.stopPropagation()
                handleSubjectFilterChange(undefined)
              }}
              className="w-3.5 h-3.5 rounded-full bg-psurface flex items-center justify-center text-pmuted hover:text-pfg"
            >
              <X size={9} strokeWidth={3} />
            </span>
          </button>
        ) : (
          <button
            onClick={() => {
              haptics.selection()
              setShowFilterSheet(true)
            }}
            aria-label={lang === 'ru' ? 'Выбрать предмет' : 'Fan tanlash'}
            className="flex items-center gap-1.5 bg-pcard px-2.5 py-1 rounded-full shadow-xs active:scale-95 transition-transform"
          >
            <span className="text-[11px] font-bold text-pfg">
              {lang === 'ru' ? 'Предметы' : 'Fanlar'}
            </span>
            <span className="text-[10px] font-bold text-pmuted bg-psurface px-1.5 py-0.2 rounded-full">
              {activeSubjects.length}
            </span>
          </button>
        )}
      </header>

      {/* ── Subheader ─────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 pt-2 pb-1 text-xs font-medium text-pmuted">
        <span>{timeRangeLabel}</span>
        <span>{lang === 'ru' ? 'Обновлено сейчас' : 'Hozir yangilandi'}</span>
      </div>

      {/* ── Asosiy kontent ────────────────────────────────────────────────── */}
      <main className="flex-1 pb-16">
        {/* 1. Katta Reyting Kartasi (4.1 + 20 reviews + 5 ta Bar) */}
        {summary && <RatingSummary summary={summary} />}

        {/* ── 2. FANLAR RO'YXATI (Toza matnli pill filtr, iconsiz) ─────────── */}
        <div className="mt-2 mb-1">
          <div className="flex items-center gap-1.5 px-4 pb-1.5 overflow-x-auto no-scrollbar">
            {/* Hammasi */}
            <button
              onClick={() => handleSubjectFilterChange(undefined)}
              className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-bold transition-all active:scale-95 ${
                !selectedSubject
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-card text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/10 hover:bg-slate-50'
              }`}
            >
              {lang === 'ru' ? 'Все предметы' : 'Barcha fanlar'}
            </button>

            {/* Barcha faol fanlar — FAQAT TOZA MATN (iconsiz) */}
            {activeSubjects.map((s) => {
              const isSelected = selectedSubject === s.id
              return (
                <button
                  key={s.id}
                  onClick={() => handleSubjectFilterChange(isSelected ? undefined : s.id)}
                  className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-bold transition-all active:scale-95 ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white dark:bg-card text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-white/10 hover:bg-slate-50'
                  }`}
                >
                  {lang === 'ru' ? s.nameRu : s.name}
                </button>
              )
            })}
          </div>
        </div>

        {/* ── 3. Yulduzlar Filtr Tablari ───────────────────────────────────── */}
        <div className="flex items-center gap-1.5 px-4 pb-2.5 overflow-x-auto no-scrollbar">
          {RATING_FILTERS.map((val) => {
            const isSelected = activeRatingFilter === val
            return (
              <button
                key={val ?? 'all'}
                onClick={() => handleRatingFilterChange(val)}
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-all duration-150 active:scale-95 ${
                  isSelected
                    ? 'bg-[rgb(var(--p-primary-rgb)/0.14)] text-pprimary'
                    : 'bg-pcard text-pmuted shadow-2xs hover:text-pfg'
                }`}
              >
                {val === undefined ? (
                  <span>{lang === 'ru' ? 'Все' : 'Hammasi'}</span>
                ) : (
                  <>
                    <span>{val}</span>
                    <Star size={11} className="fill-current" />
                  </>
                )}
              </button>
            )
          })}
        </div>

        {/* ── 4. Sharhlar Ro'yxati ─────────────────────────────────────────── */}
        <div className="px-4 space-y-3">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="bg-white dark:bg-card rounded-2xl p-5 shadow-xs border border-slate-100 dark:border-white/5 animate-pulse space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <div className="h-4 w-20 bg-slate-100 dark:bg-white/10 rounded" />
                    <div className="h-4 w-14 bg-slate-100 dark:bg-white/10 rounded-full" />
                  </div>
                  <div className="h-4 w-12 bg-slate-100 dark:bg-white/10 rounded" />
                </div>
                <div className="h-5 w-2/5 bg-slate-100 dark:bg-white/10 rounded" />
                <div className="h-4 w-full bg-slate-100 dark:bg-white/10 rounded" />
                <div className="h-4 w-3/4 bg-slate-100 dark:bg-white/10 rounded" />
              </div>
            ))
          ) : sortedReviews.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title={tt('reviewsEmptyTitle')}
              description={tt('reviewsEmptyDesc')}
            />
          ) : (
            sortedReviews.map((review, i) => (
              <ReviewCard
                key={review.id}
                review={review}
                isLiked={likedIds.has(review.id)}
                onLikeToggle={handleLikeToggle}
                animationDelay={i * 35}
              />
            ))
          )}
        </div>
      </main>

      {/* ── FAB — Yangi sharh qoldirish ────────────────────────────────────── */}
      <button
        onClick={() => {
          haptics.impact('medium')
          setShowWriteSheet(true)
        }}
        aria-label={tt('reviewsWriteTitle')}
        className="fixed bottom-[calc(1.5rem+var(--safe-bottom,0px))] right-5 z-40 w-14 h-14 rounded-full bg-blue-600 text-white shadow-xl flex items-center justify-center active:scale-90 transition-transform hover:bg-blue-700"
        style={{
          boxShadow: '0 8px 24px rgba(37, 99, 235, 0.38)',
        }}
      >
        <Plus size={26} strokeWidth={2.4} />
      </button>

      {/* ── Modal Sheets ──────────────────────────────────────────────────── */}
      {showFilterSheet && (
        <FilterSortSheet
          timeRange={timeRange}
          setTimeRange={setTimeRange}
          selectedSubject={selectedSubject}
          setSelectedSubject={setSelectedSubject}
          sortOrder={sortOrder}
          setSortOrder={setSortOrder}
          onClose={() => setShowFilterSheet(false)}
        />
      )}

      {showWriteSheet && (
        <WriteReviewSheet
          onClose={() => setShowWriteSheet(false)}
          onSubmitted={handleReviewSubmitted}
        />
      )}
    </div>
  )
}
