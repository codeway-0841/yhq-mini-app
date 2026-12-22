import { useState, useRef, useCallback, useEffect, memo } from 'react'
import type { AchievementDef } from '../config/achievements'
import { getBadgeUrl } from '../config/achievements'
import { getFoilPreset } from '../config/achievement-foil'
import { useT } from '../i18n'
import { useAppStore } from '../store/useAppStore'
import { cn } from '../lib/cn'
import BadgeFoilShader from './BadgeFoilShader'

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

  const [isDragging, setIsDragging] = useState(false)
  const [shaderReady, setShaderReady] = useState(false)
  const [shaderFailed, setShaderFailed] = useState(false)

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

  // Reset shader state when badgeUrl changes
  useEffect(() => {
    setShaderReady(false)
    setShaderFailed(false)
  }, [badgeUrl])

  const applyTransform = useCallback((rx: number, ry: number) => {
    const el = rootRef.current
    if (!el) return
    el.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
  }, [])

  // Sokin nafas oluvchi 3D tebranish (gorizontal Y + juda yumshoq X — hech qachon pastga osilmaydi)
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let t = 0
    const animate = () => {
      if (!document.hidden && !draggingRef.current) {
        if (!hasInteractedRef.current && !reducedMotion) {
          t += 0.022
          targetRotRef.current.y = Math.sin(t) * 16
          targetRotRef.current.x = Math.sin(t * 0.65) * 3.5
        }
        rotRef.current.x += (targetRotRef.current.x - rotRef.current.x) * 0.12
        rotRef.current.y += (targetRotRef.current.y - rotRef.current.y) * 0.12
        applyTransform(rotRef.current.x, rotRef.current.y)
      }
      animFrameRef.current = requestAnimationFrame(animate)
    }

    applyTransform(0, 0)
    animFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
    }
  }, [applyTransform])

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

    const nextY = Math.max(-36, Math.min(36, dragStartRef.current.startRotY + dx * 0.42))
    const nextX = Math.max(-16, Math.min(16, dragStartRef.current.startRotX - dy * 0.22))

    rotRef.current.x = nextX
    rotRef.current.y = nextY
    targetRotRef.current.x = nextX
    targetRotRef.current.y = nextY
    applyTransform(nextX, nextY)
  }, [applyTransform])

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    draggingRef.current = false
    setIsDragging(false)
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      // ignore
    }

    targetRotRef.current.x = 0
    targetRotRef.current.y = 0

    resetTimerRef.current = setTimeout(() => {
      hasInteractedRef.current = false
    }, 1200)
  }, [])

  const handleShaderReady = useCallback(() => setShaderReady(true), [])
  const handleShaderFallback = useCallback(() => {
    setShaderFailed(true)
    setShaderReady(false)
  }, [])

  return (
    <div
      data-no-swipe
      className={cn(
        'relative flex flex-col items-center justify-center select-none touch-none py-2',
        interactive && 'cursor-grab active:cursor-grabbing',
        className,
      )}
      style={{ perspective: '900px', WebkitPerspective: '900px' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* ── PLAQUE & ORBIT ANCHOR (Ixcham 216x224 — markazda turadi, pastga osilmaydi) ── */}
      <div className="relative flex items-center justify-center" style={{ width: 216, height: 224 }}>
        {/* ── Soft Dotted Hexagon Orbit (Original Taphey Showcase Style) ── */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none -z-10">
          <svg
            viewBox="0 0 280 300"
            className={cn(
              'w-[252px] h-[268px] pointer-events-none transition-opacity duration-300 shrink-0',
              isCompleted ? 'text-pfg/20 opacity-90' : 'text-pfg/10 opacity-45',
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

        {/* 3D ROOT OBJECT */}
        <div
          ref={rootRef}
          className="w-full h-full relative"
          style={{
            transformStyle: 'preserve-3d',
            transition: isDragging ? 'none' : undefined,
            willChange: 'transform',
          }}
        >
          {/* ── ZICH 3D QALINLIK QATLAMLARI (orasi uzilmasdan silliq qirra beradi) ── */}
          {badgeUrl && [-3, -1.5, 0, 1.5].map((z) => (
            <div
              key={z}
              className="absolute inset-0 pointer-events-none flex items-center justify-center"
              style={{
                transform: `translateZ(${z}px)`,
                filter: isCompleted
                  ? 'brightness(0.72) contrast(1.08) saturate(1.1)'
                  : 'grayscale(1) contrast(0.8) brightness(0.95)',
                opacity: isCompleted ? 0.92 : 0.2,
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

          {/* ── OLD YUZASI: WebGL PBR Gold Foil Shader (asl shaffof nishon 1:1) + <img> fallback ── */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
            style={{
              transform: 'translateZ(3.5px)',
              filter: isCompleted
                ? 'drop-shadow(0 12px 20px rgba(0,0,0,0.18))'
                : 'drop-shadow(0 6px 14px rgba(0,0,0,0.06))',
            }}
          >
            {badgeUrl ? (
              <div className="relative w-full h-full">
                {/* WebGL PBR Gold Foil (Sobel normal + GGX specular + anisotropic glint) */}
                {!shaderFailed && (
                  <div
                    className={cn(
                      'absolute inset-0 transition-opacity duration-200',
                      shaderReady ? 'opacity-100' : 'opacity-0',
                    )}
                  >
                    <BadgeFoilShader
                      badgeUrl={badgeUrl}
                      preset={preset}
                      unlocked={isCompleted}
                      rotRef={rotRef}
                      onReady={handleShaderReady}
                      onFallback={handleShaderFallback}
                    />
                  </div>
                )}

                {/* Asl <img> (WebGL yuklanguncha, yoki WebGL/CORS fallback & a11y uchun) */}
                <img
                  src={badgeUrl}
                  alt={title}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className={cn(
                    'w-full h-full object-contain pointer-events-none select-none transition-opacity duration-200',
                    shaderReady && !shaderFailed ? 'opacity-0' : 'opacity-100',
                    !isCompleted && 'grayscale opacity-40 contrast-80 brightness-100',
                  )}
                />
              </div>
            ) : (
              <div className="size-40 rounded-3xl bg-pprimary flex items-center justify-center text-white text-5xl font-black">
                🏆
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
})
