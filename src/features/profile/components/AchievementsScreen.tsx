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

export type TabKey = 'all' | AchievementCategory

/** Bitta yutuq kartasi (asl 2-ustunli ochiq nishon ko'rinishi + masked Gold Foil specular jilosi) */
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
  const btnRef = useRef<HTMLButtonElement>(null)
  const unlocked = isUnlocked(a, stats)
  const cur = Math.min(a.get(stats), a.target)
  const badgeUrl = getBadgeUrl(a)
  const preset = getFoilPreset(a.tier, unlocked)

  const handleClick = () => {
    haptics.selection()
    openDetailSheet(a, { current: cur, target: a.target, unlocked })
  }

  // GPU-friendly CSS variables: pointermove da React re-render bo'lmaydi
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!unlocked) return
      const el = btnRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width) * 100
      const y = ((e.clientY - rect.top) / rect.height) * 100
      const rx = ((50 - y) / 50) * 10
      const ry = ((x - 50) / 50) * 14
      el.style.setProperty('--foil-pos', `${x.toFixed(1)}%`)
      el.style.setProperty('--foil-y-pos', `${y.toFixed(1)}%`)
      el.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`)
      el.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`)
      el.style.setProperty('--foil-op', '0.9')
    },
    [unlocked],
  )

  const handlePointerLeave = useCallback(() => {
    const el = btnRef.current
    if (!el) return
    el.style.setProperty('--foil-pos', '50%')
    el.style.setProperty('--foil-y-pos', '40%')
    el.style.setProperty('--tilt-x', '0deg')
    el.style.setProperty('--tilt-y', '0deg')
    el.style.setProperty('--foil-op', '0')
  }, [])

  const maskStyle = badgeUrl
    ? {
        WebkitMaskImage: `url(${badgeUrl})`,
        maskImage: `url(${badgeUrl})`,
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
      }
    : undefined

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={handleClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label={`${tt(a.titleKey)}, ${unlocked ? tt('achStatusAchieved') : `${cur}/${a.target}`}`}
      className="group flex flex-col items-center text-center select-none cursor-pointer focus-visible:outline-none transition-transform duration-150 active:scale-95"
    >
      {/* Katta 3D Nishon (asl ko'rinish saqlangan; ochilganida Procreate Gold Foil specular jilosi) */}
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
            <img
              src={badgeUrl}
              alt={tt(a.titleKey)}
              loading="lazy"
              decoding="async"
              draggable={false}
              className={cn(
                'w-full h-full object-contain pointer-events-none select-none transition-all duration-300',
                unlocked
                  ? 'drop-shadow-[0_10px_18px_rgba(0,0,0,0.12)]'
                  : 'grayscale opacity-35 contrast-75 brightness-95',
              )}
            />

            {/* Foil specular jilosi — faqat nishon silueti ichida (mask-image) */}
            {unlocked && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  style={{
                    ...maskStyle,
                    mixBlendMode: 'color-dodge',
                    opacity: 'var(--foil-op, 0)',
                    background: `linear-gradient(
                      118deg,
                      transparent calc(var(--foil-pos, 50%) - 38%),
                      ${preset.foilHex}77 calc(var(--foil-pos, 50%) - 10%),
                      ${preset.foilHighlightHex}cc var(--foil-pos, 50%),
                      ${preset.foilHex}77 calc(var(--foil-pos, 50%) + 10%),
                      transparent calc(var(--foil-pos, 50%) + 38%)
                    )`,
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  style={{
                    ...maskStyle,
                    mixBlendMode: 'soft-light',
                    opacity: 'var(--foil-op, 0)',
                    background: `radial-gradient(
                      circle at var(--foil-pos, 50%) var(--foil-y-pos, 40%),
                      ${preset.foilHighlightHex} 0%,
                      ${preset.foilHex}88 38%,
                      transparent 76%
                    )`,
                  }}
                />
              </>
            )}
          </div>
        ) : (
          <div className="size-28 rounded-2xl bg-gray-100 dark:bg-white/10 flex items-center justify-center text-3xl">
            🏆
          </div>
        )}
      </div>

      {/* Sarlavha */}
      <p
        className={cn(
          'text-[14px] sm:text-[15px] font-bold leading-snug px-1 text-center line-clamp-1',
          unlocked ? 'text-gray-900 dark:text-white' : 'text-gray-400 font-medium',
        )}
      >
        {tt(a.titleKey)}
      </p>

      {/* Holat: Erishildi (ko'k checkmark) yoki Qulf (kulrang qulf + progress) */}
      <div className="mt-1 flex items-center justify-center gap-1 text-[12px] font-semibold">
        {unlocked ? (
          <>
            <CheckCircle2 size={13} fill="#0066FF" className="text-white" />
            <span className="text-[#0066FF]">{tt('achStatusAchieved')}</span>
          </>
        ) : (
          <>
            <Lock size={12} className="text-gray-400" />
            <span className="text-gray-400 tabular-nums">
              {cur} / {a.target}
            </span>
          </>
        )}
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

          {/* ── 2-USTUNLI KATTA NISHONLAR PANJARASI (Taphey Style) ── */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 p-1">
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
