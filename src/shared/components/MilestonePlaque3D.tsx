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

  const [shaderReady, setShaderReady] = useState(false)
  const [shaderFailed, setShaderFailed] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const rotRef = useRef({ x: 0, y: 0 })
  const targetRotRef = useRef({ x: 0, y: 0 })
  const dragRef = useRef<{
    active: boolean
    pointerId: number | null
    startX: number
    startY: number
    startRotX: number
    startRotY: number
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startRotX: 0,
    startRotY: 0,
  })
  const hasInteractedRef = useRef(false)
  const animFrameRef = useRef<number | null>(null)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const badgeUrl = getBadgeUrl(achievement)
  const title = tt(achievement.titleKey)
  const isCompleted = progress ? progress.unlocked : unlocked
  const preset = getFoilPreset(achievement.tier, isCompleted)

  useEffect(() => {
    setShaderReady(false)
    setShaderFailed(false)
  }, [badgeUrl])

  // Yagona 60fps animatsiya sikli: kirish sweep + drag + nafas oluvchi tebranish
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    // Hero Entrance: ochilgan nishon -24deg burchakdan kirib kelib, birlamchi Gold Foil chaqnash beradi
    let entranceScale = isCompleted && !reducedMotion ? 0.84 : 1
    if (isCompleted && !reducedMotion) {
      rotRef.current = { x: 6, y: -24 }
      targetRotRef.current = { x: 0, y: 0 }
    } else {
      rotRef.current = { x: 0, y: 0 }
      targetRotRef.current = { x: 0, y: 0 }
    }

    let t = 0
    const animate = () => {
      if (!document.hidden) {
        if (!dragRef.current.active && !hasInteractedRef.current && !reducedMotion) {
          t += 0.022
          targetRotRef.current.y = Math.sin(t) * 16
          targetRotRef.current.x = Math.sin(t * 0.65) * 3.5
        }

        const ease = dragRef.current.active ? 0.35 : 0.12
        rotRef.current.x += (targetRotRef.current.x - rotRef.current.x) * ease
        rotRef.current.y += (targetRotRef.current.y - rotRef.current.y) * ease
        entranceScale += (1 - entranceScale) * 0.14

        const el = rootRef.current
        if (el) {
          el.style.transform = `scale3d(${entranceScale.toFixed(3)}, ${entranceScale.toFixed(3)}, 1) rotateX(${rotRef.current.x.toFixed(2)}deg) rotateY(${rotRef.current.y.toFixed(2)}deg)`
        }
      }
      animFrameRef.current = requestAnimationFrame(animate)
    }

    animFrameRef.current = requestAnimationFrame(animate)
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
    }
  }, [achievement.id, isCompleted])

  // Mobil touch + desktop mouse uchun window-level drag boshqaruvi
  // (barmoq elementdan chiqib ketsa yoki scroll aralashsa ham qotib qolmaydi)
  useEffect(() => {
    if (!interactive) return
    const container = containerRef.current
    if (!container) return

    const endDrag = () => {
      if (!dragRef.current.active) return
      dragRef.current.active = false
      dragRef.current.pointerId = null
      targetRotRef.current.x = 0
      targetRotRef.current.y = 0

      if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
      resetTimerRef.current = setTimeout(() => {
        hasInteractedRef.current = false
      }, 1200)
    }

    const onWindowPointerMove = (e: PointerEvent) => {
      const d = dragRef.current
      if (!d.active) return
      if (d.pointerId !== null && e.pointerId !== d.pointerId) return

      const dx = e.clientX - d.startX
      const dy = e.clientY - d.startY
      targetRotRef.current.y = Math.max(-38, Math.min(38, d.startRotY + dx * 0.45))
      targetRotRef.current.x = Math.max(-18, Math.min(18, d.startRotX - dy * 0.22))
    }

    const onWindowPointerUp = (e: PointerEvent) => {
      const d = dragRef.current
      if (!d.active) return
      if (d.pointerId !== null && e.pointerId !== d.pointerId) return
      endDrag()
    }

    // Touch WebView / Telegram da gorizontal surishni scroll yoki back-gesture olib qo'ymasligi uchun
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      const touch = e.touches[0]
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
      hasInteractedRef.current = true
      dragRef.current = {
        active: true,
        pointerId: null,
        startX: touch.clientX,
        startY: touch.clientY,
        startRotX: rotRef.current.x,
        startRotY: rotRef.current.y,
      }
    }

    const onTouchMove = (e: TouchEvent) => {
      const d = dragRef.current
      if (!d.active || e.touches.length !== 1) return
      e.preventDefault()
      const touch = e.touches[0]
      const dx = touch.clientX - d.startX
      const dy = touch.clientY - d.startY
      targetRotRef.current.y = Math.max(-38, Math.min(38, d.startRotY + dx * 0.48))
      targetRotRef.current.x = Math.max(-18, Math.min(18, d.startRotX - dy * 0.22))
    }

    const onTouchEnd = () => endDrag()

    window.addEventListener('pointermove', onWindowPointerMove, { passive: true })
    window.addEventListener('pointerup', onWindowPointerUp, { passive: true })
    window.addEventListener('pointercancel', onWindowPointerUp, { passive: true })
    window.addEventListener('blur', endDrag)

    container.addEventListener('touchstart', onTouchStart, { passive: true })
    container.addEventListener('touchmove', onTouchMove, { passive: false })
    container.addEventListener('touchend', onTouchEnd, { passive: true })
    container.addEventListener('touchcancel', onTouchEnd, { passive: true })

    return () => {
      window.removeEventListener('pointermove', onWindowPointerMove)
      window.removeEventListener('pointerup', onWindowPointerUp)
      window.removeEventListener('pointercancel', onWindowPointerUp)
      window.removeEventListener('blur', endDrag)

      container.removeEventListener('touchstart', onTouchStart)
      container.removeEventListener('touchmove', onTouchMove)
      container.removeEventListener('touchend', onTouchEnd)
      container.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [interactive])

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive || e.pointerType === 'touch') return
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current)
    hasInteractedRef.current = true
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startRotX: rotRef.current.x,
      startRotY: rotRef.current.y,
    }
  }, [interactive])

  const handleShaderReady = useCallback(() => setShaderReady(true), [])
  const handleShaderFallback = useCallback(() => {
    setShaderFailed(true)
    setShaderReady(false)
  }, [])

  return (
    <div
      ref={containerRef}
      data-no-swipe
      className={cn(
        'relative flex w-full flex-col items-center justify-center select-none touch-none py-2',
        interactive && 'cursor-grab active:cursor-grabbing',
        className,
      )}
      style={{ perspective: '900px', WebkitPerspective: '900px' }}
      onPointerDown={handlePointerDown}
    >
      {/* ── PLAQUE & ORBIT ANCHOR (Ixcham 216x224 — markazda turadi, pastga osilmaydi) ── */}
      <div className="relative flex items-center justify-center" style={{ width: 216, height: 224 }}>
        {/* ── Soft Dotted Hexagon Orbit (Original Taphey Showcase Style) ── */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none -z-10">
          <svg
            viewBox="0 0 280 300"
            className={cn(
              'w-[252px] h-[268px] pointer-events-none transition-opacity duration-300 shrink-0',
              isCompleted ? 'text-[rgb(var(--p-fg-rgb)/0.2)] opacity-90' : 'text-[rgb(var(--p-fg-rgb)/0.1)] opacity-45',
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

                {/* CORS / non-WebGL fallback holatida ham ishlaydigan toza diagonal foil jilosi */}
                {isCompleted && (!shaderReady || shaderFailed) && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-4 overflow-hidden rounded-full opacity-55 motion-reduce:hidden"
                  >
                    <div
                      className="w-1/2 h-full -skew-x-12 animate-[shimmer_3.6s_infinite_ease-in-out]"
                      style={{
                        background: `linear-gradient(90deg, transparent 0%, ${preset.foilHighlightHex}aa 50%, transparent 100%)`,
                      }}
                    />
                  </div>
                )}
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
