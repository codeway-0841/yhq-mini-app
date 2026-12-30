import { useEffect, useState } from 'react'
import { MILESTONES, milestoneSeen, milestoneMark } from '../components/Celebrations'

/**
 * Streak milestone nishonlashlari — localStorage'da "ko'rilgan"lar
 * belgilanadi, har bir rekordda bir marta ochiladi.
 */
export function useCelebrations(dailyStreak: number, subjectId: string) {
  const [milestone, setMilestone] = useState<number | null>(null)

  // Streak MILESTONE — birinchi marta yetganda to'liq ekranli nishonlash
  useEffect(() => {
    const hit = MILESTONES.find((m) => m === dailyStreak)
    if (hit && !milestoneSeen(subjectId).includes(hit)) {
      milestoneMark(subjectId, hit)
      const t = setTimeout(() => setMilestone(hit), 600)
      return () => clearTimeout(t)
    }
  }, [dailyStreak, subjectId])

  return {
    milestone,
    closeMilestone: () => setMilestone(null),
    /** Long-press demo: 7-kun sahna PREVIEW (production'da yashirin funksiya) */
    previewMilestone: setMilestone,
  }
}
