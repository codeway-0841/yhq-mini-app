import { useCallback, useEffect, useRef, useState } from 'react'
import { Loader2, Maximize, Minimize, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX } from 'lucide-react'

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2] as const
type PlaybackSpeed = typeof SPEED_OPTIONS[number]
const YOUTUBE_EMBED_RE = /^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/([A-Za-z0-9_-]{11})/i

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00'
  const total = Math.floor(sec)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}

function buildChromelessYouTubeSrc(embedUrl: string, startSec: number, autoplay = false): string {
  try {
    const u = new URL(embedUrl)
    u.searchParams.set('enablejsapi', '1')
    u.searchParams.set('controls', '0')
    u.searchParams.set('rel', '0')
    u.searchParams.set('modestbranding', '1')
    u.searchParams.set('iv_load_policy', '3')
    u.searchParams.set('playsinline', '1')
    u.searchParams.set('fs', '0')
    u.searchParams.set('disablekb', '1')
    if (autoplay) u.searchParams.set('autoplay', '1')
    if (startSec > 5) {
      u.searchParams.set('start', String(Math.floor(startSec)))
    }
    if (typeof window !== 'undefined' && window.location.origin.startsWith('http')) {
      u.searchParams.set('origin', window.location.origin)
    }
    return u.toString()
  } catch {
    return embedUrl
  }
}

export interface VideoLessonPlayerProps {
  /** Signed HLS (.m3u8), MP4, or YouTube embed URL from backend */
  hlsUrl: string
  /** Video title for accessibility */
  title: string
  /** Last watched timestamp for resume */
  initialWatchedSec?: number
  /** Fallback duration in seconds before metadata loads */
  fallbackDurationSec?: number
  /** Optional poster image URL */
  posterUrl?: string
  /** Dynamic anti-piracy watermark (visible only during playback) */
  watermarkText?: string
  /** UI language */
  lang?: 'uz' | 'ru'
  /** Edge-to-edge mode (mobile theatre) removes outer rounding */
  edgeToEdge?: boolean
  /** Progress callback (every 10s, on pause, and at >=90% / ended) */
  onProgress?: (watchedSec: number, completed: boolean) => void
}

/**
 * KIVVI Studio Cinema Video Player.
 * Unified custom player for HLS (lazy hls.js), direct MP4, and chromeless YouTube streams.
 */
