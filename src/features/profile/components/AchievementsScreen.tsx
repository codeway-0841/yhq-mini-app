import { useState, useMemo, useCallback, useRef } from 'react'
import { CheckCircle2, Lock } from 'lucide-react'
import ModalShell from '../../../shared/components/ModalShell'
import { ACHIEVEMENTS, isUnlocked, getBadgeUrl, type AchievementDef, type AchievementCategory } from '../../../shared/config/achievements'
import { getFoilPreset } from '../../../shared/config/achievement-foil'
import type { AchievementStats } from '../../../shared/api'
import { type useT } from '../../../shared/i18n'
import { cn } from '../../../shared/lib/cn'
import { haptics } from '../../../platform/haptics'
import { useAchievementCelebrationStore } from '../../../shared/store/useAchievementCelebrationStore'
import { useAppStore } from '../../../shared/store/useAppStore'

export type TabKey = 'all' | AchievementCategory

/** Bitta yutuq kartasi (Tarot / Collector Matte + Gold Foil uslubi) */
function AchievementCard({
  a,
  stats,
  tt,
}: {
  a: AchievementDef
  stats: AchievementStats
  tt: ReturnType<typeof useT>
}) {
  const openDetailSheet = useAchievementCelebrationStore((s) => s.openDetailSheet)
  const lang = useAppStore((s) => s.settings.language)
  const cardRef = useRef<HTMLButtonElement>(null)

  const unlocked = isUnlocked(a, stats)
  const cur = Math.min(a.get(stats), a.target)
  const pct = a.target > 0 ? Math.min(100, Math.round((cur / a.target) * 100)) : 0
  const badgeUrl = getBadgeUrl(a)
  const preset = getFoilPreset(a.tier, unlocked)
  const tierLabel = lang === 'ru' ? preset.label.ru : preset.label.uz

  const handleClick = () => {
    haptics.selection()
    openDetailSheet(a, { current: cur, target: a.target, unlocked })
  }

  // GPU-friendly CSS variables: pointermove da React re-render bo'lmaydi
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!unlocked) return
      const el = cardRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width) * 100
      const y = ((e.clientY - rect.top) / rect.height) * 100
      const rx = ((50 - y) / 50) * 6
      const ry = ((x - 50) / 50) * 8
      el.style.setProperty('--foil-x', `${x.toFixed(1)}%`)
      el.style.setProperty('--foil-y', `${y.toFixed(1)}%`)
      el.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`)
      el.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`)
      el.style.setProperty('--sheen-op', '1')
    },
    [unlocked],
  )

  const handlePointerLeave = useCallback(() => {
    const el = cardRef.current
    if (!el) return
    el.style.setProperty('--tilt-x', '0deg')
    el.style.setProperty('--tilt-y', '0deg')
    el.style.setProperty('--sheen-op', '0')
  }, [])

  const gradId = `grid-foil-${a.id}`

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label={`${tt(a.titleKey)}, ${unlocked ? tt('achStatusAchieved') : `${cur}/${a.target}`}`}
      style={
        unlocked
          ? {
              background: `linear-gradient(180deg, ${preset.matteCardTop} 0%, ${preset.matteCardBottom} 100%)`,
              borderColor: preset.borderColor,
              transform: 'perspective(650px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))',
            }
          : undefined
      }
      className={cn(
        'group relative flex flex-col items-center justify-between text-center select-none cursor-pointer overflow-hidden rounded-[22px] px-3 pt-4 pb-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary transition-[transform,box-shadow] duration-200 ease-out active:scale-[0.97]',
        unlocked
          ? 'border shadow-[0_10px_24px_rgba(0,0,0,0.22)]'
          : 'bg-psurface border border-pline',
      )}
    >
      {/* ── FOIL ORNATE SVG FRAME (Ochilgan kartalarda #D4AF37 / tier metall ramka) ── */}
      {unlocked && (
        <svg
          viewBox="0 0 180 236"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={preset.foilDarkHex} />
              <stop offset="30%" stopColor={preset.foilHex} />
              <stop offset="50%" stopColor={preset.foilHighlightHex} />
              <stop offset="72%" stopColor={preset.foilHex} />
              <stop offset="100%" stopColor={preset.foilDarkHex} />
            </linearGradient>
          </defs>
          {/* Tashqi va ichki nozik foil ramka */}
          <rect
            x="7"
            y="7"
            width="166"
            height="222"
            rx="15"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="1.6"
          />
          <rect
            x="12"
            y="12"
            width="156"
            height="212"
            rx="11"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="0.7"
            opacity="0.75"
          />
          {/* 4 burchak nuqtalari */}
          <circle cx="18" cy="18" r="2.2" fill={`url(#${gradId})`} />
          <circle cx="162" cy="18" r="2.2" fill={`url(#${gradId})`} />
          <circle cx="18" cy="218" r="2.2" fill={`url(#${gradId})`} />
          <circle cx="162" cy="218" r="2.2" fill={`url(#${gradId})`} />
        </svg>
      )}

      {/* ── DINAMIK METALLIC SPECULAR SHEEN (hover / pointermove paytida) ── */}
      {unlocked && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: 'var(--sheen-op, 0)',
            background: `radial-gradient(circle 110px at var(--foil-x, 50%) var(--foil-y, 35%), ${preset.foilHighlightHex}44 0%, ${preset.foilHex}18 42%, transparent 72%)`,
          }}
        />
      )}

      {/* ── YUQORI TIER YORLIG'I ── */}
      <span
        className={cn(
          'relative z-10 text-[9px] font-bold tracking-[0.22em] uppercase',
          unlocked ? 'opacity-90' : 'text-pmuted opacity-60',
        )}
        style={unlocked ? { color: preset.foilHex } : undefined}
      >
        {tierLabel}
      </span>

      {/* ── MARKAZIY NISHON + FOIL HALO ── */}
      <div className="relative z-10 flex items-center justify-center size-[104px] sm:size-[116px] my-2">
        {unlocked && (
          <div
            aria-hidden="true"
            className="absolute inset-1 rounded-full pointer-events-none"
            style={{
              border: `1px solid ${preset.borderColor}`,
              boxShadow: `0 0 22px ${preset.ambientGlow}`,
            }}
          />
        )}
        {badgeUrl ? (
          <img
            src={badgeUrl}
            alt={tt(a.titleKey)}
            loading="lazy"
            decoding="async"
            draggable={false}
            className={cn(
              'relative z-10 size-[88px] sm:size-[98px] object-contain pointer-events-none select-none transition-transform duration-300 group-hover:scale-105',
              unlocked
                ? 'drop-shadow-[0_10px_16px_rgba(0,0,0,0.42)]'
                : 'grayscale opacity-35 contrast-75 brightness-95',
            )}
          />
        ) : (
          <div className="size-24 rounded-2xl bg-pcard flex items-center justify-center text-3xl">
            🏆
          </div>
        )}
      </div>

      {/* ── SARLAVHA + HOLAT ── */}
      <div className="relative z-10 w-full px-1">
        <p
          className={cn(
            'text-[13.5px] sm:text-[14px] font-bold leading-snug text-center line-clamp-1',
            unlocked ? 'bg-clip-text text-transparent' : 'text-pmuted font-medium',
          )}
          style={unlocked ? { backgroundImage: preset.cssFoilGradient } : undefined}
        >
          {tt(a.titleKey)}
        </p>

        <div className="mt-1.5 flex items-center justify-center gap-1 text-[11.5px] font-semibold">
          {unlocked ? (
            <>
              <CheckCircle2 size={12.5} style={{ color: preset.foilHex }} />
              <span style={{ color: preset.foilHex }}>{tt('achStatusAchieved')}</span>
            </>
          ) : (
            <div className="w-full max-w-[116px]">
              <div className="flex items-center justify-center gap-1 text-pmuted">
                <Lock size={11} />
                <span className="tabular-nums">
                  {cur} / {a.target}
                </span>
              </div>
              <div className="mt-1 h-1 w-full rounded-full bg-pline overflow-hidden">
                <div
                  className="h-full rounded-full bg-pprimary transition-[width] duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </button>
  )
}

