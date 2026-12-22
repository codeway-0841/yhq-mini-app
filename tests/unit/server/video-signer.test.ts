import { describe, it, expect } from 'vitest'
import { signBunnyHlsUrl, buildLessonPlayback } from '../../../server/modules/courses/video-signer'

describe('video-signer (Bunny Stream HLS token auth)', () => {
  it('generates deterministic signed Bunny HLS URL with token, token_path, and expires', () => {
    const res = signBunnyHlsUrl({
      cdnHost: 'https://vz-demo.b-cdn.net/',
      tokenKey: 'super-secret-bunny-key',
      videoId: 'abc-123-guid',
      expiresAtSec: 1_800_000_000,
    })

    expect(res.hlsUrl).toContain('https://vz-demo.b-cdn.net/abc-123-guid/playlist.m3u8?')
    expect(res.hlsUrl).toContain('token_path=%2Fabc-123-guid%2F')
    expect(res.hlsUrl).toContain('expires=1800000000')
    expect(res.hlsUrl).toMatch(/token=[A-Za-z0-9_-]{43}&/)
    expect(res.expiresAt).toBe(new Date(1_800_000_000 * 1000).toISOString())
  })

  it('fails closed (returns null) when provider or videoId is missing, blank, or unconfigured', () => {
    expect(buildLessonPlayback({ videoProvider: null, videoProviderId: 'abc' })).toBeNull()
    expect(buildLessonPlayback({ videoProvider: 'bunny', videoProviderId: null })).toBeNull()
    expect(buildLessonPlayback({ videoProvider: 'bunny', videoProviderId: '   ///  ' })).toBeNull()
    expect(buildLessonPlayback({ videoProvider: 'cloudflare', videoProviderId: 'abc' })).toBeNull()
    expect(() =>
      signBunnyHlsUrl({ cdnHost: 'vz.b-cdn.net', tokenKey: 'k', videoId: '///', expiresAtSec: 1_800_000_000 }),
    ).toThrow()
  })
})
