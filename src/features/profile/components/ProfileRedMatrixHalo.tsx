import { memo, useEffect, useRef } from 'react'
import { useAppStore } from '../../../shared/store/useAppStore'
import {
  getProfileGlowPalette,
  getProfileGlowAnim,
  type ProfileGlowId,
  type ProfileGlowAnimId,
} from '../config/profile-glow'

interface MatrixCell {
  cx: number
  cy: number
  dx: number
  dy: number
  dist: number
  normDist: number
  angle: number
  radialEnv: number
  phase: number
  speed: number
  hotSeed: number
}

// Kengaytirilgan nozik LED nuqta-matritsa: yon va tepada hashamatli yoyiladi,
// pastki chetida (ism orqasida) yumshoq so'nib matnni toza saqlaydi.
const SIZE = 252
const CENTER = SIZE / 2
const STEP = 5.0
const DOT_MIN = 0.85
const DOT_MAX = 3.2
const INNER_R = 42
const OUTER_R = 118

function hash2d(ix: number, iy: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

function buildCells(): MatrixCell[] {
  const cells: MatrixCell[] = []
  const half = Math.floor(OUTER_R / STEP)
  for (let gx = -half; gx <= half; gx += 1) {
    for (let gy = -half; gy <= half; gy += 1) {
      const dx = gx * STEP
      const dy = gy * STEP
      const dist = Math.hypot(dx, dy)
      if (dist < INNER_R || dist > OUTER_R) continue
      const h1 = hash2d(gx, gy)
      const h2 = hash2d(gx + 37, gy - 19)
      const h3 = hash2d(gx - 53, gy + 71)
      const normDist = (dist - INNER_R) / (OUTER_R - INNER_R)
      const t = Math.max(0, 1 - normDist)
      // Pastki chetda (ism ustida) yumshoq so'nish — keng halqa matnni yopib qo'ymaydi
      const bottomClearance = dy > 66 ? Math.max(0, 1 - (dy - 66) / 36) : 1
      const radialEnv = Math.pow(t, 1.38) * bottomClearance
      if (radialEnv < 0.03) continue
      if (t < 0.26 && h1 > t * 3.1) continue
      cells.push({
        cx: CENTER + dx,
        cy: CENTER + dy,
        dx,
        dy,
        dist,
        normDist,
        angle: Math.atan2(dy, dx),
        radialEnv,
        phase: h1 * Math.PI * 2,
        speed: 1.3 + h2 * 2.5,
        hotSeed: h3,
      })
    }
  }
  return cells
}

const CELLS = buildCells()

function isLightMode(): boolean {
  if (typeof document === 'undefined') return false
  return document.body.dataset.theme === 'light' || document.documentElement.dataset.theme === 'light'
}

function lerpChannel(a: number, b: number, k: number): number {
  return Math.round(a + (b - a) * Math.max(0, Math.min(1, k)))
}

/** Har bir nuqta uchun 6 xil animatsiya rejimidan intensivlik, cho'qqi va o'lcham ulushini hisoblaydi. */
function sampleCellAnimation(
  anim: ProfileGlowAnimId,
  c: MatrixCell,
  t: number,
): { intensity: number; peak: number; size: number } {
  const twinkle = 0.5 + 0.5 * Math.sin(t * c.speed + c.phase)

  switch (anim) {
    case 'breathe': {
      // Apple Watch Mindfulness: butun halqa sokin va chuqur nafas oladi
      const breath = 0.5 - 0.5 * Math.cos(t * 1.45)
      const reach = 0.38 + breath * 0.72
      const band = Math.max(0, 1 - Math.abs(c.normDist - reach * 0.72) * 1.35)
      const glow = 0.28 + 0.52 * breath + 0.36 * band * band
      const spark = twinkle > 0.88 && c.hotSeed > 0.5 ? (twinkle - 0.88) / 0.12 : 0
      return {
        intensity: c.radialEnv * (glow + 0.3 * spark),
        peak: breath * 0.58 + band * 0.32 + spark * 0.7,
        size: c.radialEnv * (0.28 + 0.62 * breath + 0.34 * band),
      }
    }

    case 'orbit': {
      // Ikki qarama-qarshi yorqin nur oqimi avatar atrofida silliq aylanadi
      const a1 = Math.cos(c.angle - t * 1.45)
      const a2 = Math.cos(c.angle - t * 1.45 + Math.PI)
      const lobe1 = Math.pow(Math.max(0, a1), 2.4)
      const lobe2 = Math.pow(Math.max(0, a2), 3.0) * 0.72
      const beam = Math.max(lobe1, lobe2)
      const pulse = 0.5 + 0.5 * Math.sin(c.dist * 0.09 - t * 2.0)
      const spark = twinkle > 0.86 && c.hotSeed > 0.48 ? ((twinkle - 0.86) / 0.14) * beam : 0
      return {
        intensity: c.radialEnv * (0.2 + 0.82 * beam + 0.18 * pulse + 0.4 * spark),
        peak: beam * 0.86 + spark * 0.8,
        size: c.radialEnv * (0.24 + 0.92 * beam + 0.14 * pulse),
      }
    }

    case 'stars': {
      // Ahead tungi yulduzlar: har nuqta mustaqil mayin yonib-o'chadi va uchqunlaydi
      const slow = 0.5 + 0.5 * Math.sin(t * (0.9 + c.hotSeed * 2.1) + c.phase * 1.7)
      const shimmer = Math.pow(twinkle, 2.2)
      const spark = twinkle > 0.8 && c.hotSeed > 0.34 ? (twinkle - 0.8) / 0.2 : 0
      return {
        intensity: c.radialEnv * (0.18 + 0.46 * slow + 0.5 * shimmer + 0.55 * spark),
        peak: shimmer * 0.55 + spark * 0.95,
        size: c.radialEnv * (0.22 + 0.52 * slow + 0.56 * shimmer + 0.3 * spark),
      }
    }

    case 'spiral': {
      // 3 qanotli galaktika spirali: markazdan buralib tashqariga silliq oqadi
      const arm = 0.5 + 0.5 * Math.sin(c.angle * 3 - c.dist * 0.088 + t * 2.35)
      const crest = Math.pow(arm, 2.1)
      const spark = twinkle > 0.86 && c.hotSeed > 0.46 ? ((twinkle - 0.86) / 0.14) * crest : 0
      return {
        intensity: c.radialEnv * (0.18 + 0.84 * crest + 0.36 * spark),
        peak: crest * 0.85 + spark * 0.78,
        size: c.radialEnv * (0.2 + 0.98 * crest + 0.16 * spark),
      }
    }

    case 'wave': {
      // Diagonal ipak oqim: yuqori-o'ngdan pastki-chapga aurora bo'ylab oqadi
      const proj = (c.dx - c.dy) * 0.068
      const w1 = 0.5 + 0.5 * Math.sin(proj + t * 2.55)
      const crest = Math.pow(w1, 1.9)
      const w2 = 0.5 + 0.5 * Math.sin((c.dx + c.dy) * 0.045 - t * 1.4)
      const flow = crest * 0.78 + w2 * 0.22
      const spark = twinkle > 0.86 && c.hotSeed > 0.45 ? ((twinkle - 0.86) / 0.14) * crest : 0
      return {
        intensity: c.radialEnv * (0.18 + 0.8 * flow + 0.36 * spark),
        peak: crest * 0.78 + w2 * 0.18 + spark * 0.78,
        size: c.radialEnv * (0.22 + 0.96 * flow + 0.16 * spark),
      }
    }

    case 'ripple':
    default: {
      // Suv tomchisi to'lqini: markazdan tashqariga kengayib-kichrayib tarqaluvchi halqalar
      const r1 = 0.5 + 0.5 * Math.sin(c.dist * 0.13 - t * 2.85)
      const crest = Math.pow(r1, 1.85)
      const r2 = 0.5 + 0.5 * Math.sin(c.dist * 0.068 - t * 1.55 + 1.1)
      const ripple = crest * 0.78 + r2 * 0.22
      const spark = twinkle > 0.85 && c.hotSeed > 0.45 ? ((twinkle - 0.85) / 0.15) * (0.4 + 0.6 * crest) : 0
      return {
        intensity: c.radialEnv * (0.18 + 0.78 * ripple + 0.38 * spark),
        peak: crest * 0.62 + r2 * 0.18 + spark * 0.82,
        size: c.radialEnv * (0.22 + 0.98 * ripple + 0.22 * spark),
      }
    }
  }
}

/**
 * Profil avatari atrofidagi jonli LED nuqta-matritsa halqasi.
 * 6 ta rang (`profileGlow`) × 6 ta animatsiya (`profileGlowAnim`) rejimini
 * 60fps silliq ijro etadi; `noAnimation` / `prefers-reduced-motion` da statik.
 */
export const ProfileRedMatrixHalo = memo(function ProfileRedMatrixHalo({
  glowId,
  animId,
}: {
  glowId?: ProfileGlowId
  animId?: ProfileGlowAnimId
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const noAnimation = useAppStore((s) => s.settings.noAnimation)
  const storeGlow = useAppStore((s) => s.settings.profileGlow)
  const storeAnim = useAppStore((s) => s.settings.profileGlowAnim)
  const theme = useAppStore((s) => s.settings.theme)
  const palette = getProfileGlowPalette(glowId ?? storeGlow)
  const anim = getProfileGlowAnim(animId ?? storeAnim)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(SIZE * dpr)
    canvas.height = Math.round(SIZE * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    const shouldAnimate = !noAnimation && !reducedMotion
    const { low, mid, high, spark: sparkRgb, light: lightRgb, lightDeep } = palette.matrix

    const draw = (timeSec: number) => {
      ctx.clearRect(0, 0, SIZE, SIZE)
      const light = isLightMode()

      for (let i = 0; i < CELLS.length; i += 1) {
        const c = CELLS[i]
        const { intensity, peak, size } = sampleCellAnimation(anim.id, c, timeSec)
        if (intensity < 0.035) continue

        const heat = c.radialEnv * 0.36 + peak * 0.84
        let r: number
        let g: number
        let b: number

        if (light) {
          const k = Math.min(1, heat * 0.72)
          r = lerpChannel(lightRgb[0], lightDeep[0], k)
          g = lerpChannel(lightRgb[1], lightDeep[1], k)
          b = lerpChannel(lightRgb[2], lightDeep[2], k)
        } else if (heat > 1.0) {
          const k = Math.min(1, (heat - 1.0) * 2.0)
          r = lerpChannel(high[0], sparkRgb[0], k)
          g = lerpChannel(high[1], sparkRgb[1], k)
          b = lerpChannel(high[2], sparkRgb[2], k)
        } else if (heat > 0.55) {
          const k = (heat - 0.55) / 0.45
          r = lerpChannel(mid[0], high[0], k)
          g = lerpChannel(mid[1], high[1], k)
          b = lerpChannel(mid[2], high[2], k)
        } else {
          const k = Math.max(0, heat / 0.55)
          r = lerpChannel(low[0], mid[0], k)
          g = lerpChannel(low[1], mid[1], k)
          b = lerpChannel(low[2], mid[2], k)
        }

        const alpha = light
          ? Math.min(0.95, 0.2 + intensity * 1.15)
          : Math.min(0.98, 0.16 + intensity * 1.12)
        const dotSize = DOT_MIN + Math.min(1, size) * (DOT_MAX - DOT_MIN)
        const halfDot = dotSize * 0.5
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`
        ctx.fillRect(c.cx - halfDot, c.cy - halfDot, dotSize, dotSize)
      }
    }

    draw(1.35)
    if (!shouldAnimate) return

    let raf = 0
    let startTs = 0
    const tick = (ts: number) => {
      if (!startTs) startTs = ts
      if (!document.hidden) {
        draw((ts - startTs) / 1000)
      }
      raf = window.requestAnimationFrame(tick)
    }
    raf = window.requestAnimationFrame(tick)

    return () => {
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [noAnimation, palette, anim.id, theme])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="profile-red-matrix-halo"
      data-glow={palette.id}
      data-anim={anim.id}
      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none"
      style={{ width: SIZE, height: SIZE }}
    />
  )
})