/**
 * AchievementsScreen — profildagi "Nishonlar" yoki "Marralar" bosilganda
 * ochiladigan Apple / Taphey uslubidagi "Arxiv" kolleksiyasi:
 * 2-ustunli katta nishonlar, yuqori progress kartasi, toza yorug' fon.
 */
export default function AchievementsScreen({
  stats,
  tt,
  initialTab = 'all',
  onClose,
}: {
  stats: AchievementStats
  tt: ReturnType<typeof useT>
  initialTab?: TabKey
  onClose: () => void
}) {
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab)

  const tabAchievements = useMemo(() => {
    return ACHIEVEMENTS.filter((a) => {
      if (activeTab === 'all') return true
      return a.category === activeTab
    })
  }, [activeTab])

  const unlockedCount = useMemo(() => {
    return tabAchievements.filter((a) => isUnlocked(a, stats)).length
  }, [tabAchievements, stats])

  // Tartiblash: erishilganlari oldinda, qulflanganlari ortda
  const sorted = useMemo(() => {
    return [...tabAchievements].sort((a, b) => Number(isUnlocked(b, stats)) - Number(isUnlocked(a, stats)))
  }, [tabAchievements, stats])

  // Keyingi zabt etilmagan marra
  const nextTarget = useMemo(() => {
    return tabAchievements.find((a) => !isUnlocked(a, stats))
  }, [tabAchievements, stats])

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'all', label: tt('tabAll') },
    { key: 'milestone', label: tt('tabMilestones') },
    { key: 'badge', label: tt('tabBadges') },
  ]

  // Metrika soni (masalan jami to'g'ri javoblar)
  const totalMetric = stats.totalCorrect ?? 0
  const formattedMetric = new Intl.NumberFormat('fr-FR').format(totalMetric)
  const pct = Math.min(100, Math.round((unlockedCount / Math.max(tabAchievements.length, 1)) * 100))

  const content = (
    <ModalShell
      title={tt('achTitle')}
      onClose={onClose}
      labelId="ach-screen-title"
      closeLabel={tt('backWord')}
      zIndex={60}
      backdropClassName="bg-black/50 backdrop-blur-xs"
      className="h-[calc(100dvh-max(var(--safe-top,0px),16px))] max-h-[calc(100dvh-max(var(--safe-top,0px),16px))] sm:max-w-2xl"
      bodyClassName="px-4"
    >
        {/* Tab Controls (Barchasi | Marralar | Nishonlar) */}
        <div className="mb-2.5 flex items-center rounded-xl bg-psurface p-1">
          {tabs.map((t) => {
            const isSelected = activeTab === t.key
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  haptics.selection()
                  setActiveTab(t.key)
                }}
                className={cn(
                  'flex-1 rounded-lg py-1.5 text-[12.5px] font-semibold transition-all duration-150 cursor-pointer text-center',
                  isSelected
                    ? 'bg-white dark:bg-white/20 text-gray-900 dark:text-white shadow-xs font-bold'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white',
                )}
              >
                {t.label}
              </button>
            )
          })}
        </div>

        {/* Scrollable Container */}
        <div className="pb-6">
          {/* ── TOP STATS / SUMMARY CARD (Taphey Archives Style) ── */}
          <div className="mt-1 mb-5 rounded-2xl bg-white dark:bg-[#15161E] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] border border-gray-100 dark:border-white/10">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[28px] font-extrabold text-gray-900 dark:text-white tracking-tight tabular-nums leading-none">
                  {formattedMetric}
                </span>
                <p className="text-xs font-medium text-gray-400 mt-1">
                  {tt('achCorrect100Desc').split(' ')[0] || "To'g'ri"} javoblar
                </p>
              </div>
              <div className="text-right">
                <span className="text-[15px] font-bold text-gray-500 dark:text-gray-400 tabular-nums">
                  {unlockedCount} / {tabAchievements.length}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-1.5 w-full bg-gray-100 dark:bg-white/10 rounded-full mt-3 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 bg-[#007aff]"
                style={{ width: `${pct}%` }}
              />
            </div>

            {/* Next Milestone Meta */}
            <div className="flex items-center justify-between mt-2.5 text-[11.5px] font-medium text-gray-400">
              <span>
                {nextTarget ? `Keyingi: ${tt(nextTarget.titleKey)}` : 'Barcha marralar zabt etildi!'}
              </span>
              {nextTarget && (
                <span className="tabular-nums">
                  {Math.max(0, nextTarget.target - Math.min(nextTarget.get(stats), nextTarget.target))} qoldi
                </span>
              )}
            </div>
          </div>

          {/* Section Sarlavhasi (The collection) */}
          <div className="flex items-center justify-between px-1 mb-4">
            <h3 className="text-[19px] font-bold text-gray-900 dark:text-white tracking-tight">
              Kolleksiya
            </h3>
            <span className="text-xs font-medium text-gray-400 tabular-nums">
              {tabAchievements.length} ta yutuq
            </span>
          </div>

          {/* ── 2-USTUNLI COLLECTOR FOIL KARTALAR PANJARASI ── */}
          <div className="grid grid-cols-2 gap-3.5 p-0.5">
            {sorted.map((a) => (
              <AchievementCard key={a.id} a={a} stats={stats} tt={tt} />
            ))}
          </div>
        </div>
    </ModalShell>
  )

  if (typeof document === 'undefined') return null
  return content
}
