import { useCallback, useEffect, useRef, useState } from 'react'
import { Maximize, Minimize, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX } from 'lucide-react'

const SPEED_OPTIONS = [1, 1.25, 1.5, 2, 0.75] as const
type PlaybackSpeed = typeof SPEED_OPTIONS[number]
const YOUTUBE_EMBED_RE = /^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/([A-Za-z0-9_-]{11})/i

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00'
  const total = Math.floor(sec)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${mins}:${String(secs).padStart(2, '0')}`
}

function buildChromelessYouTubeSrc(embedUrl: string, startSec: number): string {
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
  /** Serverdan kelgan qisqa muddatli signed HLS (.m3u8), MP4 yoki embed URL */
  hlsUrl: string
  /** Video nomi (accessibility uchun) */
  title: string
  /** Oxirgi to'xtagan soniya (resume) */
  initialWatchedSec?: number
  /** Taxminiy davomiylik (metadata yuklanguncha ko'rsatish uchun) */
  fallbackDurationSec?: number
  /** Poster rasm URL (ixtiyoriy) */
  posterUrl?: string
  /** Piratlikdan himoya: dinamik watermark matni */
  watermarkText?: string
  /** Til ('uz' | 'ru') */
  lang?: 'uz' | 'ru'
  /** Mobil ekranda chetdan-chetga (Udemy/Coursera uslubi) */
  edgeToEdge?: boolean
  /** Progress saqlash callback (har 10s, pause va >=90% / ended paytida) */
  onProgress?: (watchedSec: number, completed: boolean) => void
}

/**
 * KIVVI Custom Cinema Video Player.
 * - Native HLS/MP4 (`<video>` + lazy `hls.js`) va Chromeless YouTube (`enablejsapi=1`, `controls=0`)
 *   oqimlarini yagona KIVVI brend boshqaruv paneli ostida birlashtiradi.
 * - YouTube logosi, tashqi havola va tavsiyalar ustidan himoya qatlami qo'yilgan.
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
  const hideControlsTimerRef = useRef<number | null>(null)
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
  const [muted, setMuted] = useState(false)
  const [speed, setSpeed] = useState<PlaybackSpeed>(1)
  const [currentSec, setCurrentSec] = useState(effectiveStartSec > 0 ? effectiveStartSec : 0)
  const [durationSec, setDurationSec] = useState(fallbackDurationSec)
  const [controlsVisible, setControlsVisible] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [errorCode, setErrorCode] = useState<'load_failed' | null>(null)
  const [wmCorner, setWmCorner] = useState(0)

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
    if (hideControlsTimerRef.current) {
      window.clearTimeout(hideControlsTimerRef.current)
      hideControlsTimerRef.current = null
    }
    setControlsVisible(true)
    if (isNowPlaying) {
      hideControlsTimerRef.current = window.setTimeout(() => {
        setControlsVisible(false)
      }, 3200)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (hideControlsTimerRef.current) window.clearTimeout(hideControlsTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!watermarkText) return
    const timer = window.setInterval(() => {
      setWmCorner((c) => (c + 1) % 4)
    }, 30_000)
    return () => window.clearInterval(timer)
  }, [watermarkText])

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  // Reset per-source state
  useEffect(() => {
    const startAt =
      fallbackDurationSec > 0 && initialWatchedSec >= fallbackDurationSec - 5
        ? 0
        : initialWatchedSec
    initialSecRef.current = startAt
    resumedRef.current = false
    lastReportedSecRef.current = -1
    completedEmittedRef.current = false
    setPlaying(false)
    setHasStarted(false)
    setCurrentSec(startAt > 0 ? startAt : 0)
    setDurationSec(fallbackDurationSec)
    setErrorCode(null)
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
        // fallback to direct src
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

  // Chromeless YouTube postMessage bridge (no external script needed -> strict CSP friendly)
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
          }
        }
        if (payload.event === 'infoDelivery' && payload.info) {
          const info = payload.info
          const nextDur = typeof info.duration === 'number' && info.duration > 0 ? info.duration : durationSec
          if (typeof info.duration === 'number' && info.duration > 0) {
            setDurationSec(info.duration)
          }
          if (typeof info.currentTime === 'number') {
            setCurrentSec(info.currentTime)
            reportProgress(info.currentTime, nextDur, false)
          }
          // YT states: 1 = playing, 2 = paused, 0 = ended
          if (info.playerState === 1) {
            setPlaying(true)
            setHasStarted(true)
          } else if (info.playerState === 2) {
            setPlaying(false)
            setControlsVisible(true)
          } else if (info.playerState === 0) {
            setPlaying(false)
            setControlsVisible(true)
            reportProgress(nextDur || currentSec, nextDur || 1, true)
          }
        }
      } catch {
        // ignore unrelated postMessage payloads
      }
    }

    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [currentSec, durationSec, isYouTube, reportProgress])

  const handleYtIframeLoad = () => {
    const win = ytIframeRef.current?.contentWindow
    if (!win) return
    win.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube.com')
    sendYtCommand('addEventListener', ['onStateChange'])
  }

  // Sync speed & mute
  useEffect(() => {
    if (isYouTube) {
      sendYtCommand('setPlaybackRate', [speed])
    } else if (videoRef.current) {
      videoRef.current.playbackRate = speed
    }
  }, [isYouTube, sendYtCommand, speed])

  const togglePlay = () => {
    if (isYouTube) {
      const next = !playing
      sendYtCommand(next ? 'playVideo' : 'pauseVideo')
      setPlaying(next)
      if (next) setHasStarted(true)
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
  }

  const seekTo = (targetSec: number) => {
    const maxDur = durationSec > 0 ? durationSec : 86_400
    const clamped = Math.max(0, Math.min(maxDur, targetSec))
    setCurrentSec(clamped)
    if (isYouTube) {
      sendYtCommand('seekTo', [clamped, true])
    } else if (videoRef.current) {
      videoRef.current.currentTime = clamped
    }
    scheduleAutoHide(playing)
  }

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    if (isYouTube) {
      sendYtCommand(next ? 'mute' : 'unMute')
    } else if (videoRef.current) {
      videoRef.current.muted = next
    }
  }

  const cycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(speed)
    setSpeed(SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length]!)
    scheduleAutoHide(playing)
  }

  const toggleFullscreen = () => {
    const el = stageRef.current
    if (!el) return
    if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => {})
    } else if (el.requestFullscreen) {
      void el.requestFullscreen().catch(() => {})
    } else if (videoRef.current && 'webkitEnterFullscreen' in videoRef.current) {
      ;(videoRef.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen?.()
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

  return (
    <div
      ref={stageRef}
      onContextMenu={(e) => e.preventDefault()}
      onPointerMove={() => {
        if (playing) scheduleAutoHide(true)
      }}
      className={`group relative w-full overflow-hidden bg-black select-none ${
        edgeToEdge ? 'rounded-none sm:rounded-2xl' : 'rounded-2xl'
      }`}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        {isYouTube ? (
          <iframe
            ref={ytIframeRef}
            src={buildChromelessYouTubeSrc(hlsUrl, initialSecRef.current)}
            title={title}
            onLoad={handleYtIframeLoad}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            className="pointer-events-none absolute inset-0 h-full w-full scale-[1.02] border-0"
          />
        ) : (
          <video
            ref={videoRef}
            playsInline
            preload="metadata"
            controlsList="nodownload"
            poster={posterUrl}
            aria-label={title}
            onLoadedMetadata={handleLoadedMetadata}
            onPlay={() => {
              setPlaying(true)
              setHasStarted(true)
              scheduleAutoHide(true)
            }}
            onPause={() => {
              setPlaying(false)
              setControlsVisible(true)
              if (videoRef.current) {
                reportProgress(videoRef.current.currentTime, videoRef.current.duration || durationSec, false)
              }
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

        {/* Poster cover before first play on chromeless stream */}
        {isYouTube && !hasStarted && posterUrl && (
          <img
            src={posterUrl}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full object-cover"
          />
        )}

        {/* Tap shield & center Play/Pause feedback */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? (ru ? 'Пауза' : 'To‘xtatish') : (ru ? 'Воспроизвести' : 'Videoni boshlash')}
          className="absolute inset-0 z-10 flex items-center justify-center bg-transparent focus-visible:outline-none"
        >
          {(!playing || !hasStarted) && (
            <span className="grid size-16 place-items-center rounded-full bg-pprimary text-ponprimary shadow-[0_6px_24px_rgba(0,0,0,0.45)] transition-transform duration-150 active:scale-95">
              <Play size={26} className="translate-x-0.5 fill-current" />
            </span>
          )}
        </button>

        {/* Dynamic anti-piracy watermark */}
        {watermarkText && (
          <span
            aria-hidden="true"
            data-testid="video-watermark"
            className={`pointer-events-none absolute z-20 rounded bg-black/30 px-2 py-0.5 font-mono text-[10px] text-white/35 ${
              wmCorner === 0
                ? 'top-3 left-3'
                : wmCorner === 1
                  ? 'top-3 right-3'
                  : wmCorner === 2
                    ? 'bottom-14 right-3'
                    : 'bottom-14 left-3'
            }`}
          >
            {watermarkText}
          </span>
        )}

        {/* KIVVI Custom Cinema Control Dock */}
        <div
          className={`absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3.5 pt-7 pb-3 transition-opacity duration-200 ${
            controlsVisible || !playing ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          {/* Scrubber timeline */}
          <div className="mb-2 flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={Math.max(1, Math.floor(durationSec || 100))}
              value={Math.min(Math.max(1, Math.floor(durationSec || 100)), Math.floor(currentSec))}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-label={ru ? 'Перемотка видео' : 'Video vaqt chizig‘i'}
              style={{
                background: `linear-gradient(to right, #3557ff ${progressPct}%, rgba(255,255,255,0.24) ${progressPct}%)`,
              }}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-[#3557ff]"
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-white">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? (ru ? 'Пауза' : 'Pauza') : (ru ? 'Пуск' : 'O‘ynatish')}
                className="grid size-8 place-items-center rounded-full bg-white/15 text-white transition-transform active:scale-95"
              >
                {playing ? <Pause size={15} className="fill-current" /> : <Play size={15} className="translate-x-px fill-current" />}
              </button>

              <button
                type="button"
                onClick={() => seekTo(currentSec - 10)}
                aria-label={ru ? 'Назад 10 секунд' : '10 soniya orqaga'}
                className="grid size-8 place-items-center rounded-full text-white/85 hover:bg-white/10 active:scale-95"
              >
                <RotateCcw size={15} />
              </button>

              <button
                type="button"
                onClick={() => seekTo(currentSec + 10)}
                aria-label={ru ? 'Вперёд 10 секунд' : '10 soniya oldinga'}
                className="grid size-8 place-items-center rounded-full text-white/85 hover:bg-white/10 active:scale-95"
              >
                <RotateCw size={15} />
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? (ru ? 'Включить звук' : 'Ovozni yoqish') : (ru ? 'Без звука' : 'Ovozni o‘chirish')}
                className="grid size-8 place-items-center rounded-full text-white/85 hover:bg-white/10 active:scale-95"
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>

              <span className="ml-1 font-mono text-[11px] font-semibold tabular-nums text-white/85">
                {formatClock(currentSec)}
                {durationSec > 0 ? ` / ${formatClock(durationSec)}` : ''}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={cycleSpeed}
                aria-label={ru ? `Скорость воспроизведения ${speed}x` : `Ijro tezligi ${speed}x`}
                className="rounded-full bg-white/15 px-2.5 py-1 font-mono text-[11px] font-bold text-white transition-transform active:scale-95"
              >
                {speed}x
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? (ru ? 'Выйти из полного экрана' : 'To‘liq ekrandan chiqish') : (ru ? 'Полный экран' : 'To‘liq ekran')}
                className="grid size-8 place-items-center rounded-full bg-white/15 text-white transition-transform active:scale-95"
              >
                {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {errorCode === 'load_failed' && (
        <p role="alert" className="bg-psurface px-4 py-2.5 text-xs font-semibold text-pdanger">
          {ru ? 'Ошибка загрузки видео' : 'Videoni yuklashda xatolik'}
        </p>
      )}
    </div>
  )
}
