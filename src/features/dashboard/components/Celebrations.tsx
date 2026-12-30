import { memo } from 'react'
import { BrilliantStreakModal } from '../../../shared/components/BrilliantStreakModal'

// ══ Streak MILESTONE sahna — 7/14/30/60/100 kunga yetganda to'liq ekran ═════
export const MILESTONES = [7, 14, 30, 60, 100] as const

export function milestoneSeen(subjectId: string): number[] {
  try { return JSON.parse(localStorage.getItem(`yhq-milestones-${subjectId}`) ?? '[]') } catch { return [] }
}
export function milestoneMark(subjectId: string, m: number): void {
  const seen = milestoneSeen(subjectId)
  if (!seen.includes(m)) localStorage.setItem(`yhq-milestones-${subjectId}`, JSON.stringify([...seen, m]))
}

export const MilestoneScene = memo(function MilestoneScene({ streak, onClose }: {
  streak: number; lang?: 'uz' | 'ru'; onClose: () => void
}) {
  return <BrilliantStreakModal streak={streak} onClose={onClose} />
})
