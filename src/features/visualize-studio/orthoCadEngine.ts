import {
  ACCENT_TOKENS,
  MONOCHROME_TOKENS,
  type AccentKey,
  type MonochromeKey,
  type ProjectedPoint,
  type StudioCameraPreset,
  type StudioTheme,
} from './studioTypes'

export interface Vec3 {
  x: number
  y: number
  z: number
}

interface RenderFace {
  pts: { x: number; y: number }[]
  depth: number
  fill: string
  stroke: string
  lineWidth: number
  alpha: number
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const n = parseInt(clean, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function shadeColor(hex: string, factor: number, alpha = 1): string {
  const [r, g, b] = hexToRgb(hex)
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)))
  return `rgba(${clamp(r * factor)}, ${clamp(g * factor)}, ${clamp(b * factor)}, ${alpha.toFixed(3)})`
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1
  return { x: v.x / len, y: v.y / len, z: v.z / len }
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  }
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }
}

/**
 * Pure 3D Orthographic Matte-Clay CAD Renderer (zero external WebGL/Three.js deps).
 * Implements 4-point museum lighting, architectural dark contour edges,
 * Dim & Illuminate part focus, and 3D-to-2D callout projection.
 */
export class OrthoCadRenderer {
  private faces: RenderFace[] = []
  private anchors = new Map<string, ProjectedPoint>()
  private width = 360
  private height = 360
  private scale = 32
  private cam: Required<StudioCameraPreset> = {
    yaw: -0.55,
    pitch: 0.42,
    zoom: 1,
    panX: 0,
    panY: 0,
  }
  private theme: StudioTheme = 'light'
  private focusSet: Set<string> | null = null
  private accentMap: Partial<Record<string, AccentKey>> = {}
  private revealSet: Set<string> | null = null

  // 4-point museum studio lights (key, fill, rim, bounce)
  private readonly keyLight = normalize({ x: 0.55, y: 0.85, z: 0.5 })
  private readonly fillLight = normalize({ x: -0.7, y: 0.35, z: 0.45 })
  private readonly rimLight = normalize({ x: -0.2, y: 0.4, z: -0.85 })

  beginFrame(
    width: number,
    height: number,
    cam: StudioCameraPreset,
    theme: StudioTheme,
    focus: readonly string[] | null,
    accents: Partial<Record<string, AccentKey>> | undefined,
    reveal: readonly string[] | null | undefined,
  ) {
    this.faces = []
    this.anchors.clear()
    this.width = width
    this.height = height
    this.scale = Math.min(width, height) * 0.095 * cam.zoom
    this.cam = {
      yaw: cam.yaw,
      pitch: cam.pitch,
      zoom: cam.zoom,
      panX: cam.panX ?? 0,
      panY: cam.panY ?? 0,
    }
    this.theme = theme
    this.focusSet = focus ? new Set(focus) : null
    this.accentMap = accents ?? {}
    this.revealSet = reveal ? new Set(reveal) : null
  }

  isRevealed(partId: string): boolean {
    if (!this.revealSet) return true
    return this.revealSet.has(partId)
  }

  private partStyle(partId: string, base: MonochromeKey | AccentKey): { hex: string; alpha: number; focused: boolean } {
    const isFocused = this.focusSet ? this.focusSet.has(partId) : false
    const isDimmed = this.focusSet !== null && !isFocused
    const accentOverride = isFocused ? this.accentMap[partId] : undefined
    const hex = accentOverride
      ? ACCENT_TOKENS[accentOverride]
      : base in ACCENT_TOKENS
        ? ACCENT_TOKENS[base as AccentKey]
        : MONOCHROME_TOKENS[base as MonochromeKey]
    return {
      hex,
      alpha: isDimmed ? 0.3 : 1,
      focused: isFocused,
    }
  }

