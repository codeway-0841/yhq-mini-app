import { useEffect, useState, useCallback } from 'react'
import DialogOverlay from './DialogOverlay'
import { CheckCircle2, ArrowRight } from 'lucide-react'
import { useAchievementCelebrationStore } from '../store/useAchievementCelebrationStore'
import { useAppStore } from '../store/useAppStore'
import { useDailyStore } from '../store/useDailyStore'
import { getFoilPreset } from '../config/achievement-foil'
import { useT } from '../i18n'
import { playSound } from '../lib/sounds'
import { haptics } from '../../platform/haptics'
import { Button } from './ui/button'
import { CoinIcon } from './CoinIcon'
import { MilestonePlaque3D } from './MilestonePlaque3D'

export default function AchievementCelebrationModal() {
  const currentBadge = useAchievementCelebrationStore((s) => s.currentCelebration)
  const unlockedQueue = useAchievementCelebrationStore((s) => s.unlockedQueue)
  const isPreview = useAchievementCelebrationStore((s) => s.isPreviewCelebration)
  const dismissCurrent = useAchievementCelebrationStore((s) => s.dismissCurrent)
  const streakModalOpen = useDailyStore((s) => s.celebrationStreak !== null)
  const lang = useAppStore((s) => s.settings.language)
  const tt = useT(lang)

  const [isClaiming, setIsClaiming] = useState(false)

  // Fanfare and haptic vibration on open
  useEffect(() => {
    if (!currentBadge || streakModalOpen) return
    playSound('achievement')
    haptics.achievement()
  }, [currentBadge, streakModalOpen])

  const handleAction = useCallback(() => {
    if (!currentBadge || isClaiming) return

    // Preview rejimida ("Tantanani ko'rish") soxta tanga/XP qo'shilmaydi!
    if (isPreview) {
      haptics.selection()
      dismissCurrent()
      return
    }

    setIsClaiming(true)
    playSound('coins')
    haptics.success()

    const reward = currentBadge.reward
    useAppStore.setState((s) => ({
      coins: Math.max(0, s.coins + (reward?.coins ?? 0)),
      xp: Math.max(0, s.xp + (reward?.xp ?? 0)),
    }))

    setTimeout(() => {
      setIsClaiming(false)
      dismissCurrent()
    }, 280)
  }, [currentBadge, isClaiming, isPreview, dismissCurrent])

  if (!currentBadge || streakModalOpen) return null
  if (typeof document === 'undefined') return null

  const totalCount = unlockedQueue.length + 1
  const preset = getFoilPreset(currentBadge.tier, true)
  const tierLabel = lang === 'ru' ? preset.label.ru : preset.label.uz

  return (
    <DialogOverlay
      onClose={dismissCurrent}
      labelId="milestone-modal-title"
      position="bottom"
      swipeToDismiss
      zIndex={80}
      className="!p-0"
      backdropClassName="bg-black/45 dark:bg-black/75 backdrop-blur-sm"
    >
      {/* ── Milestone Sheet (No-shaffof semantik fon, Brilliant 1:1 CTA) ── */}
      <div
        key={currentBadge.id}
        className="relative w-full sm:max-w-[440px] mx-auto rounded-t-[32px] sm:rounded-t-[36px] rounded-b-none bg-psurface text-pfg shadow-2xl overflow-y-auto overflow-x-hidden max-h-[calc(100dvh-max(var(--safe-top,0px),24px))] flex flex-col overscroll-contain transition-colors"
        style={{ '--ach-aurora-color': preset.foilHex } as React.CSSProperties}
      >
        {/* ── Videodagi (00:03.3–00:04.2) tepadan pastga silliq tushuvchi yumshoq aurora to'lqini ── */}
        <span aria-hidden="true" className="ach-aurora-ambient pointer-events-none" />
        <span aria-hidden="true" className="ach-aurora-sweep pointer-events-none" />
        {/* ── TOP HEADER ── */}
        <div
          data-floating-controls
          className="pointer-events-none sticky top-[0px] /* safe-top: sheet header */ z-30 w-full shrink-0 bg-transparent pt-3 pb-1 px-4"
        >
          {/* Top Sheet Grab Handle */}
          <div data-drag-handle className="pointer-events-auto flex justify-center py-1 cursor-grab active:cursor-grabbing touch-none select-none">
            <div data-drag-handle className="w-10 h-1 rounded-full bg-plineStrong mt-0.5 mb-1" />
          </div>

          <div className="flex items-center justify-between">
            <span id="milestone-modal-title" className="sr-only">
              {tt('achMilestoneTitle')}
            </span>
          </div>
          <button
            type="button"
            onClick={dismissCurrent}
            aria-label={tt('close')}
            className="sr-only"
          >
            {tt('close')}
          </button>
        </div>

        {/* ── SCROLLABLE BODY CONTENT ── */}
        <div className="relative z-10 px-5 pt-1 pb-8 flex flex-col items-center text-center">
          {/* ── 3D FLOATING ROTATABLE BADGE (Hero Entrance + Gold Foil) ── */}
          <div className="ach-plaque-pop w-full">
            <MilestonePlaque3D
              achievement={currentBadge}
              unlocked={true}
            />
          </div>

          {/* Status + Tier Pill Row */}
          <div className="ach-stagger-1 mt-2 flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold bg-[rgb(var(--p-primary-rgb)/0.12)] text-pprimary border border-[rgb(var(--p-primary-rgb)/0.25)]">
              <CheckCircle2 size={13} />
              <span>{tt('achStatusAchieved')}</span>
            </div>

            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-extrabold tracking-wider bg-pcard"
              style={{ color: preset.foilHex }}
            >
              {tierLabel}
            </span>
          </div>

          {/* Big Bold Milestone Title */}
          <h2 className="ach-stagger-2 font-display text-[24px] sm:text-[26px] font-bold text-pfg tracking-tight mt-2.5 leading-snug px-3">
            {tt(currentBadge.titleKey)}
          </h2>

          {/* Reward Subtitle */}
          <p className="ach-stagger-2 mt-1 inline-flex flex-wrap items-center justify-center gap-1.5 text-[15px] font-semibold text-pprimary sm:text-[16px]">
            <span className="tabular-nums">+{currentBadge.reward.xp} XP · +{currentBadge.reward.coins}</span>
            <CoinIcon size={17} />
          </p>

          {/* Description — milestone sarlavhani takrorlamasligi uchun faqat maxsus nishonlarda */}
          {currentBadge.category !== 'milestone' && (
            <p className="ach-stagger-2 text-[14px] text-pmuted max-w-[320px] mt-1.5 leading-snug px-4">
              {tt(currentBadge.descKey)}
            </p>
          )}

          {/* Brilliant 1:1 Primary CTA Button */}
          <div className="ach-stagger-3 mt-6 w-full max-w-[370px] flex flex-col gap-2">
            <Button
              type="button"
              variant={isPreview ? 'secondary' : 'primary'}
              block
              size="lg"
              onClick={handleAction}
              disabled={isClaiming}
              loading={isClaiming}
              className="h-14 font-black text-[16px] tracking-wide"
            >
              <span>{isPreview ? tt('close') : tt('achClaimReward')}</span>
              {!isPreview && totalCount > 1 && (
                <span className="ml-1 text-xs opacity-90 flex items-center gap-0.5">
                  <ArrowRight size={13} />
                  (1/{totalCount})
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>
    </DialogOverlay>
  )
}
