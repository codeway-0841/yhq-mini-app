import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, cleanup } from '@testing-library/react'
import { ProfileRedMatrixHalo } from '../../../src/features/profile/components/ProfileRedMatrixHalo'
import { useAppStore } from '../../../src/shared/store/useAppStore'

describe('ProfileRedMatrixHalo', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('animatsiyali qizil katakli canvasni chizadi va unmountda tozalaydi', () => {
    const fillRect = vi.fn()
    const clearRect = vi.fn()
    const setTransform = vi.fn()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      fillRect,
      clearRect,
      setTransform,
      fillStyle: '',
    } as unknown as CanvasRenderingContext2D)

    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame')
    useAppStore.getState().updateSettings({ noAnimation: false })

    const { getByTestId, unmount } = render(<ProfileRedMatrixHalo />)
    const canvas = getByTestId('profile-red-matrix-halo')
    expect(canvas).toHaveAttribute('aria-hidden', 'true')
    expect(clearRect).toHaveBeenCalled()
    expect(fillRect.mock.calls.length).toBeGreaterThan(100)

    unmount()
    expect(cancelSpy).toHaveBeenCalled()
  })

  it('noAnimation yoqilganda rAF ishga tushirmaydi, faqat statik kadr chizadi', () => {
    const fillRect = vi.fn()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      fillRect,
      clearRect: vi.fn(),
      setTransform: vi.fn(),
      fillStyle: '',
    } as unknown as CanvasRenderingContext2D)
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame')

    useAppStore.getState().updateSettings({ noAnimation: true })
    render(<ProfileRedMatrixHalo />)

    expect(fillRect.mock.calls.length).toBeGreaterThan(100)
    expect(rafSpy).not.toHaveBeenCalled()
    useAppStore.getState().updateSettings({ noAnimation: false })
  })

  it('barcha 6 ta animatsiya rejimida nuqtalarni xatosiz chizadi', () => {
    const fillRect = vi.fn()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      fillRect,
      clearRect: vi.fn(),
      setTransform: vi.fn(),
      fillStyle: '',
    } as unknown as CanvasRenderingContext2D)
    useAppStore.getState().updateSettings({ noAnimation: true })

    for (const anim of ['ripple', 'breathe', 'orbit', 'stars', 'spiral', 'wave'] as const) {
      fillRect.mockClear()
      const { getByTestId, unmount } = render(<ProfileRedMatrixHalo animId={anim} />)
      expect(getByTestId('profile-red-matrix-halo')).toHaveAttribute('data-anim', anim)
      expect(fillRect.mock.calls.length).toBeGreaterThan(100)
      unmount()
    }
    useAppStore.getState().updateSettings({ noAnimation: false })
  })
})