  project(p: Vec3): ProjectedPoint {
    const cy = Math.cos(this.cam.yaw)
    const sy = Math.sin(this.cam.yaw)
    const cp = Math.cos(this.cam.pitch)
    const sp = Math.sin(this.cam.pitch)

    // Rotate around Y (yaw)
    const x1 = p.x * cy - p.z * sy
    const z1 = p.x * sy + p.z * cy
    // Rotate around X (pitch)
    const y2 = p.y * cp - z1 * sp
    const z2 = p.y * sp + z1 * cp

    const sx = this.width * 0.5 + (x1 + this.cam.panX) * this.scale
    const syScreen = this.height * 0.56 - (y2 + this.cam.panY) * this.scale
    return {
      x: sx,
      y: syScreen,
      depth: z2,
      visible: sx > -40 && sx < this.width + 40 && syScreen > -40 && syScreen < this.height + 40,
    }
  }

  registerAnchor(id: string, p: Vec3) {
    this.anchors.set(id, this.project(p))
  }

  getAnchor(id: string): ProjectedPoint | null {
    return this.anchors.get(id) ?? null
  }

  /** Draw a Matte-Clay 3D CAD box with 4-point lighting and crisp architectural contour edges */
  addBox(
    partId: string,
    center: Vec3,
    size: Vec3,
    base: MonochromeKey | AccentKey = 'clayLight',
    rotZ = 0,
  ) {
    if (!this.isRevealed(partId)) return
    const { hex, alpha, focused } = this.partStyle(partId, base)
    const hx = size.x / 2
    const hy = size.y / 2
    const hz = size.z / 2
    const cz = Math.cos(rotZ)
    const sz = Math.sin(rotZ)

    const raw: Vec3[] = [
      { x: -hx, y: -hy, z: -hz },
      { x: hx, y: -hy, z: -hz },
      { x: hx, y: hy, z: -hz },
      { x: -hx, y: hy, z: -hz },
      { x: -hx, y: -hy, z: hz },
      { x: hx, y: -hy, z: hz },
      { x: hx, y: hy, z: hz },
      { x: -hx, y: hy, z: hz },
    ]

    const verts: Vec3[] = raw.map((v) => ({
      x: center.x + v.x * cz - v.y * sz,
      y: center.y + v.x * sz + v.y * cz,
      z: center.z + v.z,
    }))

    const quads: [number, number, number, number][] = [
      [0, 1, 2, 3], // back
      [4, 7, 6, 5], // front
      [0, 4, 5, 1], // bottom
      [3, 2, 6, 7], // top
      [0, 3, 7, 4], // left
      [1, 5, 6, 2], // right
    ]

    const edgeColor =
      this.theme === 'dark'
        ? focused
          ? 'rgba(255,255,255,0.55)'
          : 'rgba(20,24,31,0.75)'
        : focused
          ? 'rgba(20,24,31,0.65)'
          : 'rgba(42,47,58,0.45)'

    for (const [a, b, c, d] of quads) {
      const va = verts[a]
      const vb = verts[b]
      const vc = verts[c]
      const vd = verts[d]
      const n = normalize(cross(sub(vb, va), sub(vc, va)))
      const pa = this.project(va)
      const pb = this.project(vb)
      const pc = this.project(vc)
      const pd = this.project(vd)
      const depth = (pa.depth + pb.depth + pc.depth + pd.depth) / 4

      // 4-point museum lighting (light-faithful in dark mode too!)
      const key = Math.max(0, dot(n, this.keyLight)) * 0.42
      const fill = Math.max(0, dot(n, this.fillLight)) * 0.22
      const rim = Math.max(0, dot(n, this.rimLight)) * (this.theme === 'dark' ? 0.26 : 0.12)
      const ambient = this.theme === 'dark' ? 0.56 : 0.64
      const lit = Math.min(1.18, ambient + key + fill + rim)

      this.faces.push({
        pts: [pa, pb, pc, pd],
        depth,
        fill: shadeColor(hex, lit, alpha),
        stroke: edgeColor,
        lineWidth: focused ? 1.25 : 0.9,
        alpha,
      })
    }
  }