export function VideoLessonPlayer({
  hlsUrl,
  title,
  initialWatchedSec = 0,
  fallbackDurationSec = 0,
  posterUrl,
  watermarkText,
  lang = 'uz',
  edgeToEdge = false,
  onProgress,
}: VideoLessonPlayerProps) {
  const ru = lang === 'ru'
  const stageRef = useRef<HTMLDivElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const ytIframeRef = useRef<HTMLIFrameElement | null>(null)
  const hideTimerRef = useRef<number | null>(null)
  const skipBadgeTimerRef = useRef<number | null>(null)
  const lastTapRef = useRef<{ at: number; side: 'left' | 'right' } | null>(null)
  const ytReadyRef = useRef(false)
  const ytHandshakeTimerRef = useRef<number | null>(null)
  const onProgressRef = useRef(onProgress)
  onProgressRef.current = onProgress

  const effectiveStartSec =
    fallbackDurationSec > 0 && initialWatchedSec >= fallbackDurationSec - 5
      ? 0
      : initialWatchedSec

  const initialSecRef = useRef(effectiveStartSec)
  const lastReportedSecRef = useRef<number>(-1)
  const completedEmittedRef = useRef(false)
  const resumedRef = useRef(false)

  const isYouTube = YOUTUBE_EMBED_RE.test(hlsUrl)

  const [playing, setPlaying] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  const [buffering, setBuffering] = useState(false)
  const [muted, setMuted] = useState(false)
  const [speed, setSpeed] = useState<PlaybackSpeed>(1)
  const [currentSec, setCurrentSec] = useState(effectiveStartSec > 0 ? effectiveStartSec : 0)
  const [durationSec, setDurationSec] = useState(fallbackDurationSec)
  const [bufferedPct, setBufferedPct] = useState(0)
  const [controlsVisible, setControlsVisible] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [skipBadge, setSkipBadge] = useState<'-10s' | '+10s' | null>(null)
  const [errorCode, setErrorCode] = useState<'load_failed' | null>(null)
  const [wmCorner, setWmCorner] = useState(0)
  const [posterFailed, setPosterFailed] = useState(false)

  const reportProgress = useCallback((sec: number, dur: number, forceComplete = false) => {
    if (!onProgressRef.current) return
    const cleanSec = Math.max(0, Math.floor(sec || 0))
    const reachedEnd =
      forceComplete ||
      completedEmittedRef.current ||
      (Number.isFinite(dur) && dur > 0 && cleanSec / dur >= 0.9)

    const shouldEmit =
      (reachedEnd && !completedEmittedRef.current) ||
      Math.abs(cleanSec - lastReportedSecRef.current) >= 10

    if (!shouldEmit) return
    lastReportedSecRef.current = cleanSec
    if (reachedEnd) completedEmittedRef.current = true
    onProgressRef.current(cleanSec, reachedEnd)
  }, [])

  const scheduleAutoHide = useCallback((isNowPlaying: boolean) => {
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
    setControlsVisible(true)
    if (isNowPlaying) {
      hideTimerRef.current = window.setTimeout(() => {
        setControlsVisible(false)
      }, 3000)
    }
  }, [])

  const flashSkipBadge = useCallback((label: '-10s' | '+10s') => {
    setSkipBadge(label)
    if (skipBadgeTimerRef.current) window.clearTimeout(skipBadgeTimerRef.current)
    skipBadgeTimerRef.current = window.setTimeout(() => setSkipBadge(null), 550)
  }, [])

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current)
      if (skipBadgeTimerRef.current) window.clearTimeout(skipBadgeTimerRef.current)
      if (ytHandshakeTimerRef.current) window.clearInterval(ytHandshakeTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!watermarkText || !playing) return
    const timer = window.setInterval(() => {
      setWmCorner((c) => (c + 1) % 4)
    }, 25_000)
    return () => window.clearInterval(timer)
  }, [watermarkText, playing])

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  // Reset per source URL
  useEffect(() => {
    const startAt =
      fallbackDurationSec > 0 && initialWatchedSec >= fallbackDurationSec - 5
        ? 0
        : initialWatchedSec
    initialSecRef.current = startAt
    resumedRef.current = false
    lastReportedSecRef.current = -1
    completedEmittedRef.current = false
    ytReadyRef.current = false
    if (ytHandshakeTimerRef.current) {
      window.clearInterval(ytHandshakeTimerRef.current)
      ytHandshakeTimerRef.current = null
    }
    setPlaying(false)
    setHasStarted(false)
    setBuffering(false)
    setCurrentSec(startAt > 0 ? startAt : 0)
    setDurationSec(fallbackDurationSec)
    setBufferedPct(0)
    setErrorCode(null)
    setPosterFailed(false)
    setControlsVisible(true)
  }, [hlsUrl]) // eslint-disable-line react-hooks/exhaustive-deps

  // Native <video> / HLS attachment
  useEffect(() => {
    if (isYouTube) return
    const video = videoRef.current
    if (!video || !hlsUrl) return

    let cancelled = false
    let hlsInstance: { destroy: () => void } | null = null

    const attach = async () => {
      const isHls = /\.m3u8(\?|$)/i.test(hlsUrl)
      if (!isHls || video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = hlsUrl
        return
      }

      try {
        const mod = await import('hls.js')
        if (cancelled) return
        const Hls = mod.default
        if (Hls.isSupported()) {
          const hls = new Hls({ enableWorker: true, lowLatencyMode: false })
          hlsInstance = hls
          hls.loadSource(hlsUrl)
          hls.attachMedia(video)
          hls.on(Hls.Events.ERROR, (_evt, data) => {
            if (data.fatal) setErrorCode('load_failed')
          })
          return
        }
      } catch {
        // Fallback to direct source
      }

      if (!cancelled) video.src = hlsUrl
    }

    void attach()

    return () => {
      cancelled = true
      hlsInstance?.destroy()
      video.removeAttribute('src')
    }
  }, [hlsUrl, isYouTube])

  // YouTube postMessage bridge with resilient handshake
  const sendYtCommand = useCallback((func: string, args: unknown[] = []) => {
    const win = ytIframeRef.current?.contentWindow
    if (!win) return
    win.postMessage(JSON.stringify({ event: 'command', func, args }), 'https://www.youtube.com')
  }, [])

  useEffect(() => {
    if (!isYouTube) return

    const onMessage = (e: MessageEvent) => {
      if (!e.origin.includes('youtube')) return
      if (typeof e.data !== 'string') return
      try {
        const payload = JSON.parse(e.data) as {
          event?: string
          info?: {
            currentTime?: number
            duration?: number
            playerState?: number
            videoLoadedFraction?: number
          }
        }
        if (payload.event === 'onReady' || payload.event === 'infoDelivery') {
          ytReadyRef.current = true
          if (ytHandshakeTimerRef.current) {
            window.clearInterval(ytHandshakeTimerRef.current)
            ytHandshakeTimerRef.current = null
          }
        }
        if (payload.event === 'infoDelivery' && payload.info) {
          const info = payload.info
          const nextDur =
            typeof info.duration === 'number' && info.duration > 0 ? info.duration : durationSec
          if (typeof info.duration === 'number' && info.duration > 0) {
            setDurationSec(info.duration)
          }
          if (typeof info.videoLoadedFraction === 'number') {
            setBufferedPct(Math.round(info.videoLoadedFraction * 100))
          }
          if (typeof info.currentTime === 'number') {
            setCurrentSec(info.currentTime)
            reportProgress(info.currentTime, nextDur, false)
          }
          // YT PlayerState: 0 ended, 1 playing, 2 paused, 3 buffering
          if (info.playerState === 1) {
            setPlaying(true)
            setHasStarted(true)
            setBuffering(false)
          } else if (info.playerState === 3) {
            setBuffering(true)
          } else if (info.playerState === 2) {
            setPlaying(false)
            setBuffering(false)
            setControlsVisible(true)
          } else if (info.playerState === 0) {
            setPlaying(false)
            setBuffering(false)
            setControlsVisible(true)
            reportProgress(nextDur || currentSec, nextDur || 1, true)
          }
        }
      } catch {
        // ignore unrelated postMessage events
      }
    }

    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [currentSec, durationSec, isYouTube, reportProgress])

  const handleYtIframeLoad = () => {
    const win = ytIframeRef.current?.contentWindow
    if (!win) return
    const ping = () => {
      win.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube.com')
      sendYtCommand('addEventListener', ['onStateChange'])
    }
    ping()
    if (ytHandshakeTimerRef.current) window.clearInterval(ytHandshakeTimerRef.current)
    let tries = 0
    ytHandshakeTimerRef.current = window.setInterval(() => {
      tries += 1
      if (ytReadyRef.current || tries > 12) {
        if (ytHandshakeTimerRef.current) {
          window.clearInterval(ytHandshakeTimerRef.current)
          ytHandshakeTimerRef.current = null
        }
        return
      }
      ping()
    }, 450)
  }

  useEffect(() => {
    if (isYouTube) {
      sendYtCommand('setPlaybackRate', [speed])
    } else if (videoRef.current) {
      videoRef.current.playbackRate = speed
    }
  }, [isYouTube, sendYtCommand, speed])

  const togglePlay = useCallback(() => {
    if (isYouTube) {
      const next = !playing
      sendYtCommand(next ? 'playVideo' : 'pauseVideo')
      setPlaying(next)
      if (next) {
        setHasStarted(true)
        setBuffering(!ytReadyRef.current)
      }
      scheduleAutoHide(next)
      return
    }
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      void video.play().catch(() => {})
      setPlaying(true)
      setHasStarted(true)
      scheduleAutoHide(true)
    } else {
      video.pause()
      setPlaying(false)
      scheduleAutoHide(false)
    }
  }, [isYouTube, playing, scheduleAutoHide, sendYtCommand])

  const seekTo = useCallback(
    (targetSec: number) => {
      const maxDur = durationSec > 0 ? durationSec : 86_400
      const clamped = Math.max(0, Math.min(maxDur, targetSec))
      setCurrentSec(clamped)
      if (isYouTube) {
        sendYtCommand('seekTo', [clamped, true])
      } else if (videoRef.current) {
        videoRef.current.currentTime = clamped
      }
      scheduleAutoHide(playing)
    },
    [durationSec, isYouTube, playing, scheduleAutoHide, sendYtCommand],
  )

  const toggleMute = useCallback(() => {
    const next = !muted
    setMuted(next)
    if (isYouTube) {
      sendYtCommand(next ? 'mute' : 'unMute')
    } else if (videoRef.current) {
      videoRef.current.muted = next
    }
  }, [isYouTube, muted, sendYtCommand])

  const cycleSpeed = useCallback(() => {
    const idx = SPEED_OPTIONS.indexOf(speed)
    setSpeed(SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length]!)
    scheduleAutoHide(playing)
  }, [playing, scheduleAutoHide, speed])

  const toggleFullscreen = useCallback(() => {
    const el = stageRef.current
    if (!el) return
    if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => {})
    } else if (el.requestFullscreen) {
      void el.requestFullscreen().catch(() => {})
    } else if (videoRef.current && 'webkitEnterFullscreen' in videoRef.current) {
      ;(videoRef.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen?.()
    }
  }, [])

  const handleStageTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    const now = Date.now()
    const rect = e.currentTarget.getBoundingClientRect()
    const xRatio = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0.5
    const side: 'left' | 'right' = xRatio < 0.38 ? 'left' : xRatio > 0.62 ? 'right' : 'left'
    const isEdge = xRatio < 0.38 || xRatio > 0.62

    if (hasStarted && isEdge && lastTapRef.current && now - lastTapRef.current.at < 280 && lastTapRef.current.side === side) {
      lastTapRef.current = null
      const delta = side === 'left' ? -10 : 10
      seekTo(currentSec + delta)
      flashSkipBadge(delta < 0 ? '-10s' : '+10s')
      return
    }

    if (hasStarted && isEdge) {
      lastTapRef.current = { at: now, side }
    } else {
      lastTapRef.current = null
    }

    if (!hasStarted || !playing) {
      togglePlay()
    } else if (!controlsVisible) {
      scheduleAutoHide(true)
    } else {
      togglePlay()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement) return
    if (e.key === ' ' || e.key.toLowerCase() === 'k') {
      e.preventDefault()
      togglePlay()
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      seekTo(currentSec - 10)
      flashSkipBadge('-10s')
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      seekTo(currentSec + 10)
      flashSkipBadge('+10s')
    } else if (e.key.toLowerCase() === 'm') {
      e.preventDefault()
      toggleMute()
    } else if (e.key.toLowerCase() === 'f') {
      e.preventDefault()
      toggleFullscreen()
    }
  }

  const handleLoadedMetadata = () => {
    const video = videoRef.current
    if (!video) return
    video.playbackRate = speed
    if (Number.isFinite(video.duration) && video.duration > 0) {
      setDurationSec(video.duration)
    }
    if (!resumedRef.current && initialSecRef.current > 0) {
      resumedRef.current = true
      const maxSeek =
        Number.isFinite(video.duration) && video.duration > 5
          ? Math.min(initialSecRef.current, video.duration - 2)
          : initialSecRef.current
      if (maxSeek > 0) {
        video.currentTime = maxSeek
        setCurrentSec(maxSeek)
      }
    }
  }

  const progressPct = durationSec > 0 ? Math.min(100, Math.max(0, (currentSec / durationSec) * 100)) : 0
  const showDock = hasStarted && (controlsVisible || !playing)

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onContextMenu={(e) => e.preventDefault()}
      onPointerMove={() => {
        if (playing) scheduleAutoHide(true)
      }}
      className={`relative w-full overflow-hidden bg-[#05060a] select-none focus:outline-none ${
        edgeToEdge ? 'rounded-none lg:rounded-2xl' : 'rounded-2xl'
      }`}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[#05060a]">
        {isYouTube ? (
          hasStarted ? (
            <iframe
              ref={ytIframeRef}
              src={buildChromelessYouTubeSrc(hlsUrl, initialSecRef.current, true)}
              title={title}
              onLoad={handleYtIframeLoad}
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              className="pointer-events-none absolute inset-0 h-full w-full scale-[1.03] border-0"
            />
          ) : null
        ) : (
          <video
            ref={videoRef}
            playsInline
            preload="metadata"
            controlsList="nodownload"
            poster={posterUrl}
            aria-label={title}
            onLoadedMetadata={handleLoadedMetadata}
            onWaiting={() => setBuffering(true)}
            onPlaying={() => {
              setPlaying(true)
              setHasStarted(true)
              setBuffering(false)
              scheduleAutoHide(true)
            }}
            onPause={() => {
              setPlaying(false)
              setBuffering(false)
              setControlsVisible(true)
              if (videoRef.current) {
                reportProgress(videoRef.current.currentTime, videoRef.current.duration || durationSec, false)
              }
            }}
            onProgress={() => {
              const v = videoRef.current
              if (!v || !Number.isFinite(v.duration) || v.duration <= 0 || v.buffered.length === 0) return
              const end = v.buffered.end(v.buffered.length - 1)
              setBufferedPct(Math.round((end / v.duration) * 100))
            }}
            onTimeUpdate={() => {
              const v = videoRef.current
              if (!v) return
              const dur = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : durationSec
              setCurrentSec(v.currentTime)
              if (dur > 0 && dur !== durationSec) setDurationSec(dur)
              reportProgress(v.currentTime, dur, false)
            }}
            onEnded={() => {
              setPlaying(false)
              setBuffering(false)
              setControlsVisible(true)
              const v = videoRef.current
              const dur = v && Number.isFinite(v.duration) && v.duration > 0 ? v.duration : durationSec
              const sec = v ? v.currentTime : dur
              reportProgress(sec, dur || 1, true)
            }}
            onError={() => setErrorCode('load_failed')}
            className="size-full object-contain"
          />
        )}

        {/* Clean editorial poster cover before first play */}
        {isYouTube && !hasStarted && posterUrl && !posterFailed && (
          <img
            src={posterUrl}
            alt=""
            aria-hidden="true"
            onError={() => setPosterFailed(true)}
            className="pointer-events-none absolute inset-0 size-full object-cover"
          />
        )}

        {/* Subtle cinematic vignette before start or when paused */}
        {(!hasStarted || !playing) && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/30"
          />
        )}

        {/* Double-tap seek feedback badge */}
        {skipBadge && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/70 px-3.5 py-2 font-mono text-xs font-bold text-white backdrop-blur-md ${
              skipBadge === '-10s' ? 'left-8' : 'right-8'
            }`}
          >
            {skipBadge}
          </div>
        )}

        {/* Main tap surface + frosted studio play button */}
        <button
          type="button"
          onClick={handleStageTap}
          aria-label={playing ? (ru ? 'Пауза' : 'To‘xtatish') : (ru ? 'Воспроизвести' : 'Videoni boshlash')}
          className="absolute inset-0 z-10 flex items-center justify-center border-0 bg-transparent focus-visible:outline-none"
        >
          {buffering && playing ? (
            <span className="grid size-14 place-items-center rounded-full bg-black/55 text-white backdrop-blur-md">
              <Loader2 size={24} className="cs-spinner" />
            </span>
          ) : !hasStarted ? (
            <span className="grid size-[68px] place-items-center rounded-full border border-white/30 bg-white/15 text-white shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md transition-transform duration-150 hover:scale-105 active:scale-95">
              <Play size={28} className="translate-x-0.5 fill-white" />
            </span>
          ) : !playing ? (
            <span className="grid size-14 place-items-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-md transition-transform duration-150 active:scale-95">
              <Play size={22} className="translate-x-0.5 fill-white" />
            </span>
          ) : null}
        </button>

        {/* Bottom-right duration badge before first play */}
        {!hasStarted && durationSec > 0 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 bottom-3 z-20 rounded-lg bg-black/70 px-2 py-1 font-mono text-[11px] font-bold text-white backdrop-blur-sm"
          >
            {formatClock(durationSec)}
          </span>
        )}

        {/* Dynamic anti-piracy watermark (ONLY during active playback, never over poster) */}
        {watermarkText && playing && (
          <span
            aria-hidden="true"
            data-testid="video-watermark"
            className={`pointer-events-none absolute z-20 rounded bg-black/25 px-2 py-0.5 font-mono text-[10px] text-white/35 ${
              wmCorner === 0
                ? 'top-3 left-3'
                : wmCorner === 1
                  ? 'top-3 right-3'
                  : wmCorner === 2
                    ? 'bottom-16 right-3'
                    : 'bottom-16 left-3'
            }`}
          >
            {watermarkText}
          </span>
        )}

        {/* KIVVI Studio Control Dock (cleanly revealed once started) */}
        <div
          className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/92 via-black/65 to-transparent px-3.5 pt-8 pb-2.5 transition-opacity duration-200 ${
            showDock ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          {/* Scrubber timeline */}
          <div className="mb-2 flex items-center">
            <input
              type="range"
              min={0}
              max={Math.max(1, Math.floor(durationSec || 100))}
              value={Math.min(Math.max(1, Math.floor(durationSec || 100)), Math.floor(currentSec))}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-label={ru ? 'Перемотка видео' : 'Video vaqt chizig‘i'}
              style={{
                background: `linear-gradient(to right, #3b66ff 0%, #3b66ff ${progressPct}%, rgba(255,255,255,0.4) ${progressPct}%, rgba(255,255,255,0.4) ${Math.max(progressPct, bufferedPct)}%, rgba(255,255,255,0.2) ${Math.max(progressPct, bufferedPct)}%, rgba(255,255,255,0.2) 100%)`,
              }}
              className="cs-scrubber"
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-white">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? (ru ? 'Пауза' : 'Pauza') : (ru ? 'Пуск' : 'O‘ynatish')}
                className="grid size-8 place-items-center rounded-full bg-white/14 text-white transition-colors hover:bg-white/22 active:scale-95"
              >
                {playing ? (
                  <Pause size={15} className="fill-current" />
                ) : (
                  <Play size={15} className="translate-x-px fill-current" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  seekTo(currentSec - 10)
                  flashSkipBadge('-10s')
                }}
                aria-label={ru ? 'Назад 10 секунд' : '10 soniya orqaga'}
                className="grid size-8 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/12 active:scale-95"
              >
                <RotateCcw size={15} />
              </button>

              <button
                type="button"
                onClick={() => {
                  seekTo(currentSec + 10)
                  flashSkipBadge('+10s')
                }}
                aria-label={ru ? 'Вперёд 10 секунд' : '10 soniya oldinga'}
                className="grid size-8 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/12 active:scale-95"
              >
                <RotateCw size={15} />
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? (ru ? 'Включить звук' : 'Ovozni yoqish') : (ru ? 'Без звука' : 'Ovozni o‘chirish')}
                className="grid size-8 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/12 active:scale-95"
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>

              <span className="ml-1 font-mono text-[11px] font-semibold tabular-nums text-white/90">
                {formatClock(currentSec)}
                {durationSec > 0 ? (
                  <span className="text-white/55"> / {formatClock(durationSec)}</span>
                ) : null}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={cycleSpeed}
                aria-label={ru ? `Скорость воспроизведения ${speed}x` : `Ijro tezligi ${speed}x`}
                className="rounded-full bg-white/14 px-2.5 py-1 font-mono text-[11px] font-bold text-white transition-colors hover:bg-white/24 active:scale-95"
              >
                {speed}x
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={
                  isFullscreen
                    ? ru ? 'Выйти из полного экрана' : 'To‘liq ekrandan chiqish'
                    : ru ? 'Полный экран' : 'To‘liq ekran'
                }
                className="grid size-8 place-items-center rounded-full bg-white/14 text-white transition-colors hover:bg-white/24 active:scale-95"
              >
                {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {errorCode === 'load_failed' && (
        <p role="alert" className="bg-[#181920] px-4 py-2.5 text-xs font-semibold text-rose-400">
          {ru ? 'Ошибка загрузки видео. Проверьте интернет и повторите.' : 'Video yuklanmadi. Internetni tekshirib qayta urinib ko‘ring.'}
        </p>
      )}
    </div>
  )
}
