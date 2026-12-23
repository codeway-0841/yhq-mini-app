import crypto from 'node:crypto'
import { config } from '../../config'
import type { CourseVideoProvider } from '../../schema'

const YT_ID_RE = /^[A-Za-z0-9_-]{11}$/

/**
 * YouTube URL yoki 11 belgili ID'dan toza video ID ajratib oladi.
 * Qo'llab-quvvatlanadi: `zsCGS-Yzjnw`, `https://youtu.be/zsCGS-Yzjnw`,
 * `https://www.youtube.com/watch?v=zsCGS-Yzjnw`, `/embed/...`, `/shorts/...`, `/live/...`.
 */
export function extractYouTubeVideoId(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (YT_ID_RE.test(trimmed)) return trimmed

  try {
    const url = new URL(trimmed)
    const host = url.hostname.replace(/^www\./i, '').toLowerCase()
    if (host === 'youtu.be') {
      const seg = url.pathname.split('/').filter(Boolean)[0] ?? ''
      return YT_ID_RE.test(seg) ? seg : null
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const v = url.searchParams.get('v')
      if (v && YT_ID_RE.test(v)) return v
      const parts = url.pathname.split('/').filter(Boolean)
      if (parts.length >= 2 && ['embed', 'shorts', 'live', 'v'].includes(parts[0]!)) {
        const id = parts[1]!
        return YT_ID_RE.test(id) ? id : null
      }
    }
  } catch {
    return null
  }
  return null
}

export interface SignedPlayback {
  hlsUrl: string
  expiresAt: string
}

export interface BunnySignParams {
  cdnHost: string
  tokenKey: string
  videoId: string
  expiresAtSec: number
}

/**
 * Bunny Stream CDN Token Authentication (SHA-256 base64url).
 * Path: /<videoId>/playlist.m3u8 (directory-level token_path bilan barcha segmentlar ochiladi).
 */
export function signBunnyHlsUrl(params: BunnySignParams): SignedPlayback {
  const cleanHost = params.cdnHost.trim().replace(/^https?:\/\//, '').replace(/\/+$/, '')
  const cleanId = params.videoId.trim().replace(/^\/+|\/+$/g, '')
  if (!cleanHost || !cleanId || !params.tokenKey.trim()) {
    throw new Error('Invalid Bunny Stream signing parameters')
  }
  const tokenPath = `/${cleanId}/`
  const playlistPath = `/${cleanId}/playlist.m3u8`

  const hashableBase = `${params.tokenKey}${tokenPath}${params.expiresAtSec}token_path=${tokenPath}`
  const token = crypto
    .createHash('sha256')
    .update(hashableBase)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

  const hlsUrl =
    `https://${cleanHost}${playlistPath}` +
    `?token=${token}&token_path=${encodeURIComponent(tokenPath)}&expires=${params.expiresAtSec}`

  return {
    hlsUrl,
    expiresAt: new Date(params.expiresAtSec * 1000).toISOString(),
  }
}

/**
 * Fail-closed playback builder: provider sozlanmagan yoki videoId bo'sh bo'lsa null qaytaradi.
 * Xom `videoProviderId` hech qachon alohida maydon sifatida client'ga chiqarilmaydi.
 */
export function buildLessonPlayback(input: {
  videoProvider: CourseVideoProvider | null
  videoProviderId: string | null
  nowSec?: number
}): SignedPlayback | null {
  if (!input.videoProvider || !input.videoProviderId) return null

  const nowSec = input.nowSec ?? Math.floor(Date.now() / 1000)
  const expiresAtSec = nowSec + config.video.tokenTtlSeconds

  if (input.videoProvider === 'bunny') {
    const cleanId = input.videoProviderId.trim().replace(/^\/+|\/+$/g, '')
    if (!config.video.isBunnyConfigured || !cleanId) return null
    return signBunnyHlsUrl({
      cdnHost: config.video.bunnyCdnHost,
      tokenKey: config.video.bunnyTokenKey,
      videoId: cleanId,
      expiresAtSec,
    })
  }

  if (input.videoProvider === 'youtube') {
    const ytId = extractYouTubeVideoId(input.videoProviderId)
    if (!ytId) return null
    return {
      hlsUrl: `https://www.youtube.com/embed/${ytId}?playsinline=1&rel=0&modestbranding=1`,
      expiresAt: new Date(expiresAtSec * 1000).toISOString(),
    }
  }

  if (input.videoProvider === 'r2') {
    const cleanKey = input.videoProviderId.trim().replace(/^\/+/, '')
    const publicBase = config.r2.publicUrl?.trim().replace(/\/+$/, '')
    if (!publicBase || !cleanKey || cleanKey.includes('..')) return null
    return {
      hlsUrl: `${publicBase}/${cleanKey}`,
      expiresAt: new Date(expiresAtSec * 1000).toISOString(),
    }
  }

  return null
}
