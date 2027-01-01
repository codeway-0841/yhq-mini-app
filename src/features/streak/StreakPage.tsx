/**
 * Intizom (Streak) sahifasi — joriy fan bo'yicha kunlik faollik xaritasi.
 *
 *  - 🔥 Bosiladigan streak progress kartasidan ochiladi.
 *  - Har fanning ALohida seriyasi (server `daily_streaks` — fan bo'yicha).
 *  - Kalendar: kun yacheykasi rangi shu kunda yechilgan savollar SONIGA qarab
 *    to'qlashadi (ko'p yechsa — to'q yashil).
 *  - Kunning ustiga bossa — o'sha kun statistikasi: YECHILDI / XATO / TUZATILDI.
 *  - 1 kun o'tkazilsa seriya 0 ga tushadi (serverda effectiveStreak).
 *  - "Qanday ishlaydi?" ma'lumotlari toza BottomSheet'ga ko'chirilgan (ortiqcha borderlar yo'qotildi).
 */
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, Trophy, CalendarCheck2, BatteryCharging, ChevronLeft, ChevronRight, HelpCircle } from 'lucide-react'
import { BrilliantStreakIcon } from '../../shared/components/BrilliantStreakIcon'
import { goBack } from '../../shared/lib/navigation'
import { PageHeader } from '../../shared/components/ui/page-header'
import { type DailyHistory } from '../../shared/api'
import { fetchGlobalDailyHistory, peekDailyBestStreak, peekGlobalDailyHistory } from '../../shared/lib/dashboard-cache'
import { selectDailyCharges, selectDailyStreak, useDailyStore, todayStr } from '../../shared/store/useDailyStore'
import { useAppStore } from '../../shared/store/useAppStore'
import { useSubjectStore } from '../../shared/store/useSubjectStore'
import { useT } from '../../shared/i18n'
import ModalShell from '../../shared/components/ModalShell'
import { Button } from '../../shared/components/ui/button'
import { BrilliantEndstateRive } from '../../shared/components/BrilliantEndstateRive'
import { BrilliantStreakModal } from '../../shared/components/BrilliantStreakModal'

/** Yechilgan savollar soniga qarab yacheyka rangi (0..3 daraja) — aksent temaga bog'liq */
function heatBg(level: number): string {
  switch (level) {
    case 3:  return 'color-mix(in srgb, var(--p-primary) 88%, #000)'
    case 2:  return 'rgb(var(--p-primary-rgb) / 0.55)'
    case 1:  return 'rgb(var(--p-primary-rgb) / 0.28)'
    default: return 'var(--p-surface)'
  }
}
function heatLevel(answered: number): number {
  if (answered >= 15) return 3
  if (answered >= 7)  return 2
  if (answered > 0)   return 1
  return 0
}

