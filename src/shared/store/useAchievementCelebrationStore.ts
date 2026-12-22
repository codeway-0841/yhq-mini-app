import { create } from 'zustand'
import type { AchievementDef } from '../config/achievements'

interface AchievementCelebrationState {
  unlockedQueue: AchievementDef[]
  currentCelebration: AchievementDef | null
  /** DetailSheet'dan "Tantanani ko'rish" bosilganda true — soxta tanga/XP qo'shmaslik uchun */
  isPreviewCelebration: boolean
  inspectBadge: AchievementDef | null
  inspectBadgeStatsProgress?: { current: number; target: number; unlocked: boolean }

  /** Yangi yutuq(lar) ochilganda tantanani navbatga qo'shish */
  triggerCelebration: (
    badges: AchievementDef | AchievementDef[],
    options?: { preview?: boolean },
  ) => void
  /** Joriy tantanani yopish yoki navbatdagi yutuqqa o'tish */
  dismissCurrent: () => void
  /** Profil yoki ro'yxatdan badgeni to'liq ko'rish sheet'ini ochish */
  openDetailSheet: (
    badge: AchievementDef,
    progress?: { current: number; target: number; unlocked: boolean },
  ) => void
  /** Detail sheetni yopish */
  closeDetailSheet: () => void
  /** Akkaunt almashganda barcha navbat va ochiq modallarni tozalash */
  resetAccount: () => void
}

export const useAchievementCelebrationStore = create<AchievementCelebrationState>((set, get) => ({
  unlockedQueue: [],
  currentCelebration: null,
  isPreviewCelebration: false,
  inspectBadge: null,
  inspectBadgeStatsProgress: undefined,

  triggerCelebration: (input, options) => {
    const badges = Array.isArray(input) ? input : [input]
    if (badges.length === 0) return

    if (options?.preview) {
      set({
        unlockedQueue: [],
        currentCelebration: badges[0],
        isPreviewCelebration: true,
      })
      return
    }

    set((state) => {
      const nextQueue = [...state.unlockedQueue, ...badges]
      if (!state.currentCelebration || state.isPreviewCelebration) {
        return {
          unlockedQueue: nextQueue.slice(1),
          currentCelebration: nextQueue[0],
          isPreviewCelebration: false,
        }
      }
      return { unlockedQueue: nextQueue }
    })
  },

  dismissCurrent: () => {
    const { unlockedQueue } = get()
    if (unlockedQueue.length > 0) {
      set({
        currentCelebration: unlockedQueue[0],
        unlockedQueue: unlockedQueue.slice(1),
        isPreviewCelebration: false,
      })
    } else {
      set({
        currentCelebration: null,
        unlockedQueue: [],
        isPreviewCelebration: false,
      })
    }
  },

  openDetailSheet: (badge, progress) => {
    set({
      inspectBadge: badge,
      inspectBadgeStatsProgress: progress,
    })
  },

  closeDetailSheet: () => {
    set({
      inspectBadge: null,
      inspectBadgeStatsProgress: undefined,
    })
  },

  resetAccount: () => {
    set({
      unlockedQueue: [],
      currentCelebration: null,
      isPreviewCelebration: false,
      inspectBadge: null,
      inspectBadgeStatsProgress: undefined,
    })
  },
}))
