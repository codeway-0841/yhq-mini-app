import { useState, useMemo, useCallback, useRef } from 'react'
import { CheckCircle2, Lock } from 'lucide-react'
import ModalShell from '../../../shared/components/ModalShell'
import {
  ACHIEVEMENTS,
  isUnlocked,
  getBadgeUrl,
  sortAchievementsByPriority,
  type AchievementDef,
  type AchievementCategory,
} from '../../../shared/config/achievements'
import { getFoilPreset } from '../../../shared/config/achievement-foil'
import type { AchievementStats } from '../../../shared/api'
import { type useT } from '../../../shared/i18n'
import { cn } from '../../../shared/lib/cn'
import { haptics } from '../../../platform/haptics'
import { useAchievementCelebrationStore } from '../../../shared/store/useAchievementCelebrationStore'

export type TabKey = 'all' | AchievementCategory

/** Bitta yutuq kartasi (asl 2-ustunli ochiq nishon ko'rinishi + mobil/desktop foil jilosi + progress) */
function AchievementCard({
  a,
  stats,
  tt,
  index,
}: {
  a: AchievementDef
  stats: AchievementStats
  tt: ReturnType<typeof useT>
  index: number
}) {
  const openDetailSheet = useAchievementCelebrationStore((s) => s.openDetailSheet)
  const btnRef = useRef<HTMLButtonElement>(null)
  const unlocked = isUnlocked(a, stats)
  const cur = Math.min(a.get(stats), a.target)
  const pct = a.target > 0 ? Math.min(100, Math.round((cur / a.target) * 100)) : 0
  const badgeUrl = getBadgeUrl(a)
  const preset = getFoilPreset(a.tier, unlocked)

  const handleClick = () => {
    haptics.selection()
    openDetailSheet(a, { current: cur, target: a.target, unlocked })
  }

  // Desktop hover paytida silliq 3D tilt (React re-render qilmaydi)
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!unlocked || e.pointerType === 'touch') return
      const el = btnRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width) * 100
      const y = ((e.clientY - rect.top) / rect.height) * 100
      const rx = ((50 - y) / 50) * 10
      const ry = ((x - 50) / 50) * 14
      el.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`)
      el.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`)
    },
    [unlocked],
  )

  const handlePointerLeave = useCallback(() => {
    const el = btnRef.current
    if (!el) return
    el.style.setProperty('--tilt-x', '0deg')
    el.style.setProperty('--tilt-y', '0deg')
  }, [])

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label={`${tt(a.titleKey)}, ${unlocked ? tt('achStatusAchieved') : `${cur}/${a.target}`}`}
      className="group flex flex-col items-center text-center select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary rounded-2xl py-1 transition-transform duration-150 active:scale-95"
    >
      {/* Katta 3D Nishon (asl shaffof ko'rinish + ochilganlarida nozik metallik aura va jilo) */}
      <div
        className="relative flex items-center justify-center size-32 sm:size-36 mb-1"
        style={{
          perspective: '650px',
          WebkitPerspective: '650px',
        }}
      >
        {badgeUrl ? (
          <div
            className="relative size-28 sm:size-32 transition-transform duration-200 ease-out group-hover:scale-105"
            style={
              unlocked
                ? {
                    transform: 'rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))',
                    transformStyle: 'preserve-3d',
                  }
                : undefined
            }
          >
            {/* Sokin tier metallik muhit nuri */}
            {unlocked && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-full blur-xl opacity-60 group-hover:opacity-90 transition-opacity duration-300"
                style={{ backgroundColor: preset.ambientGlow }}
              />
            )}

            <img
              src={badgeUrl}
              alt={tt(a.titleKey)}
              loading="lazy"
              decoding="async"
              draggable={false}
              className={cn(
                'relative z-10 w-full h-full object-contain pointer-events-none select-none transition-all duration-300',
                unlocked
                  ? 'drop-shadow-[0_10px_18px_rgba(0,0,0,0.16)]'
                  : pct >= 50
                    ? 'grayscale opacity-55 contrast-90 brightness-95'
                    : 'grayscale opacity-35 contrast-75 brightness-95',
              )}
            />

            {/* Mobilda ham ishlaydigan nozik davriy foil yaltirash (staggered delay) */}
            {unlocked && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 z-20 overflow-hidden rounded-full opacity-45 motion-reduce:hidden"
              >
                <div
                  className="w-1/2 h-full -skew-x-12 animate-[shimmer_4.5s_infinite_ease-in-out]"
                  style={{
                    animationDelay: `${(index % 6) * 0.65}s`,
                    background: `linear-gradient(90deg, transparent 0%, ${preset.foilHighlightHex}90 50%, transparent 100%)`,
                  }}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="size-28 rounded-2xl bg-pcard flex items-center justify-center text-3xl">
            🏆
          </div>
        )}
      </div>

      {/* Sarlavha */}
      <p
        className={cn(
          'text-[14px] sm:text-[15px] font-bold leading-snug px-1 text-center line-clamp-1',
          unlocked ? 'text-pfg' : 'text-pmuted font-medium',
        )}
      >
        {tt(a.titleKey)}
      </p>

      {/* Holat: Erishildi (tier foil aksent nuqtasi bilan) yoki Qulf + ixcham progress */}
      <div className="mt-1 flex flex-col items-center justify-center w-full max-w-[132px]">
        <div className="flex items-center justify-center gap-1 text-[12px] font-semibold">
          {unlocked ? (
            <>
              <CheckCircle2 size={13} style={{ color: preset.foilHex }} />
              <span className="text-pprimary">{tt('achStatusAchieved')}</span>
            </>
          ) : (
            <>
              <Lock size={11.5} className="text-pmuted shrink-0" />
              <span className="text-pmuted tabular-nums">
                {cur} / {a.target}
              </span>
            </>
          )}
        </div>

        {/* Faqat aktiv progressi bor qulflangan nishonlarda motivatsion mini-bar */}
        {!unlocked && pct > 0 && (
          <div className="mt-1 h-1 w-20 rounded-full bg-pline overflow-hidden">
            <div
              className="h-full rounded-full bg-pprimary transition-[width] duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </div>
    </button>
  )
}

