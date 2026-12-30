import { useMemo } from 'react'
import { ChevronRight, Check } from 'lucide-react'
import {
  ACHIEVEMENTS,
  isUnlocked,
  getBadgeUrl,
  sortAchievementsByPriority,
  type AchievementDef,
} from '../../../shared/config/achievements'
import { getFoilPreset } from '../../../shared/config/achievement-foil'
import type { AchievementStats } from '../../../shared/api'
import { type useT } from '../../../shared/i18n'
import { cn } from '../../../shared/lib/cn'
import { haptics } from '../../../platform/haptics'
import { useAchievementCelebrationStore } from '../../../shared/store/useAchievementCelebrationStore'

interface MilestonesPreviewSectionProps {
  stats: AchievementStats | null
  tt: ReturnType<typeof useT>
  onOpenAll: (tab?: 'all' | 'badge' | 'milestone') => void
}

function MilestonePreviewItem({
  a,
  stats,
  tt,
}: {
  a: AchievementDef
  stats: AchievementStats | null
  tt: ReturnType<typeof useT>
}) {
  const openDetailSheet = useAchievementCelebrationStore((s) => s.openDetailSheet)
  const unlocked = stats ? isUnlocked(a, stats) : false
  const cur = stats ? Math.min(a.get(stats), a.target) : 0
  const pct = a.target > 0 ? Math.min(100, Math.round((cur / a.target) * 100)) : 0
  const badgeUrl = getBadgeUrl(a)
  const preset = getFoilPreset(a.tier, unlocked)

  const handleClick = () => {
    haptics.selection()
    openDetailSheet(a, { current: cur, target: a.target, unlocked })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`${tt(a.titleKey)}, ${unlocked ? tt('achStatusUnlocked') : `${cur}/${a.target}`}`}
      className="group flex flex-col items-center justify-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary rounded-2xl select-none transition-transform duration-150 active:scale-95 cursor-pointer py-1"
    >
      <div className="relative flex size-13 items-center justify-center">
        {unlocked && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-1.5 rounded-full blur-md opacity-55"
            style={{ backgroundColor: preset.ambientGlow }}
          />
        )}

        <div
          className={cn(
            'relative z-10 flex size-12 items-center justify-center transition-[transform,opacity] duration-200 ease-out',
            !unlocked && 'grayscale opacity-45 contrast-90',
          )}
        >
          {badgeUrl ? (
            <img
              src={badgeUrl}
              alt={tt(a.titleKey)}
              width={48}
              height={48}
              className="size-12 object-contain select-none pointer-events-none transition-transform duration-200 group-hover:scale-105"
              loading="eager"
              decoding="async"
            />
          ) : null}
        </div>

        {unlocked ? (
          <span className="absolute -bottom-0.5 -right-0.5 z-20 grid size-4 place-items-center rounded-full border-2 border-pcard bg-psuccess shadow-xs">
            <Check size={8.5} strokeWidth={3.2} className="text-white" />
          </span>
        ) : pct > 0 ? (
          <span className="absolute -bottom-1 z-20 rounded-full bg-psurface px-1.5 py-px text-[9px] font-bold tabular-nums text-pmuted">
            {pct}%
          </span>
        ) : null}
      </div>
    </button>
  )
}

export function MilestonesPreviewSection({ stats, tt, onOpenAll }: MilestonesPreviewSectionProps) {
  // Barcha 32 ta yutuqdan eng yuqori ochilganlar + eng yaqin keyingi yutuqlar (4 ta)
  const previewItems = useMemo(() => {
    return sortAchievementsByPriority(ACHIEVEMENTS, stats).slice(0, 4)
  }, [stats])

  const unlockedTotal = useMemo(() => {
    if (!stats) return 0
    return ACHIEVEMENTS.filter((a) => isUnlocked(a, stats)).length
  }, [stats])

  return (
    <div className="mx-4 mb-3 rounded-3xl bg-pcard border-2 border-plineStrong p-3.5 shadow-xs">
      {/* Header with counter & Barchasi > */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-[14.5px] font-bold text-pfg tracking-tight">
            {tt('badgesTitle')}
          </h3>
          {stats && (
            <span className="rounded-full bg-psurface px-2 py-0.5 text-[11px] font-bold tabular-nums text-pmuted">
              {unlockedTotal}/{ACHIEVEMENTS.length}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            haptics.impact('light')
            onOpenAll('all')
          }}
          className="group flex items-center gap-1 text-[12px] font-semibold text-pmuted hover:text-pfg transition-colors active:opacity-70 cursor-pointer"
        >
          <span>{tt('viewAll')}</span>
          <ChevronRight size={14} strokeWidth={2} className="text-psubtle group-hover:text-pfg group-hover:translate-x-0.5 transition-[color,transform] duration-150" />
        </button>
      </div>

      {/* 4 Featured Achievements Row */}
      <div className="grid grid-cols-4 gap-1.5 pt-0.5">
        {previewItems.map((a) => (
          <MilestonePreviewItem
            key={a.id}
            a={a}
            stats={stats}
            tt={tt}
          />
        ))}
      </div>
    </div>
  )
}