export default function StreakPage() {
  const navigate  = useNavigate()
  const lang      = useAppStore((s) => s.settings.language)
  const userId    = useAppStore((s) => s.user?.id)
  const subject   = useSubjectStore((s) => s.subject)
  const tt        = useT(lang)

  const previewParam = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('preview') : null
  const isPreviewMode = import.meta.env.DEV || previewParam !== null
  const today     = todayStr()
  const [history, setHistory]     = useState<DailyHistory | null>(() => peekGlobalDailyHistory(userId))
  const [month, setMonth]         = useState(() => today.slice(0, 7))          // 'YYYY-MM'
  const [selected, setSelected]   = useState(today)                            // 'YYYY-MM-DD'
  const [showInfo, setShowInfo]   = useState(false)
  const [modalMode, setModalMode] = useState<'streak' | 'charge' | 'both' | 'lesson' | 'progress' | 'rate'>(() =>
    previewParam === 'charge'
      ? 'charge'
      : previewParam === 'lesson'
        ? 'lesson'
        : previewParam === 'progress'
          ? 'progress'
          : previewParam === 'rate'
            ? 'rate'
            : previewParam === 'both'
              ? 'both'
              : 'streak',
  )
  const [showCelebration, setShowCelebration] = useState(
    previewParam === 'true' ||
      previewParam === 'charge' ||
      previewParam === 'both' ||
      previewParam === 'lesson' ||
      previewParam === 'progress' ||
      previewParam === 'rate',
  )
  // Server javobi kelgunicha — lokal (cache) global streak va zaryad darhol ko'rinadi
  const cachedStreak = useDailyStore((s) => selectDailyStreak(s, subject.id))
  const cachedCharges = useDailyStore((s) => selectDailyCharges(s, subject.id))


  const subjectId = subject.id
  useEffect(() => {
    if (!userId || userId === '0') return
    const cached = peekGlobalDailyHistory(userId)
    if (cached) setHistory(cached)
    let alive = true
    fetchGlobalDailyHistory(userId, today, subjectId)
      .then((h) => { if (alive) setHistory(h) })
      .catch(() => { /* offline — jim */ })
    return () => { alive = false }
  }, [userId, today, subjectId])

  /** date → {answered, correct, fixed} xarita */
  const byDate = useMemo(() => {
    const m = new Map<string, { answered: number; correct: number; fixed: number }>()
    for (const r of history?.rows ?? []) {
      const prev = m.get(r.date) ?? { answered: 0, correct: 0, fixed: 0 }
      m.set(r.date, {
        answered: prev.answered + r.answered,
        correct:  prev.correct + r.correct,
        fixed:    prev.fixed + r.fixed,
      })
    }
    return m
  }, [history])

  // Kalendar geometriyasi (dushanba — hafta boshi)
  const [y, m] = month.split('-').map(Number)
  const daysInMonth = new Date(y, m, 0).getDate()
  const firstOffset = (new Date(y, m - 1, 1).getDay() + 6) % 7
  const cells: (string | null)[] = [
    ...Array.from({ length: firstOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
  ]

  const shiftMonth = (delta: number) => {
    const d = new Date(y, m - 1 + delta, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    if (key <= today.slice(0, 7)) setMonth(key) // kelajak oyga o'tilmaydi
  }

  const sel    = byDate.get(selected) ?? { answered: 0, correct: 0, fixed: 0 }
  const streak = history?.dailyStreak ?? cachedStreak
  const bestStreak = Math.max(history?.bestStreak ?? peekDailyBestStreak(userId), streak)
  const months = tt('monthsList').split('|')
  const weeks  = tt('weekdaysList').split('|')

  return (
    // Desktop: kalendar + statistika tor markaziy ustunda.
    <div className="px-5 pb-6 lg:mx-auto lg:w-full lg:max-w-2xl">
      {/* Header (PageHeader SSOT + info action) */}
      <PageHeader
        title={tt('intizomTitle')}
        size="lg"
        onBack={() => goBack(navigate)}
        backLabel={tt('backWord')}
        className="-mx-5 mb-4"
        actions={
          <button
            type="button"
            onClick={() => setShowInfo(true)}
            aria-label={tt('howItWorks')}
            className="grid size-9 place-items-center rounded-full bg-psurface text-psubtle hover:text-pfg transition-all active:scale-90"
          >
            <HelpCircle size={18} strokeWidth={1.75} />
          </button>
        }
      />

      {/* Streak hero — yumshoq, qattiq oq borderlarsiz silliq karta */}
      <div className="rounded-3xl bg-pcard p-4 sm:p-5 flex flex-col items-center text-center mb-3 sm:mb-4 shadow-xs">
        <div className="relative mx-auto mb-2 size-28 sm:size-32 flex items-center justify-center">
          <BrilliantEndstateRive kind="streak" variant={0} dark={document.body.dataset.theme === 'dark'} label="Brilliant streak" className="size-full" fallback={<BrilliantStreakIcon size={56} />} />
        </div>
        <div className="flex items-center justify-center gap-2">
          <div className="size-10 shrink-0 flex items-center justify-center">
            <BrilliantEndstateRive
              kind="streak"
              variant={1}
              dark={document.body.dataset.theme === 'dark'}
              label="Streak Lightning"
              className="size-full"
              fallback={<BrilliantStreakIcon size={28} className="text-psuccess" />}
            />
          </div>
          <p className="font-display text-[36px] sm:text-[40px] font-bold leading-none tabular-nums text-pfg tracking-tight">
            {streak} <span className="text-base font-semibold text-psubtle">{tt('daysWord')}</span>
          </p>
        </div>
        <p className="text-[12.5px] sm:text-[13px] text-psubtle mt-1.5 sm:mt-2 font-medium">
          {streak > 0 ? tt('intizomStreakGood') : tt('intizomStreakStart')}
        </p>
        {isPreviewMode && (
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setModalMode('both')
                setShowCelebration(true)
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-psurface text-xs font-bold text-pwarning hover:opacity-85 transition-all cursor-pointer shadow-xs active:scale-95"
            >
              {lang === 'ru' ? 'Анимация серии' : 'Seriya animatsiyasi'}
            </button>
            <button
              type="button"
              onClick={() => {
                setModalMode('charge')
                setShowCelebration(true)
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-psurface text-xs font-bold text-psuccess hover:opacity-85 transition-all cursor-pointer shadow-xs active:scale-95"
            >
              {lang === 'ru' ? 'Заряд серии' : 'Seriya zaryadi'}
            </button>
            <button
              type="button"
              onClick={() => {
                setModalMode('lesson')
                setShowCelebration(true)
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-psurface text-xs font-bold text-pprimary hover:opacity-85 transition-all cursor-pointer shadow-xs active:scale-95"
            >
              {lang === 'ru' ? 'Урок пройден' : 'Dars yakuni'}
            </button>
            <button
              type="button"
              onClick={() => {
                setModalMode('progress')
                setShowCelebration(true)
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-psurface text-xs font-bold text-psuccess hover:opacity-85 transition-all cursor-pointer shadow-xs active:scale-95"
            >
              {lang === 'ru' ? 'Проверка уровня' : 'Bosqich imtihoni'}
            </button>
            <button
              type="button"
              onClick={() => {
                setModalMode('rate')
                setShowCelebration(true)
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-psurface text-xs font-bold text-pwarning hover:opacity-85 transition-all cursor-pointer shadow-xs active:scale-95"
            >
              {lang === 'ru' ? 'Оценка и замки' : 'Baholash'}
            </button>
          </div>
        )}
        <div className="mt-2.5 sm:mt-3 flex items-center gap-1.5 bg-psurface rounded-full px-3 py-1 sm:px-3.5 sm:py-1.5">
          <Trophy size={13} strokeWidth={1.75} className="text-pwarning" />
          <span className="text-[11.5px] sm:text-[12px] font-semibold text-psubtle">
            {tt('intizomBest')}: {bestStreak} {tt('daysWord')}
          </span>
        </div>
        {/* Seriya zaryadi (Streak Charge) — yagona himoya ko'rsatkichi */}
        <button
          type="button"
          onClick={() => {
            setModalMode('charge')
            setShowCelebration(true)
          }}
          className="mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 sm:px-3.5 sm:py-1.5 bg-[rgb(var(--p-success-rgb)/0.12)] text-psuccess hover:opacity-85 transition-all cursor-pointer active:scale-95"
        >
          <BatteryCharging size={14} strokeWidth={2} />
          <span className="text-[11px] sm:text-[11.5px] font-semibold">
            {(() => {
              const c = history?.streakCharges ?? cachedCharges
              return lang === 'ru'
                ? `Заряд серии: ${c}/2`
                : `Seriya zaryadi: ${c}/2`
            })()}
          </span>
        </button>
      </div>

      {/* Tanlangan kun statistikasi — yumshoq borderless 3 ta blok */}
      {history ? (
        <div className="grid grid-cols-3 gap-2 mb-3 sm:gap-2.5 sm:mb-4">
          {[
            { v: sel.answered,               label: tt('solvedWord'), color: 'text-pprimary' },
            { v: sel.answered - sel.correct, label: tt('wrongUpper'),  color: 'text-pdanger' },
            { v: sel.fixed,                   label: tt('fixedUpper'),  color: 'text-pblue' },
          ].map((c) => (
            <div key={c.label} className="rounded-2xl bg-pcard py-2.5 px-2 sm:p-3 text-center shadow-xs">
              <p className={`text-[20px] sm:text-[24px] font-bold leading-none tabular-nums ${c.color}`}>{c.v}</p>
              <p className="text-[10px] font-semibold text-psubtle mt-1 tracking-wide">{c.label}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 mb-3 sm:gap-2.5 sm:mb-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-2xl bg-pcard py-2.5 px-2 sm:p-3 text-center animate-pulse shadow-xs">
              <div className="h-5 sm:h-6 w-8 mx-auto rounded-xl bg-psurface" />
              <div className="h-2 sm:h-2.5 w-14 mx-auto rounded bg-psurface mt-1.5 sm:mt-2" />
            </div>
          ))}
        </div>
      )}

      {/* Kalendar — qulay padding va ixcham o'lchamli silliq karta */}
      <div className="rounded-2xl bg-pcard p-4 sm:p-5 mb-4 shadow-xs">
        <div className="w-full max-w-[340px] sm:max-w-[360px] mx-auto">
          <div className="flex items-center justify-between mb-2.5 px-0.5">
            <button onClick={() => shiftMonth(-1)} aria-label={lang === 'ru' ? 'Предыдущий месяц' : 'Oldingi oy'}
              className="grid size-8 sm:size-9 place-items-center rounded-full text-psubtle transition-all hover:bg-psurface hover:text-pfg active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary">
              <ChevronLeft size={17} strokeWidth={2} />
            </button>
            <p className="text-[13px] sm:text-[14px] font-bold text-pfg capitalize">
              {months[m - 1]} {y}
            </p>
            <button onClick={() => shiftMonth(1)} aria-label={lang === 'ru' ? 'Следующий месяц' : 'Keyingi oy'}
              disabled={month >= today.slice(0, 7)}
              className="grid size-8 sm:size-9 place-items-center rounded-full text-psubtle transition-all hover:bg-psurface hover:text-pfg active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary disabled:opacity-30">
              <ChevronRight size={17} strokeWidth={2} />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center">
            {weeks.map((w) => (
              <p key={w} className="text-[11px] font-semibold text-psubtle py-0.5">{w}</p>
            ))}
            {/* Yuklanish skeleti */}
            {!history && cells.map((date, i) =>
              date ? <span key={`sk${date}`} className="aspect-square w-full rounded-xl bg-psurface animate-pulse" />
                   : <span key={`e${i}`} />)}
            {history && cells.map((date, i) => {
              if (!date) return <span key={`e${i}`} />
              const future = date > today
              // Har qanday faollik (test, xato tuzatish, dars) — kamida 1-daraja yashil
              const rec    = byDate.get(date)
              const level  = future || !rec ? 0 : Math.max(1, heatLevel(rec.answered))
              const isSel  = date === selected
              const isNow  = date === today
              return (
                <button key={date} disabled={future}
                  onClick={() => setSelected(date)}
                  className={`aspect-square w-full rounded-xl flex items-center justify-center text-[12px] sm:text-[13px] font-semibold transition-all ${
                    level > 0 ? 'text-ponprimary' : 'text-psubtle'} ${isSel ? 'ring-2 ring-pprimary scale-105 relative z-10' : ''
                  } ${isNow && !isSel ? 'ring-1 ring-[rgb(var(--p-blue-rgb)/0.6)]' : ''} ${future ? 'opacity-25' : 'active:scale-95'}`}
                  style={{ background: heatBg(level) }}>
                  {Number(date.slice(8))}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Pastki yengil info tugma — qattiq oq qutichalar o'rniga nozik matnli havola */}
      <div className="mt-2 text-center">
        <button
          type="button"
          onClick={() => setShowInfo(true)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-psubtle hover:text-pfg transition-colors py-1.5 px-3 rounded-full hover:bg-psurface active:scale-95"
        >
          <HelpCircle size={14} />
          <span>{tt('howItWorks')}</span>
        </button>
      </div>

      {/* Qanday ishlaydi? — Alohida zamonaviy BottomSheet */}
      {showInfo && (
        <ModalShell
          title={tt('howItWorks')}
          onClose={() => setShowInfo(false)}
          labelId="streak-info-title"
          closeLabel={tt('close')}
        >
            <div className="rounded-2xl bg-pcard p-4 shadow-2xs relative z-10 space-y-3 mb-4">
              <p className="text-xs text-psubtle leading-relaxed">
                {tt('intizomDesc')}
              </p>
            </div>

            <div className="space-y-2.5 mb-5">
              {([
                { icon: Zap,            color: 'text-pwarning bg-[rgb(var(--p-warning-rgb)/0.12)]', t: 'hw1Title', d: 'hw1Desc' },
                { icon: CalendarCheck2, color: 'text-pprimary  bg-[rgb(var(--p-primary-rgb)/0.12)]',  t: 'hw2Title', d: 'hw2Desc' },
                { icon: Trophy,         color: 'text-pwarning bg-[rgb(var(--p-warning-rgb)/0.12)]', t: 'hw3Title', d: 'hw3Desc' },
                { icon: BatteryCharging, color: 'text-psuccess bg-[rgb(var(--p-success-rgb)/0.12)]',  t: 'hw4Title', d: 'hw4Desc' },
              ] as const).map(({ icon: Icon, color, t: tKey, d: dKey }) => (
                <div key={tKey} className="flex items-start gap-3 p-3 rounded-2xl bg-psurface">
                  <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                    <Icon size={18} strokeWidth={2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-pfg">{tt(tKey)}</p>
                    <p className="text-[11.5px] text-psubtle leading-snug mt-0.5">{tt(dKey)}</p>
                  </div>
                </div>
              ))}
            </div>

            <Button
              type="button"
              variant="secondary"
              block
              onClick={() => setShowInfo(false)}
            >
              {tt('gotItBtn')}
            </Button>
        </ModalShell>
      )}

      {showCelebration && (
        <BrilliantStreakModal
          streak={streak > 0 ? streak : 1}
          charges={history?.streakCharges ?? cachedCharges}
          initialView={
            modalMode === 'charge'
              ? 'charge'
              : modalMode === 'lesson'
                ? 'lesson'
                : modalMode === 'progress'
                  ? 'progress'
                  : modalMode === 'rate'
                    ? 'rate'
                    : 'streak'
          }
          showCharge={modalMode === 'both'}
          showPreviewTabs={isPreviewMode}
          onClose={() => setShowCelebration(false)}
        />
      )}
    </div>
  )
}
