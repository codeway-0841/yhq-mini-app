import { useState, useRef, useCallback, useEffect, memo } from 'react'
import type { AchievementDef } from '../config/achievements'
import { getBadgeUrl } from '../config/achievements'
import { getFoilPreset } from '../config/achievement-foil'
import { useT } from '../i18n'
import { useAppStore } from '../store/useAppStore'
import { cn } from '../lib/cn'

interface MilestonePlaque3DProps {
  achievement: AchievementDef
  unlocked?: boolean
  progress?: { current: number; target: number; unlocked: boolean }
  className?: string
  interactive?: boolean
}

// Convert Hex color to RGBA
export function hexToRgba(hex: string, alpha: number): string {
  let c = hex.replace('#', '')
  if (c.length === 3) c = c.split('').map((x) => x + x).join('')
  const num = parseInt(c, 16)
  const r = (num >> 16) & 255
  const g = (num >> 8) & 255
  const b = num & 255
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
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

  // Original 3D rotation + subtle X tilt for realistic light reflection
  const [isDragging, setIsDragging] = useState(false)

  const rootRef = useRef<HTMLDivElement>(null)
  const rotRef = useRef({ x: 0, y: 0 })
  const targetRotRef = useRef({ x: 0, y: 0 })
  const dragStartRef = useRef({ x: 0, y: 0, startRotX: 0, startRotY: 0 })
  const draggingRef = useRef(false)
  const hasInteractedRef = useRef(false)
  const animFrameRef = useRef<number | null>(null)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const badgeUrl = getBadgeUrl(achievement)
  const title = tt(achievement.titleKey)
  const isCompleted = progress ? progress.unlocked : unlocked
  const preset = getFoilPreset(achievement.tier, isCompleted)

  // Direct DOM/CSS-variable update (60fps, zero React re-renders during animation/drag)
  const applyTransformAndFoil = useCallback((rx: number, ry: number) => {
    const el = rootRef.current
    if (!el) return
    el.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
    el.style.setProperty('--ry', `${ry.toFixed(2)}deg`)

    // Threads / Procreate Gold Foil physics:
    // Straight-on (0deg) = rich subtle metallic tone.
    // Tilted (|ry| / |rx| > 0) = sharp bright specular reflection sweeping across foil.
    const sheenPos = 50 + ry * 1.9 + rx * 0.8
    const tiltAmount = Math.min(1, Math.hypot(ry / 22, rx / 16))
    const specularOpacity = 0.28 + tiltAmount * 0.72
    const rimHighlight = 0.14 + tiltAmount * 0.42

    el.style.setProperty('--foil-pos', `${sheenPos.toFixed(1)}%`)
    el.style.setProperty('--foil-y-pos', `${(50 - rx * 2.1).toFixed(1)}%`)
    el.style.setProperty('--foil-op', specularOpacity.toFixed(3))
    el.style.setProperty('--foil-rim-op', rimHighlight.toFixed(3))
  }, [])

  // Gentle breathing sway (original horizontal sway + subtle light angle shift)
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let t = 0
    const animate = () => {
      if (!draggingRef.current) {
        if (!hasInteractedRef.current && !reducedMotion) {
          t += 0.022
          targetRotRef.current.y = Math.sin(t) * 14
          targetRotRef.current.x = Math.cos(t * 0.7) * 5
        }
        // Smooth spring back / follow
        rotRef.current.x += (targetRotRef.current.x - rotRef.current.x) * 0.12
        rotRef.current.y += (targetRotRef.current.y - rotRef.current.y) * 0.12
        applyTransformAndFoil(rotRef.current.x, rotRef.current.y)
      }
      animFrameRef.current = requestAnimationFrame(animate)
    }

    applyTransformAndFoil(0, 0)
    animFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
    }
  }, [applyTransformAndFoil])

  // Optional mobile gyroscope tilt (Android / Telegram WebApp)
  useEffect(() => {
    if (!interactive || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (draggingRef.current) return
      if (e.gamma === null || e.beta === null) return
      hasInteractedRef.current = true
      targetRotRef.current.y = Math.max(-24, Math.min(24, e.gamma * 0.7))
      targetRotRef.current.x = Math.max(-14, Math.min(14, (45 - e.beta) * 0.45))
    }

    window.addEventListener('deviceorientation', onOrientation, { passive: true })
    return () => window.removeEventListener('deviceorientation', onOrientation)
  }, [interactive])

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
    draggingRef.current = true
    hasInteractedRef.current = true
    setIsDragging(true)
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startRotX: rotRef.current.x,
      startRotY: rotRef.current.y,
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // ignore
    }
  }, [interactive])

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    const dx = e.clientX - dragStartRef.current.x
    const dy = e.clientY - dragStartRef.current.y

    const nextY = Math.max(-40, Math.min(40, dragStartRef.current.startRotY + dx * 0.45))
    const nextX = Math.max(-20, Math.min(20, dragStartRef.current.startRotX - dy * 0.25))

    rotRef.current.x = nextX
    rotRef.current.y = nextY
    targetRotRef.current.x = nextX
    targetRotRef.current.y = nextY
    applyTransformAndFoil(nextX, nextY)
  }, [applyTransformAndFoil])

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    draggingRef.current = false
    setIsDragging(false)
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      // ignore
    }

    // Smoothly spring back to center (0deg)
    targetRotRef.current.x = 0
    targetRotRef.current.y = 0

    // After 1.5s idle, resume gentle swaying
    resetTimerRef.current = setTimeout(() => {
      hasInteractedRef.current = false
    }, 1500)
  }, [])

  const maskStyle = badgeUrl
    ? {
        WebkitMaskImage: `url(${badgeUrl})`,
        maskImage: `url(${badgeUrl})`,
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
      }
    : undefined

  return (
    <div
      data-no-swipe
      className={cn(
        'relative flex flex-col items-center justify-center select-none touch-none py-6',
        interactive && 'cursor-grab active:cursor-grabbing',
        className,
      )}
      style={{ perspective: '900px', WebkitPerspective: '900px' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* ── PLAQUE & ORBIT ANCHOR (Original 232x248 transparent floating badge) ── */}
      <div className="relative flex items-center justify-center" style={{ width: 232, height: 248 }}>
        {/* ── Soft Dotted Hexagon Orbit (Original Taphey Showcase Style) ── */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none -z-10">
          <svg
            viewBox="0 0 280 300"
            className={cn(
              'w-[276px] h-[296px] pointer-events-none transition-opacity duration-300 shrink-0',
              isCompleted ? 'text-black/25 dark:text-white/25 opacity-90' : 'text-black/10 dark:text-white/10 opacity-40',
            )}
            aria-hidden="true"
          >
            <path
              d="M 158.8 38.4 L 235.2 84.5 Q 254.0 95.9 254.0 117.9 L 254.0 182.1 Q 254.0 204.1 235.2 215.5 L 158.8 261.6 Q 140.0 273.0 121.2 261.6 L 44.8 215.5 Q 26.0 204.1 26.0 182.1 L 26.0 117.9 Q 26.0 95.9 44.8 84.5 L 121.2 38.4 Q 140.0 27.0 158.8 38.4 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeDasharray="0.1 5.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* 3D ROOT OBJECT: Original badge artwork + Threads/Procreate PBR metallic foil sheen */}
        <div
          ref={rootRef}
          className="w-full h-full relative"
          style={{
            transformStyle: 'preserve-3d',
            transform: 'rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))',
            transition: isDragging ? 'none' : 'transform 0.08s linear',
            willChange: 'transform',
          }}
        >
          {/* ── 3D PHYSICAL DEPTH EXTRUSION SLICES (metallic edge tone when unlocked) ── */}
          {badgeUrl && [-4, 0, 3].map((z) => (
            <div
              key={z}
              className="absolute inset-0 pointer-events-none flex items-center justify-center"
              style={{
                transform: `translateZ(${z}px)`,
                filter: isCompleted
                  ? 'brightness(0.76) contrast(1.08) saturate(1.15)'
                  : 'grayscale(1) contrast(0.8) brightness(1.02)',
                opacity: isCompleted ? 0.95 : 0.22,
              }}
            >
              <img
                src={badgeUrl}
                alt=""
                loading="eager"
                decoding="async"
                draggable={false}
                className="w-full h-full object-contain pointer-events-none select-none"
              />
            </div>
          ))}

          {/* ── FRONT FACE: ORIGINAL BADGE ARTWORK at translateZ(7px) ── */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
            style={{
              transform: 'translateZ(7px)',
              filter: isCompleted
                ? 'drop-shadow(0 14px 22px rgba(0,0,0,0.16))'
                : 'drop-shadow(0 8px 18px rgba(0,0,0,0.06))',
            }}
          >
            {badgeUrl ? (
              <div className="relative w-full h-full">
                <img
                  src={badgeUrl}
                  alt={title}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className={cn(
                    'w-full h-full object-contain pointer-events-none select-none transition-all duration-300',
                    !isCompleted && 'grayscale opacity-40 contrast-80 brightness-100',
                  )}
                />

                {/* ── THREADS / PROCREATE GOLD FOIL SPECULAR LAYER (clipped strictly to badge alpha) ── */}
                {isCompleted && (
                  <>
                    {/* Layer 1: Low-roughness metallic reflection band sweeping with 3D angle */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        ...maskStyle,
                        mixBlendMode: 'color-dodge',
                        opacity: 'var(--foil-op, 0.35)',
                        background: `linear-gradient(
                          118deg,
                          transparent calc(var(--foil-pos, 50%) - 36%),
                          ${preset.foilDarkHex}33 calc(var(--foil-pos, 50%) - 18%),
                          ${preset.foilHex}88 calc(var(--foil-pos, 50%) - 6%),
                          ${preset.foilHighlightHex}cc var(--foil-pos, 50%),
                          ${preset.foilHex}88 calc(var(--foil-pos, 50%) + 6%),
                          ${preset.foilDarkHex}22 calc(var(--foil-pos, 50%) + 18%),
                          transparent calc(var(--foil-pos, 50%) + 36%)
                        )`,
                      }}
                    />

                    {/* Layer 2: Soft directional metallic sheen (gives rich ochre/gold contrast on tilt) */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        ...maskStyle,
                        mixBlendMode: 'soft-light',
                        opacity: 'var(--foil-rim-op, 0.25)',
                        background: `radial-gradient(
                          circle at var(--foil-pos, 50%) var(--foil-y-pos, 42%),
                          ${preset.foilHighlightHex} 0%,
                          ${preset.foilHex}aa 32%,
                          ${preset.foilDarkHex}55 68%,
                          transparent 100%
                        )`,
                      }}
                    />
                  </>
                )}
              </div>
            ) : (
              <div className="size-44 rounded-3xl bg-pprimary flex items-center justify-center text-white text-5xl font-black">
                🏆
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
})
