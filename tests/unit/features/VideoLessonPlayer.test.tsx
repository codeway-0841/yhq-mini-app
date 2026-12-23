import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { VideoLessonPlayer } from '../../../src/features/courses'

describe('VideoLessonPlayer (KIVVI Studio Cinema Player)', () => {
  it('renders custom KIVVI controls, speed toggle, +/-10s skip, and watermark during playback', () => {
    const { getByRole, getByTestId, queryByTestId, container } = render(
      <VideoLessonPlayer
        hlsUrl="https://vz-demo.b-cdn.net/v1/playlist.m3u8?token=abc"
        title="1-dars: Chorrahalar"
        watermarkText="KIVVI · 999999999"
        lang="uz"
      />,
    )

    const video = container.querySelector('video')
    expect(video).toBeTruthy()
    expect(video).not.toHaveAttribute('controls')
    expect(video).toHaveAttribute('playsinline')
    expect(video).toHaveAttribute('controlslist', 'nodownload')

    // Watermark stays hidden before playback so poster stays clean
    expect(queryByTestId('video-watermark')).toBeNull()

    // Start playback
    fireEvent.playing(video!)
    expect(getByTestId('video-watermark')).toHaveTextContent('KIVVI · 999999999')

    expect(getByRole('button', { name: /10 soniya orqaga/i })).toBeTruthy()
    expect(getByRole('button', { name: /10 soniya oldinga/i })).toBeTruthy()

    const speedBtn = getByRole('button', { name: /Ijro tezligi 1x/i })
    fireEvent.click(speedBtn)
    expect(speedBtn.textContent).toBe('1.25x')
  })

  it('seeks to initialWatchedSec on loadedmetadata and reports completion on ended', () => {
    const onProgress = vi.fn()
    const { container } = render(
      <VideoLessonPlayer
        hlsUrl="https://vz-demo.b-cdn.net/v1/playlist.m3u8?token=abc"
        title="2-dars"
        initialWatchedSec={95}
        onProgress={onProgress}
      />,
    )

    const video = container.querySelector('video')!
    Object.defineProperty(video, 'duration', { value: 300, configurable: true })
    fireEvent.loadedMetadata(video)
    expect(video.currentTime).toBe(95)

    video.currentTime = 300
    fireEvent.ended(video)
    expect(onProgress).toHaveBeenCalledWith(300, true)
  })

  it('lazy-mounts chromeless shielded YouTube stream on click under KIVVI studio controls', () => {
    const { getByTestId, getByRole, container } = render(
      <VideoLessonPlayer
        hlsUrl="https://www.youtube.com/embed/zsCGS-Yzjnw?playsinline=1&rel=0&modestbranding=1"
        title="YouTube video dars"
        initialWatchedSec={45}
        watermarkText="KIVVI · 12345"
        lang="uz"
      />,
    )

    // Pre-play facade: iframe is NOT mounted yet so poster + play trigger never get occluded
    expect(container.querySelector('iframe')).toBeNull()

    // Click main play trigger to lazily mount chromeless autoplay iframe + activate controls/watermark
    fireEvent.click(getByRole('button', { name: /Videoni boshlash/i }))

    const iframe = container.querySelector('iframe')
    expect(iframe).toBeTruthy()
    expect(iframe?.className).toContain('pointer-events-none')
    expect(iframe?.getAttribute('src')).toContain('controls=0')
    expect(iframe?.getAttribute('src')).toContain('enablejsapi=1')
    expect(iframe?.getAttribute('src')).toContain('autoplay=1')
    expect(iframe?.getAttribute('src')).toContain('start=45')
    expect(getByTestId('video-watermark')).toHaveTextContent('KIVVI · 12345')
    expect(getByRole('button', { name: /Ijro tezligi 1x/i })).toBeTruthy()
  })
})
