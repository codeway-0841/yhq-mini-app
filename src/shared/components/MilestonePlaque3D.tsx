import { useState, useRef, useCallback, useEffect, memo, lazy, Suspense } from 'react'
import type { AchievementDef } from '../config/achievements'
import { getBadgeUrl } from '../config/achievements'
import { getFoilPreset } from '../config/achievement-foil'
import { useT } from '../i18n'
import { useAppStore } from '../store/useAppStore'
import { cn } from '../lib/cn'

const FoilCardWebGL = lazy(() => import('./FoilCardWebGL'))

interface MilestonePlaque3DProps {
  achievement: AchievementDef
  unlocked?: boolean
  progress?: { current: number; target: number; unlocked: boolean }
  className?: string
  interactive?: boolean
}

// Convert Hex color to RGBA (exported for backward compatibility)
export function hexToRgba(hex: string, alpha: number): string {
  let c = hex.replace('#', '')
  if (c.length === 3) c = c.split('').map((x) => x + x).join('')
  const num = parseInt(c, 16)
  const r = (num >> 16) & 255
  const g = (num >> 8) & 255
  const b = num & 255
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

let cachedWebGLSupport: boolean | null = null
function hasWebGLSupport(): boolean {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport
  if (typeof document === 'undefined') {
    cachedWebGLSupport = false
    return false
  }
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    cachedWebGLSupport = Boolean(gl)
  } catch {
    cachedWebGLSupport = false
  }
  return cachedWebGLSupport
}

