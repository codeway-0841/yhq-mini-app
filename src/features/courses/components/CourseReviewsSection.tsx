import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Star, MessageSquarePlus, ChevronRight } from 'lucide-react'
import { api, type ReviewItem, type ReviewSummary } from '../../../shared/api'

interface Props {
  subjectId: string | null
  lang: 'uz' | 'ru'
  canWrite: boolean
}

export function CourseReviewsSection({ subjectId, lang, canWrite }: Props) {
  const navigate = useNavigate()
  const ru = lang === 'ru'
  const reqIdRef = useRef(0)
  const [reviews, setReviews] = useState<ReviewItem[]>([])
  const [summary, setSummary] = useState<ReviewSummary | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const reqId = ++reqIdRef.current
    setLoaded(false)
    void (async () => {
      try {
        const res = await api.getReviews({ subjectId: subjectId ?? undefined, limit: 3 })
        if (reqId !== reqIdRef.current) return
        setReviews(res.reviews ?? [])
        setSummary(res.summary ?? null)
      } catch {
        if (reqId !== reqIdRef.current) return
        setReviews([])
        setSummary(null)
      } finally {
        if (reqId === reqIdRef.current) setLoaded(true)
      }
    })()
  }, [subjectId])

  if (!loaded) return null

  return (
    <section className="rounded-2xl bg-pcard p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-pfg">
            {ru ? 'Отзывы учеников' : 'O‘quvchilar sharhlari'}
          </h2>
          {summary && summary.total > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-psurface px-2 py-0.5 text-xs font-bold text-pfg">
              <Star size={12} className="fill-pwarning text-pwarning" />
              {summary.average.toFixed(1)} ({summary.total})
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => navigate(canWrite ? '/sharhlar?write=1' : '/sharhlar')}
          className="inline-flex items-center gap-1 text-xs font-semibold text-pprimary hover:underline"
        >
          {canWrite ? (
            <>
              <MessageSquarePlus size={13} />
              {ru ? 'Написать' : 'Sharh yozish'}
            </>
          ) : (
            <>
              {ru ? 'Все' : 'Barchasi'}
              <ChevronRight size={13} />
            </>
          )}
        </button>
      </div>

      {reviews.length === 0 ? (
        <p className="text-xs text-pmuted">
          {ru ? 'Пока нет отзывов. Станьте первым!' : 'Hozircha sharhlar yo‘q. Birinchi bo‘lib fikr qoldiring!'}
        </p>
      ) : (
        <div className="space-y-2.5">
          {reviews.map((r) => (
            <article key={r.id} className="rounded-xl bg-psurface p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-bold text-pfg">{r.user.firstName}</span>
                <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-pwarning">
                  <Star size={11} className="fill-pwarning text-pwarning" />
                  {r.rating}
                </span>
              </div>
              {r.title && <p className="mt-1 text-xs font-semibold text-pfg">{r.title}</p>}
              <p className="mt-0.5 line-clamp-3 text-xs text-pmuted">{r.comment}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
