/**
 * Streak milestone sahnasi qachon ko'rinishi — `yhq-milestones-<subject>` yozuvi mantig'i.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useCelebrations } from '../../../src/features/dashboard/hooks/useCelebrations'

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers()
})

describe('useCelebrations — streak milestones', () => {
  it('7-kunlik seriyaga yetganda milestone sahnasi ochiladi va qayta ko\'rsatilmaydi', () => {
    const { result, rerender } = renderHook(
      ({ streak }) => useCelebrations(streak, 'yhq'),
      { initialProps: { streak: 7 } },
    )

    act(() => { vi.advanceTimersByTime(700) })
    expect(result.current.milestone).toBe(7)

    act(() => { result.current.closeMilestone() })
    expect(result.current.milestone).toBeNull()

    rerender({ streak: 7 })
    act(() => { vi.advanceTimersByTime(700) })
    expect(result.current.milestone).toBeNull()
  })

  it('milestone bo\'lmagan kunda sahna chiqmaydi', () => {
    const { result } = renderHook(() => useCelebrations(5, 'yhq'))

    act(() => { vi.advanceTimersByTime(1000) })
    expect(result.current.milestone).toBeNull()
  })
})