export const MilestonePlaque3D = memo(function MilestonePlaque3D({
  achievement,
  unlocked = true,
  progress,
  className,
  interactive = true,
}: MilestonePlaque3DProps) {
  const lang = useAppStore((s) => s.settings.language)
  const tt = useT(lang)

  const badgeUrl = getBadgeUrl(achievement)
  const title = tt(achievement.titleKey)
  const isCompleted = progress ? progress.unlocked : unlocked
  const preset = getFoilPreset(achievement.tier, isCompleted)
  const tierLabel = lang === 'ru' ? preset.label.ru : preset.label.uz

  // WebGL holati (jsdom va WebGL yo'q qurilmalarda avtomatik CSS Foil fallback)
  const [useWebGL, setUseWebGL] = useState<boolean>(() => hasWebGLSupport())
  const [webglReady, setWebglReady] = useState(false)

  // CSS fallback uchun drag burchaklari
  const [cssRot, setCssRot] = useState({ x: 0, y: 0, dragging: false })

  // Three.js uchun 60fps ref (React re-render qilmaydi)
  const rotationTargetRef = useRef({ x: 0, y: 0, dragging: false })
  const dragStartRef = useRef({ x: 0, y: 0, startRotX: 0, startRotY: 0 })

  // Mobil giroskop (ixtiyoriy, faqat ruxsat talab qilmaydigan Android/TG WebView uchun)
  useEffect(() => {
    if (!interactive || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (rotationTargetRef.current.dragging) return
      const gamma = e.gamma // left-right tilt (-90..90)
      const beta = e.beta   // front-back tilt (-180..180)
      if (gamma === null || beta === null) return

      const normY = Math.max(-1, Math.min(1, gamma / 35))
      const normX = Math.max(-1, Math.min(1, (beta - 45) / 35))
      rotationTargetRef.current.y = normY * 0.35
      rotationTargetRef.current.x = normX * 0.22
    }

    window.addEventListener('deviceorientation', onOrientation, { passive: true })
    return () => window.removeEventListener('deviceorientation', onOrientation)
  }, [interactive])

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return
    rotationTargetRef.current.dragging = true
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startRotX: rotationTargetRef.current.x,
      startRotY: rotationTargetRef.current.y,
    }
    if (!webglReady) {
      setCssRot((prev) => ({ ...prev, dragging: true }))
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // ignore in jsdom
    }
  }, [interactive, webglReady])

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!rotationTargetRef.current.dragging) return
    const dx = e.clientX - dragStartRef.current.x
    const dy = e.clientY - dragStartRef.current.y

    // 2-o'qli silliq burilish (radian: +-42 deg Y, +-24 deg X)
    const nextY = Math.max(-0.74, Math.min(0.74, dragStartRef.current.startRotY + dx * 0.0085))
    const nextX = Math.max(-0.42, Math.min(0.42, dragStartRef.current.startRotX + dy * 0.0065))

    rotationTargetRef.current.x = nextX
    rotationTargetRef.current.y = nextY

    if (!webglReady) {
      setCssRot({
        x: (-nextX * 180) / Math.PI,
        y: (nextY * 180) / Math.PI,
        dragging: true,
      })
    }
  }, [webglReady])

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!rotationTargetRef.current.dragging) return
    rotationTargetRef.current.dragging = false
    rotationTargetRef.current.x = 0
    rotationTargetRef.current.y = 0

    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      // ignore
    }

    if (!webglReady) {
      setCssRot({ x: 0, y: 0, dragging: false })
    }
  }, [webglReady])

  const handleWebGLReady = useCallback(() => setWebglReady(true), [])
  const handleWebGLError = useCallback(() => {
    setUseWebGL(false)
    setWebglReady(false)
  }, [])

  // CSS fallback uchun dinamik specular burchak
  const sheenShift = 50 + cssRot.y * 1.4

  return (
    <div
      data-no-swipe
      className={cn(
        'relative flex flex-col items-center justify-center select-none touch-none py-2',
        interactive && 'cursor-grab active:cursor-grabbing',
        className,
      )}
      style={{ perspective: '1000px', WebkitPerspective: '1000px' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* ── 3D COLLECTOR CARD CONTAINER (256x320) ── */}
      <div className="relative flex items-center justify-center w-[256px] h-[320px]">
        {/* Real Three.js PBR Metallic Foil Card (WebGL mavjud bo'lsa) */}
        {useWebGL && (
          <div className="absolute inset-0 z-10">
            <Suspense fallback={null}>
              <FoilCardWebGL
                badgeUrl={badgeUrl}
                title={title}
                tierLabel={tierLabel}
                preset={preset}
                unlocked={isCompleted}
                rotationTargetRef={rotationTargetRef}
                onWebGLReady={handleWebGLReady}
                onWebGLError={handleWebGLError}
              />
            </Suspense>
          </div>
        )}

        {/* CSS 3D Foil Fallback (WebGL yuklanguncha yoki WebGL mavjud bo'lmaganda) */}
        {!webglReady && (
          <div
            className="relative w-[206px] h-[290px] rounded-[22px] overflow-hidden shadow-[0_18px_38px_rgba(0,0,0,0.35)]"
            style={{
              background: `linear-gradient(180deg, ${preset.matteCardTop} 0%, ${preset.matteCardBottom} 100%)`,
              border: `1.5px solid ${preset.borderColor}`,
              transformStyle: 'preserve-3d',
              transform: `rotateX(${cssRot.x}deg) rotateY(${cssRot.y}deg)`,
              transition: cssRot.dragging ? 'none' : 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)',
            }}
          >
            {/* Foil SVG Ornate Frame + Specular Sheen */}
            <svg
              viewBox="0 0 206 290"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id={`plaque-foil-${achievement.id}`}
                  x1={`${sheenShift - 45}%`}
                  y1="0%"
                  x2={`${sheenShift + 45}%`}
                  y2="100%"
                >
                  <stop offset="0%" stopColor={preset.foilDarkHex} />
                  <stop offset="35%" stopColor={preset.foilHex} />
                  <stop offset="52%" stopColor={preset.foilHighlightHex} />
                  <stop offset="72%" stopColor={preset.foilHex} />
                  <stop offset="100%" stopColor={preset.foilDarkHex} />
                </linearGradient>
              </defs>
              <rect
                x="9"
                y="9"
                width="188"
                height="272"
                rx="14"
                fill="none"
                stroke={`url(#plaque-foil-${achievement.id})`}
                strokeWidth="2"
              />
              <rect
                x="15"
                y="15"
                width="176"
                height="260"
                rx="10"
                fill="none"
                stroke={`url(#plaque-foil-${achievement.id})`}
                strokeWidth="0.9"
                opacity="0.8"
              />
              <circle
                cx="103"
                cy="122"
                r="66"
                fill="none"
                stroke={`url(#plaque-foil-${achievement.id})`}
                strokeWidth="1.4"
              />
              <circle
                cx="103"
                cy="122"
                r="72"
                fill="none"
                stroke={`url(#plaque-foil-${achievement.id})`}
                strokeWidth="0.8"
                strokeDasharray="2 5"
                opacity="0.7"
              />
            </svg>

            {/* Markaziy nishon rasmi */}
            <div className="relative z-10 flex flex-col items-center justify-between h-full px-4 py-5">
              <div className="h-3" />
              <div className="flex items-center justify-center size-[116px]">
                {badgeUrl ? (
                  <img
                    src={badgeUrl}
                    alt={title}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className={cn(
                      'w-full h-full object-contain pointer-events-none select-none',
                      !isCompleted && 'grayscale opacity-45 brightness-75',
                    )}
                  />
                ) : (
                  <div className="size-24 rounded-2xl bg-pprimary flex items-center justify-center text-white text-4xl font-black">
                    🏆
                  </div>
                )}
              </div>

              {/* Pastki nameplate banner */}
              <div
                className="w-full rounded-xl px-2.5 py-2 text-center"
                style={{ border: `1px solid ${preset.borderColor}` }}
              >
                <p
                  className="text-[11px] font-extrabold uppercase tracking-wider line-clamp-1 bg-clip-text text-transparent"
                  style={{ backgroundImage: preset.cssFoilGradient }}
                >
                  {title}
                </p>
                <p
                  className="mt-0.5 text-[8.5px] font-bold tracking-[0.22em] opacity-80"
                  style={{ color: preset.foilHex }}
                >
                  {tierLabel}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
})
