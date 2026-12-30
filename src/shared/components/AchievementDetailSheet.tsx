import { useCallback } from 'react'
import { Forward, CheckCircle2, Lock, Award } from 'lucide-react'
import { useAchievementCelebrationStore } from '../store/useAchievementCelebrationStore'
import { useAppStore } from '../store/useAppStore'
import { useT } from '../i18n'
import { shareUrl } from '../../platform/telegram'
import { config } from '../config'
import { getFoilPreset } from '../config/achievement-foil'
import { cn } from '../lib/cn'
import { MilestonePlaque3D } from './MilestonePlaque3D'
import { CoinIcon } from './CoinIcon'
import ModalShell from './ModalShell'
import { Button } from './ui/button'

export default function AchievementDetailSheet() {
  const badge = useAchievementCelebrationStore((s) => s.inspectBadge)
  const progress = useAchievementCelebrationStore((s) => s.inspectBadgeStatsProgress)
  const closeDetailSheet = useAchievementCelebrationStore((s) => s.closeDetailSheet)

  const lang = useAppStore((s) => s.settings.language)
  const tt = useT(lang)

  const isUnlocked = progress ? progress.unlocked : true

  const handleShare = useCallback(() => {
    if (!badge || !isUnlocked) return
    const uid = useAppStore.getState().user?.id ?? '0'
    const title = tt(badge.titleKey)
    const text = tt('achShareText').replace('{title}', title)
    const link = `https://t.me/${config.botUsername}?start=ref_${uid}`
    shareUrl(link, text)
  }, [badge, isUnlocked, tt])

  if (!badge) return null
  if (typeof document === 'undefined') return null

  const currentVal = progress ? Math.min(progress.current, progress.target) : badge.target
  const targetVal = progress ? progress.target : badge.target
  const pct = targetVal > 0 ? Math.min(100, Math.round((currentVal / targetVal) * 100)) : (isUnlocked ? 100 : 0)
  const remaining = Math.max(0, targetVal - currentVal)
  const preset = getFoilPreset(badge.tier, isUnlocked)
  const tierLabel = lang === 'ru' ? preset.label.ru : preset.label.uz

  return (
    <ModalShell
      title={tt('achMilestoneTitle')}
      showHeader
      onClose={closeDetailSheet}
      labelId="milestone-detail-title"
      closeLabel={tt('close')}
      zIndex={70}
      backdropClassName="bg-black/45 dark:bg-black/75 backdrop-blur-sm"
      headerRight={
        isUnlocked ? (
          <button
            type="button"
            onClick={handleShare}
            aria-label={tt('achShareBadge')}
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-pfg hover:opacity-80 active:scale-90 transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary"
          >
            <Forward size={18} strokeWidth={2.2} fill="currentColor" />
          </button>
        ) : undefined
      }
    >
      {/* ── BODY CONTENT (Ixcham yuqori oraliq — nishon pastga osilib qolmaydi) ── */}
      <div className="relative z-10 flex flex-col items-center pb-3 text-center">
        {/* ── 3D FLOATING ROTATABLE BADGE + WebGL PBR Gold Foil ── */}
        <MilestonePlaque3D
          achievement={badge}
          unlocked={isUnlocked}
          progress={{ current: currentVal, target: targetVal, unlocked: isUnlocked }}
        />

        {/* Status + Tier Pill Row */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          <div
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors duration-300',
              isUnlocked
                ? 'bg-[rgb(var(--p-primary-rgb)/0.12)] text-pprimary border border-[rgb(var(--p-primary-rgb)/0.25)]'
                : 'bg-pcard text-pmuted',
            )}
          >
            {isUnlocked ? (
              <>
                <CheckCircle2 size={13} />
                <span>{tt('achStatusAchieved')}</span>
              </>
            ) : (
              <>
                <Lock size={13} />
                <span>{tt('achStatusLocked')} ({pct}%)</span>
              </>
            )}
          </div>

          {isUnlocked && (
            <span
              className="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-extrabold tracking-wider bg-pcard"
              style={{ color: preset.foilHex }}
            >
              {tierLabel}
            </span>
          )}
        </div>

        {/* Big Bold Milestone Title */}
        <h2 className="font-display text-[24px] sm:text-[26px] font-bold text-pfg tracking-tight mt-2.5 leading-snug px-3">
          {tt(badge.titleKey)}
        </h2>

        {/* Reward Subtitle */}
        <p className="mt-1 inline-flex flex-wrap items-center justify-center gap-3 text-[15px] font-semibold text-pprimary sm:text-[16px]">
          <span className="tabular-nums">+{badge.reward.xp} XP</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            +{badge.reward.coins}
            <CoinIcon size={17} />
          </span>
        </p>

        {/* Description — milestone sarlavhani takrorlamasligi uchun faqat maxsus nishonlarda */}
        {badge.category !== 'milestone' && (
          <p className="text-[14px] text-pmuted max-w-[320px] mt-1.5 leading-snug px-4">
            {tt(badge.descKey)}
          </p>
        )}

        {/* ── PROGRESS (qulflangan) yoki IXCHAM NOYOBLIK (ochilgan) ── */}
        {isUnlocked ? (
          <div className="mt-4 w-full max-w-[370px] rounded-2xl bg-pcard px-4 py-3 flex items-center justify-between text-[13px] text-pmuted">
            <span className="font-semibold">{tt('achRarity')}</span>
            <span className="tabular-nums font-semibold text-pfg">
              {tt('achRarityDesc').replace('{pct}', String(badge.rarityPercent))}
            </span>
          </div>
        ) : (
          <div className="mt-4 w-full max-w-[370px] rounded-3xl bg-pcard p-4 sm:p-5 text-left">
            <div className="flex items-center justify-between text-[14.5px] font-bold text-pfg">
              <span>{tt('achMilestoneReached')}</span>
              <span className="tabular-nums">{pct}%</span>
            </div>

            <div className="h-2 w-full bg-pline rounded-full mt-3 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 bg-pprimary"
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="mt-2.5 flex items-center justify-between text-[12px] text-pmuted">
              {remaining > 0 ? (
                <span className="font-semibold text-pprimary">
                  {tt('achRemainingToUnlock').replace('{count}', String(remaining))}
                </span>
              ) : (
                <span className="font-semibold">{tt('achRarity')}</span>
              )}
              <span className="tabular-nums">
                {tt('achRarityDesc').replace('{pct}', String(badge.rarityPercent))}
              </span>
            </div>
          </div>
        )}

        {/* ── Tantanani ko'rish (FAQAT ochilgan nishonlarda va preview=true rejimida!) ── */}
        {isUnlocked && (
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              closeDetailSheet()
              useAchievementCelebrationStore.getState().triggerCelebration(badge, { preview: true })
            }}
            className="mt-4"
          >
            <Award size={16} className="text-pwarning" />
            <span>{tt('achViewCelebration')}</span>
          </Button>
        )}
      </div>
    </ModalShell>
  )
}
