import { useEffect, useRef, useState } from 'react'

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2] as const
type PlaybackSpeed = typeof SPEED_OPTIONS[number]

export interface VideoLessonPlayerProps {
  /** Serverdan kelgan qisqa muddatli signed HLS (.m3u8) URL */
  hlsUrl: string
  /** Video nomi (accessibility va header uchun) */
  title: string
  /** Oxirgi to'xtagan soniya (resume) */
  initialWatchedSec?: number
  /** Poster rasm URL (ixtiyoriy) */
  posterUrl?: string
  /** Piratlikdan qo'shimcha himoya: dinamik watermark matni (masalan, KIVVI · userId) */
  watermarkText?: string
  /** Til ('uz' | 'ru') */
  lang?: 'uz' | 'ru'
  /** Progress saqlash callback (har 10s, pause va ended paytida) */
  onProgress?: (watchedSec: number, completed: boolean) => void
}

/**
 * Mobil-first HLS video darslik playeri.
 * - iOS / Safari: native HLS (`application/vnd.apple.mpegurl`)
 * - Chrome / Firefox / Android WebView: `hls.js` faqat kerak bo'lganda dinamik import qilinadi.
 */
export function VideoLessonPlayer({
  hlsUrl,
  title,
  initialWatchedSec = 0,
  posterUrl,
  watermarkText,
  lang = 'uz',
  onProgress,
}: VideoLessonPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const onProgressRef = useRef(onProgress)
  onProgressRef.current = onProgress

  const lastReportedSecRef = useRef<number>(-1)
  const resumedRef = useRef(false)
  const [speed, setSpeed] = useState<PlaybackSpeed>(1)
  const [errorCode, setErrorCode] = useState<'load_failed' | null>(null)
  const [wmCorner, setWmCorner] = useState(0)

  useEffect(() => {
    if (!watermarkText) return
    const timer = window.setInterval(() => {
      setWmCorner((c) => (c + 1) % 4)
    }, 30_000)
    return () => window.clearInterval(timer)
  }, [watermarkText])

  useEffect(() => {
    const video = videoRef.current
    if (!video || !hlsUrl) return

    let cancelled = false
    let hlsInstance: { destroy: () => void } | null = null
    resumedRef.current = false
    lastReportedSecRef.current = -1
    setErrorCode(null)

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
          const hls = new Hls({
            enableWorker: true,
            lowLatencyMode: false,
          })
          hlsInstance = hls
          hls.loadSource(hlsUrl)
          hls.attachMedia(video)
          hls.on(Hls.Events.ERROR, (_evt, data) => {
            if (data.fatal) {
              setErrorCode('load_failed')
            }
          })
          return
        }
      } catch {
        // Fallback to direct src if hls.js unavailable
      }

      if (!cancelled) {
        video.src = hlsUrl
      }
    }

    void attach()

    return () => {
      cancelled = true
      hlsInstance?.destroy()
      video.removeAttribute('src')
      video.load?.()
    }
  }, [hlsUrl])

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed
    }
  }, [speed])

  const emitProgress = (completed = false) => {
    const video = videoRef.current
    if (!video || !onProgressRef.current) return
    const sec = Math.max(0, Math.floor(video.currentTime || 0))
    const dur = video.duration
    const reachedEnd = completed || (Number.isFinite(dur) && dur > 0 && sec / dur >= 0.9)
    if (!reachedEnd && Math.abs(sec - lastReportedSecRef.current) < 10) return
    lastReportedSecRef.current = sec
    onProgressRef.current(sec, reachedEnd)
  }

  const handleLoadedMetadata = () => {
    const video = videoRef.current
    if (!video) return
    video.playbackRate = speed
    if (!resumedRef.current && initialWatchedSec > 0) {
      resumedRef.current = true
      const maxSeek = Number.isFinite(video.duration) && video.duration > 5
        ? Math.min(initialWatchedSec, video.duration - 2)
        : initialWatchedSec
      if (maxSeek > 0) {
        video.currentTime = maxSeek
      }
    }
  }

  const cycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(speed)
    setSpeed(SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length]!)
  }

  return (
    <div className="w-full overflow-hidden rounded-2xl bg-pcard">
      <div className="relative aspect-video w-full bg-black">
        <video
          ref={videoRef}
          controls
          playsInline
          preload="metadata"
          controlsList="nodownload"
          poster={posterUrl}
          aria-label={title}
          onLoadedMetadata={handleLoadedMetadata}
          onTimeUpdate={() => emitProgress(false)}
          onPause={() => emitProgress(false)}
          onEnded={() => emitProgress(true)}
          className="size-full object-contain"
        />
        {watermarkText && (
          <span
            aria-hidden="true"
            data-testid="video-watermark"
            className={`pointer-events-none select-none absolute z-10 rounded bg-black/25 px-2 py-0.5 text-[10px] font-mono text-white/30 ${
              wmCorner === 0
                ? 'top-3 left-3'
                : wmCorner === 1
                  ? 'top-3 right-3'
                  : wmCorner === 2
                    ? 'bottom-12 right-3'
                    : 'bottom-12 left-3'
            }`}
          >
            {watermarkText}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-psurface">
        <p className="truncate text-xs font-medium text-pmuted">{title}</p>
        <button
          type="button"
          onClick={cycleSpeed}
          aria-label={lang === 'ru' ? `Скорость воспроизведения ${speed}x` : `Ijro tezligi ${speed}x`}
          className="shrink-0 rounded-full bg-pcard px-3 py-1 text-xs font-semibold text-pfg transition-colors hover:bg-pline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary"
        >
          {speed}x
        </button>
      </div>

      {errorCode === 'load_failed' && (
        <p role="alert" className="px-4 py-2 text-xs font-semibold text-pdanger bg-psurface">
          {lang === 'ru' ? 'Ошибка загрузки видео' : 'Videoni yuklashda xatolik'}
        </p>
      )}
    </div>
  )
}