/**
 * AchievementsScreen — profildagi "Nishonlar" bosilganda ochiladigan
 * Brilliant 1:1 kolleksiya ekrani: aqlli saralangan 2-ustunli nishonlar va progress.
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

  // Aqlli saralash: 1) Ochilganlar (yuqori tier oldinda) -> 2) Eng yaqin qolganlar (% bo'yicha)
  const sorted = useMemo(() => {
    return sortAchievementsByPriority(tabAchievements, stats)
  }, [tabAchievements, stats])

  // Eng yaqin keyingi marra/nishon (saralangan ro'yxatdan birinchi qulflangani!)
  const nextTarget = useMemo(() => {
    return sorted.find((a) => !isUnlocked(a, stats))
  }, [sorted, stats])

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'all', label: tt('tabAll') },
    { key: 'milestone', label: tt('tabMilestones') },
    { key: 'badge', label: tt('tabBadges') },
  ]

  const totalMetric = stats.totalCorrect ?? 0
  const formattedMetric = new Intl.NumberFormat('fr-FR').format(totalMetric)
  const pct = Math.min(100, Math.round((unlockedCount / Math.max(tabAchievements.length, 1)) * 100))

  const summaryHeroValue = activeTab === 'badge' ? String(unlockedCount) : formattedMetric
  const summaryHeroLabel =
    activeTab === 'badge' ? tt('achUnlockedBadgesLabel') : tt('achCorrectAnswersLabel')

  const content = (
    <ModalShell
      title={tt('achTitle')}
      showHeader
      onClose={onClose}
      labelId="ach-screen-title"
      closeLabel={tt('backWord')}
      zIndex={60}
      backdropClassName="bg-black/50 backdrop-blur-xs"
      className="h-[calc(100dvh-max(var(--safe-top,0px),16px))] max-h-[calc(100dvh-max(var(--safe-top,0px),16px))] sm:max-w-2xl"
      bodyClassName="px-4"
    >
      {/* Tab Controls (Barchasi | Marralar | Nishonlar) */}
      <div className="mb-3 flex items-center rounded-2xl bg-pcard p-1">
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
                'flex-1 rounded-xl py-1.5 text-[12.5px] font-semibold transition-all duration-150 cursor-pointer text-center',
                isSelected
                  ? 'bg-psurface text-pfg shadow-xs font-bold'
                  : 'text-pmuted hover:text-pfg',
              )}
            >
              {t.label}
            </button>
          )
        })}
      </div>

      {/* Scrollable Container */}
      <div className="pb-6">
        {/* ── TOP STATS / SUMMARY CARD (Brilliant 1:1 bg-pcard) ── */}
        <div className="mt-1 mb-5 rounded-3xl bg-pcard p-4 sm:p-5 shadow-xs">
          <div className="flex items-start justify-between">
            <div>
              <span className="font-display text-[28px] font-extrabold text-pfg tracking-tight tabular-nums leading-none">
                {summaryHeroValue}
              </span>
              <p className="text-xs font-medium text-pmuted mt-1.5">
                {summaryHeroLabel}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[15px] font-bold text-pmuted tabular-nums">
                {unlockedCount} / {tabAchievements.length}
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-2 w-full bg-pline rounded-full mt-3.5 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700 bg-pprimary"
              style={{ width: `${pct}%` }}
            />
          </div>

          {/* Next Closest Target Meta */}
          <div className="flex items-center justify-between gap-2 mt-2.5 text-[11.5px] font-medium text-pmuted">
            <span className="truncate">
              {nextTarget
                ? tt('achNextTargetPrefix').replace('{title}', tt(nextTarget.titleKey))
                : tt('achAllCompleted')}
            </span>
            {nextTarget && (
              <span className="tabular-nums shrink-0 font-semibold text-pprimary">
                {tt('achRemainingShort').replace(
                  '{count}',
                  String(Math.max(0, nextTarget.target - Math.min(nextTarget.get(stats), nextTarget.target))),
                )}
              </span>
            )}
          </div>
        </div>

        {/* Section Sarlavhasi */}
        <div className="flex items-center justify-between px-1 mb-3">
          <h3 className="font-display text-[18px] font-bold text-pfg tracking-tight">
            {tt('achCollectionTitle')}
          </h3>
          <span className="text-xs font-medium text-pmuted tabular-nums">
            {tt('achCollectionCount').replace('{count}', String(tabAchievements.length))}
          </span>
        </div>

        {/* ── 2-USTUNLI KATTA NISHONLAR PANJARASI ── */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-7 p-1">
          {sorted.map((a, idx) => (
            <AchievementCard key={a.id} a={a} stats={stats} tt={tt} index={idx} />
          ))}
        </div>
      </div>
    </ModalShell>
  )

  if (typeof document === 'undefined') return null
  return content
}
