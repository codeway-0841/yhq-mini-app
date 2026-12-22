import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { VideoLessonPlayer } from '../../../src/features/courses'

describe('VideoLessonPlayer', () => {
  it('renders mobile video player with speed toggle and UZ/RU aria labels', () => {
    const { getByRole, getByTestId, container } = render(
      <VideoLessonPlayer
        hlsUrl="https://vz-demo.b-cdn.net/v1/playlist.m3u8?token=abc"
        title="1-dars: Chorrahalar"
        watermarkText="KIVVI · 999999999"
        lang="uz"
      />,
    )

    const video = container.querySelector('video')
    expect(video).toBeTruthy()
    expect(video).toHaveAttribute('playsinline')
    expect(video).toHaveAttribute('controlslist', 'nodownload')
    expect(getByTestId('video-watermark')).toHaveTextContent('KIVVI · 999999999')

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
})
