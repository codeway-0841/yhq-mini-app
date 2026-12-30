import { describe, it, expect, vi, beforeEach } from 'vitest'
import { api } from '../../../src/shared/api'
import {
  fetchLearningSummary,
  peekLearningSummary,
  fetchDailyBestStreak,
  peekDailyBestStreak,
  fetchCoursesPreview,
  peekCoursesPreview,
  invalidateDashboardCaches,
} from '../../../src/shared/lib/dashboard-cache'
import { resetAccountState } from '../../../src/shared/store/account'

describe('dashboard-cache persistent SWR + account reset', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
    invalidateDashboardCaches()
  })

  it('learningSummary ni keshlaydi va resetAccountState da atomik tozalaydi', async () => {
    const spy = vi.spyOn(api, 'getLearningSummary').mockResolvedValue({
      subjectId: 'rus_tili',
      totalQuestions: 1530,
      answered: 54,
      mastered: 54,
      unresolvedMistakes: 0,
      dueNow: 0,
      readinessPercent: 4,
    })

    expect(peekLearningSummary('rus_tili')).toBeNull()
    const first = await fetchLearningSummary('rus_tili')
    expect(first.mastered).toBe(54)
    expect(peekLearningSummary('rus_tili')?.mastered).toBe(54)

    // TTL ichida ikkinchi chaqiruv tarmoqqa chiqmaydi
    await fetchLearningSummary('rus_tili')
    expect(spy).toHaveBeenCalledTimes(1)

    // Akkaunt almashganda ham RAM, ham localStorage tozalanadi
    resetAccountState()
    expect(peekLearningSummary('rus_tili')).toBeNull()
    expect(localStorage.getItem('yhq-cache:learning-summary:rus_tili')).toBeNull()
  })

  it('dailyBestStreak va coursesPreview ni 0ms peek bilan beradi va reset da tozalaydi', async () => {
    vi.spyOn(api, 'getDailyHistory').mockResolvedValue({
      dailyStreak: 4,
      bestStreak: 6,
      rows: [],
    } as never)
    vi.spyOn(api, 'getCourses').mockResolvedValue([
      { id: 1, slug: 'math', titleUz: 'Matematika', titleRu: 'Математика', coverUrl: null } as never,
    ])
    vi.spyOn(api, 'getMyCourses').mockResolvedValue(null as never)

    const best = await fetchDailyBestStreak('u1', '2026-12-30', 'rus_tili')
    expect(best).toBe(6)
    expect(peekDailyBestStreak('u1')).toBe(6)

    const coursesSnap = await fetchCoursesPreview('rus_tili')
    expect(coursesSnap.courses).toHaveLength(1)
    expect(peekCoursesPreview('rus_tili')?.courses).toHaveLength(1)

    resetAccountState()
    expect(peekDailyBestStreak('u1')).toBe(0)
    expect(peekCoursesPreview('rus_tili')).toBeNull()
  })
})
