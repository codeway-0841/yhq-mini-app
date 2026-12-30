/**
 * Shaxsiy statistika — katta raqamlar + haftalik faollik grafigi + zaif mavzular.
 * Ma'lumotlar: daily history API (server) + wrongByTicket (zaif savollar).
 * Dizayn: v3 borderless modern (rounded-2xl bg-pcard shadow-xs, aksent barlar, Inter).
 */
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { goBack } from '../../shared/lib/navigation'
import { PageHeader } from '../../shared/components/ui/page-header'
import { Flame, Star, Target, TrendingUp, HeartCrack } from 'lucide-react'
import { api, type DailyHistoryRow } from '../../shared/api'
import { fetchSubjectDailyHistory, peekSubjectDailyHistory } from '../../shared/lib/dashboard-cache'
import { config } from '../../shared/config'
import { useAppStore } from '../../shared/store/useAppStore'
import { useSubjectStore } from '../../shared/store/useSubjectStore'
import { useQuestionsStore } from '../../shared/store/useQuestionsStore'
import { selectDailyStreak, useDailyStore, todayStr } from '../../shared/store/useDailyStore'
import { parseQuestionKey } from '../../../shared/subjects'

const WEEK_UZ = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']
const WEEK_RU = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

function dateAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toLocaleDateString('sv-SE')
}

function buildWeekRows(rows: DailyHistoryRow[] | undefined, subjectId: string): DailyHistoryRow[] {
  const byDate = new Map((rows ?? []).map((r) => [r.date, r]))
  return Array.from({ length: 7 }, (_, i) => {
    const d = dateAgo(6 - i)
    return byDate.get(d) ?? { date: d, subjectId, answered: 0, correct: 0, fixed: 0 }
  })
}