  flush(ctx: CanvasRenderingContext2D) {
    // Painter's sort back-to-front
    this.faces.sort((a, b) => a.depth - b.depth)
    for (const f of this.faces) {
      ctx.beginPath()
      ctx.moveTo(f.pts[0].x, f.pts[0].y)
      for (let i = 1; i < f.pts.length; i++) {
        ctx.lineTo(f.pts[i].x, f.pts[i].y)
      }
      ctx.closePath()
      ctx.fillStyle = f.fill
      ctx.fill()
      ctx.strokeStyle = f.stroke
      ctx.lineWidth = f.lineWidth
      ctx.lineJoin = 'round'
      ctx.stroke()
    }
  }

  /** Draw a 3D shaded matte-clay sphere directly after flush (with studio specular highlight) */
  drawSphere(
    ctx: CanvasRenderingContext2D,
    partId: string,
    center: Vec3,
    radiusUnits: number,
    base: MonochromeKey | AccentKey = 'clayLight',
  ) {
    if (!this.isRevealed(partId)) return
    const { hex, alpha } = this.partStyle(partId, base)
    const p = this.project(center)
    const r = Math.max(4, radiusUnits * this.scale)
    const grad = ctx.createRadialGradient(p.x - r * 0.32, p.y - r * 0.35, r * 0.1, p.x, p.y, r)
    grad.addColorStop(0, shadeColor('#ffffff', 1, alpha))
    grad.addColorStop(0.35, shadeColor(hex, 1.05, alpha))
    grad.addColorStop(1, shadeColor(hex, 0.58, alpha))

    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.fillStyle = grad
    ctx.fill()
    ctx.strokeStyle = this.theme === 'dark' ? `rgba(255,255,255,${0.35 * alpha})` : `rgba(30,41,59,${0.48 * alpha})`
    ctx.lineWidth = 1.1
    ctx.stroke()
  }

  /** Draw a 3D polyline / volumetric ribbon */
  drawPolyline(
    ctx: CanvasRenderingContext2D,
    partId: string,
    points: Vec3[],
    accent: AccentKey,
    widthPx = 2.6,
    dashed = false,
    glow = false,
  ) {
    if (!this.isRevealed(partId) || points.length < 2) return
    const { alpha } = this.partStyle(partId, accent)
    const hex = ACCENT_TOKENS[accent]
    const projected = points.map((pt) => this.project(pt))

    if (glow) {
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(projected[0].x, projected[0].y)
      for (let i = 1; i < projected.length; i++) ctx.lineTo(projected[i].x, projected[i].y)
      ctx.strokeStyle = shadeColor(hex, 1, 0.22 * alpha)
      ctx.lineWidth = widthPx * 3.8
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.stroke()
      ctx.restore()
    }

    ctx.save()
    ctx.beginPath()
    ctx.moveTo(projected[0].x, projected[0].y)
    for (let i = 1; i < projected.length; i++) ctx.lineTo(projected[i].x, projected[i].y)
    ctx.strokeStyle = shadeColor(hex, 1, alpha)
    ctx.lineWidth = widthPx
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    if (dashed) ctx.setLineDash([6, 4])
    ctx.stroke()
    ctx.restore()
  }

  /** Draw a 3D vector arrow with arrowhead */
  drawArrow(
    ctx: CanvasRenderingContext2D,
    partId: string,
    from: Vec3,
    to: Vec3,
    accent: AccentKey,
  ) {
    if (!this.isRevealed(partId)) return
    const { alpha } = this.partStyle(partId, accent)
    const hex = ACCENT_TOKENS[accent]
    const a = this.project(from)
    const b = this.project(to)
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len = Math.hypot(dx, dy)
    if (len < 4) return
    const ang = Math.atan2(dy, dx)

    ctx.save()
    ctx.strokeStyle = shadeColor(hex, 1, alpha)
    ctx.fillStyle = shadeColor(hex, 1, alpha)
    ctx.lineWidth = 2.6
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()

    const head = 8
    ctx.beginPath()
    ctx.moveTo(b.x, b.y)
    ctx.lineTo(b.x - head * Math.cos(ang - 0.45), b.y - head * Math.sin(ang - 0.45))
    ctx.lineTo(b.x - head * Math.cos(ang + 0.45), b.y - head * Math.sin(ang + 0.45))
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }
}
