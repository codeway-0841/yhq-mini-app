import crypto from 'node:crypto'
import { config } from '../../config'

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
  videoProvider: 'bunny' | 'cloudflare' | 'r2' | null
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