export default function StatistikaPage() {
  const navigate = useNavigate()
  // Selector'li obuna — whole-store EMAS (har counter o'zgarishida re-render bo'lmasligi uchun)
  const settings      = useAppStore((s) => s.settings)
  const totalCorrect  = useAppStore((s) => s.totalCorrect)
  const totalWrong    = useAppStore((s) => s.totalWrong)
  const totalAnswered = useAppStore((s) => s.totalAnswered)
  const wrongByTicket = useAppStore((s) => s.wrongByTicket)
  const user          = useAppStore((s) => s.user)
  const subject  = useSubjectStore((s) => s.subject)
  const lang     = settings.language
  const userId   = user?.id

  const streak  = useDailyStore((s) => selectDailyStreak(s, subject.id))
  const xp      = useAppStore((s) => s.xp)
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0

  const [week, setWeek] = useState<DailyHistoryRow[]>(() => {
    const cached = peekSubjectDailyHistory(userId, subject.id)
    return cached ? buildWeekRows(cached.rows, subject.id) : []
  })
  useEffect(() => {
    if (!userId || userId === '0') return
    const cached = peekSubjectDailyHistory(userId, subject.id)
    if (cached) setWeek(buildWeekRows(cached.rows, subject.id))
    let alive = true
    fetchSubjectDailyHistory(userId, todayStr(), subject.id)
      .then((h) => {
        if (alive) setWeek(buildWeekRows(h.rows, subject.id))
      })
      .catch(() => {})
    return () => { alive = false }
  }, [userId, subject.id])

  const maxAnswered = Math.max(1, ...week.map((r) => r.answered))
  const weekTotal   = week.reduce((s, r) => s + r.answered, 0)
  const weekLabels  = lang === 'ru' ? WEEK_RU : WEEK_UZ

  const { linePathStroke, linePathArea, linePoints } = useMemo(() => {
    const pts = week.map((r, i) => {
      const x = 7 + (i * 86) / Math.max(week.length - 1, 1)
      const pct = r.answered / maxAnswered
      const y = 38 - pct * 28
      return { x, y, answered: r.answered }
    })
    if (pts.length === 0) return { linePathStroke: '', linePathArea: '', linePoints: [] }
    let stroke = `M ${pts[0].x} ${pts[0].y}`
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1]
      const curr = pts[i]
      const cX = (prev.x + curr.x) / 2
      stroke += ` C ${cX} ${prev.y}, ${cX} ${curr.y}, ${curr.x} ${curr.y}`
    }
    const area = `${stroke} L ${pts[pts.length - 1].x} 48 L ${pts[0].x} 48 Z`
    return { linePathStroke: stroke, linePathArea: area, linePoints: pts }
  }, [week, maxAnswered])

  // Zaif mavzular — xato savollar mavzular kesimida (top 3, FAQAT joriy fan)
  const { questions, topics } = useQuestionsStore()
  const loadTopics = useQuestionsStore((s) => s.loadTopics)

  // v2: zaif mavzular server mistakes overview'dan (full-bank mapping YO'Q).
  // Takrorlash server-owned mistakes+topic session orqali.
  const isV2 = config.testSessionsV2Enabled
  const [mistOverview, setMistOverview] = useState<{
    total: number; byTopic: Array<{ topicId: number; count: number }>
  } | null>(null)

  useEffect(() => {
    if (!isV2) return
    // Mavzu nomlari uchun faqat metadata (savol matni tortilmaydi)
    if (topics.length === 0) void loadTopics(subject.id).catch(() => {})
    if (!userId || userId === '0') return
    let cancelled = false
    api.getTopMistakes(subject.id, lang)
      .then((r) => { if (!cancelled) setMistOverview(r) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [isV2, userId, subject.id, lang, topics.length, loadTopics])

  const weakTopics = useMemo(() => {
    if (isV2) {
      if (!mistOverview) return []
      return mistOverview.byTopic.slice(0, 3).map((g) => ({
        topic: topics.find((t) => t.id === g.topicId),
        ids: [] as number[],
        count: g.count,
      })).filter((x) => x.topic)
    }
    const qById = new Map(questions.map((q) => [q.id, q]))
    const byTopic = new Map<number, number[]>()
    for (const [key, cnt] of Object.entries(wrongByTicket)) {
      if (cnt <= 0) continue
      // Composite kalit '<subjectId>:<qid>' — boshqa fanlar xatolari kirmaydi
      const parsed = parseQuestionKey(key)
      if (!parsed || parsed.subjectId !== subject.id) continue
      const q = qById.get(parsed.questionId)
      if (!q?.topicId) continue
      const arr = byTopic.get(q.topicId) ?? []
      arr.push(parsed.questionId)
      byTopic.set(q.topicId, arr)
    }
    return [...byTopic.entries()]
      .map(([topicId, ids]) => ({
        topic: topics.find((t) => t.id === topicId),
        ids,
        count: ids.length,
      }))
      .filter((x) => x.topic)
      .sort((a, b) => b.ids.length - a.ids.length)
      .slice(0, 3)
  }, [isV2, mistOverview, wrongByTicket, questions, topics, subject.id])

  const practiceWeak = (ids: number[], title: string, topicId?: number) =>
    navigate('/test/1', isV2 && topicId !== undefined
      ? { state: { mode: 'mistakes', serverSelector: { type: 'mistakes', topicId }, title } }
      : { state: { questionIds: ids, title } })

  return (
    <div className="font-display bg-pcanvas text-pfg pb-8">
      {/* Header (PageHeader SSOT — sarlavha ikonkasi olib tashlandi, native'da header'da ikon bo'lmaydi) */}
      <PageHeader title={lang === 'ru' ? 'Статистика' : 'Statistika'} size="lg" onBack={() => goBack(navigate)} backLabel={lang === 'ru' ? 'Назад' : 'Orqaga'} className="mb-4" />

      {/* Katta raqamlar — 2x2 (desktop'da 4 qator) */}
      <div className="grid grid-cols-2 gap-3 px-5 mt-3 lg:grid-cols-4">
        {[
          { icon: Star,    color: 'var(--p-gold)', value: xp.toLocaleString(), label: 'XP' },
          { icon: Flame,   color: 'var(--p-warning)', value: `${streak}`,        label: lang === 'ru' ? 'дней подряд' : 'kun seriya' },
          { icon: TrendingUp, color: 'var(--p-primary)', value: totalCorrect.toLocaleString(), label: lang === 'ru' ? 'верных' : "to'g'ri" },
          { icon: Target,  color: 'var(--p-blue)', value: `${accuracy}%`,    label: lang === 'ru' ? 'точность' : 'aniqlik' },
        ].map((c, i) => (
          <div key={i} className="rounded-2xl bg-pcard p-4 flex items-center gap-3 shadow-xs">
            <div className="flex size-9 shrink-0 items-center justify-center text-pmuted">
              <c.icon size={20} strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-[19px] font-semibold tracking-tight tabular-nums leading-none">{c.value}</p>
              <p className="text-[10.5px] text-psubtle mt-1">{c.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Haftalik faollik — bar yoki line chart */}
      <p className="px-5 mt-6 mb-2.5 text-[10px] font-semibold text-psubtle uppercase tracking-[0.14em]">
        {lang === 'ru' ? `Неделя · ${weekTotal} вопросов` : `Hafta · ${weekTotal} savol`}
      </p>
      <div className="mx-5 rounded-2xl bg-pcard p-5 shadow-xs">
        {settings.chartStyle === 'line' ? (
          <div className="flex flex-col h-28 justify-between">
            <div className="relative flex-1 w-full pt-1">
              <svg viewBox="0 0 100 48" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="statWeekGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--p-primary)" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="var(--p-primary)" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path d={linePathArea} fill="url(#statWeekGrad)" />
                <path
                  d={linePathStroke}
                  fill="none"
                  stroke="var(--p-primary)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {linePoints.map((pt, idx) => (
                  <circle
                    key={idx}
                    cx={pt.x}
                    cy={pt.y}
                    r={pt.answered > 0 ? 3 : 2}
                    fill={pt.answered > 0 ? 'var(--p-primary)' : 'var(--p-surface)'}
                    stroke="var(--p-card)"
                    strokeWidth="1.5"
                  />
                ))}
              </svg>
            </div>
            <div className="flex justify-between w-full pt-1.5 border-t border-pline">
              {week.map((r) => (
                <div key={r.date} className="flex-1 text-center">
                  <span className="text-[9.5px] font-semibold text-psubtle">
                    {weekLabels[new Date(r.date + 'T00:00:00').getDay() === 0 ? 6 : new Date(r.date + 'T00:00:00').getDay() - 1]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-end justify-between gap-2 h-28">
            {week.map((r) => {
              const pct = r.answered / maxAnswered
              return (
                <div key={r.date} className="flex-1 flex flex-col items-center gap-1.5">
                  <span className="text-[9px] font-semibold text-psubtle tabular-nums">
                    {r.answered > 0 ? r.answered : ''}
                  </span>
                  <div className="w-full h-20 rounded-xl flex items-end overflow-hidden" style={{ background: 'var(--p-surface)' }}>
                    <div className="w-full rounded-t-lg transition-all duration-500"
                      style={{
                        height: `${Math.max(pct * 100, r.answered > 0 ? 6 : 0)}%`,
                        background: r.answered > 0 ? 'var(--p-primary)' : 'transparent',
                      }} />
                  </div>
                  <span className="text-[9.5px] font-semibold text-psubtle">
                    {weekLabels[new Date(r.date + 'T00:00:00').getDay() === 0 ? 6 : new Date(r.date + 'T00:00:00').getDay() - 1]}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Zaif mavzular */}
      {weakTopics.length > 0 && (
        <>
          <p className="px-5 mt-6 mb-2.5 text-[10px] font-semibold text-psubtle uppercase tracking-[0.14em] flex items-center gap-1.5">
            <HeartCrack size={11} className="text-pdanger" />
            {lang === 'ru' ? 'Слабые темы' : 'Zaif mavzular'}
          </p>
          <div className="rounded-2xl bg-pcard mx-5 divide-y divide-pline overflow-hidden shadow-xs">
            {weakTopics.map(({ topic, ids, count }) => (
              <button key={topic!.id} onClick={() => practiceWeak(ids, lang === 'ru' ? topic!.nameRu : topic!.nameUz, topic!.id)}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-left active:bg-psurface transition-colors">
                <span className="flex-1 text-[13px] font-semibold text-pfg truncate">
                  {lang === 'ru' ? topic!.nameRu : topic!.nameUz}
                </span>
                <span className="bg-[rgb(var(--p-danger-rgb)/0.15)] text-pdanger text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex-shrink-0">
                  {count}
                </span>
                <span className="text-[11px] font-semibold text-psubtle flex-shrink-0">
                  {lang === 'ru' ? 'Повторить' : 'Takrorlash'} ›
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {/* Umumiy */}
      <div className="mx-5 mt-4 rounded-2xl bg-pcard p-4 flex items-center justify-between text-[12px] shadow-xs">
        <span className="text-psubtle">{lang === 'ru' ? 'Всего ответов' : 'Jami javoblar'}</span>
        <span className="font-semibold tabular-nums">
          <span className="text-psuccess font-bold">{totalCorrect}</span>
          <span className="text-psubtle mx-1 font-normal">/</span>
          <span className="text-pdanger font-bold">{totalWrong}</span>
        </span>
      </div>
    </div>
  )
}
