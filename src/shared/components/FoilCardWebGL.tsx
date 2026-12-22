import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { FoilMaterialPreset } from '../config/achievement-foil'

export interface FoilCardWebGLProps {
  badgeUrl: string | null
  title: string
  tierLabel: string
  preset: FoilMaterialPreset
  unlocked: boolean
  /** Tashqi drag/tilt burchaklari (radianlarda) ref orqali — 60fps re-rendersiz */
  rotationTargetRef: React.MutableRefObject<{ x: number; y: number; dragging: boolean }>
  onWebGLReady?: () => void
  onWebGLError?: () => void
}

const TEX_W = 512
const TEX_H = 720
const CARD_W = 2.0
const CARD_H = 2.82
const CARD_RADIUS = 0.16
const CARD_DEPTH = 0.055

/** Yumaloq to'rtburchak 2D Shape (ExtrudeGeometry uchun) */
function createRoundedCardShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w / 2
  const hh = h / 2
  const shape = new THREE.Shape()
  shape.moveTo(-hw + r, -hh)
  shape.lineTo(hw - r, -hh)
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r)
  shape.lineTo(hw, hh - r)
  shape.quadraticCurveTo(hw, hh, hw - r, hh)
  shape.lineTo(-hw + r, hh)
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r)
  shape.lineTo(-hw, -hh + r)
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh)
  return shape
}

/** Rounded rect helper for Canvas 2D */
function strokeRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
  ctx.stroke()
}

/** 4-qirrali nozik yulduzcha (foil bezak) */
function drawSparkStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(cx, cy - r)
  ctx.quadraticCurveTo(cx, cy, cx + r, cy)
  ctx.quadraticCurveTo(cx, cy, cx, cy + r)
  ctx.quadraticCurveTo(cx, cy, cx - r, cy)
  ctx.quadraticCurveTo(cx, cy, cx, cy - r)
  ctx.closePath()
  ctx.fill()
}

/** Burchak medalyoni va naqshli shoxcha */
function drawCornerOrnament(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flipX: number,
  flipY: number,
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(flipX, flipY)

  // Kichik doira + markaziy nuqta
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.arc(0, 0, 11, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, 0, 3.6, 0, Math.PI * 2)
  ctx.fill()

  // Burchakdan taraluvchi nozik qavs chiziqlar
  ctx.lineWidth = 2.0
  ctx.beginPath()
  ctx.moveTo(15, 0)
  ctx.quadraticCurveTo(32, 0, 44, 10)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(0, 15)
  ctx.quadraticCurveTo(0, 32, 10, 44)
  ctx.stroke()

  ctx.restore()
}

/**
 * Barcha metallik foil elementlarni berilgan Canvas kontekstiga chizadi.
 * Shu funksiya 3 marta chaqiriladi:
 *  - albedo (foilHex rangi)
 *  - metalnessMap (oq = 100% metall)
 *  - roughnessMap (qora-kulrang = 6–14% roughness, ko'zgusimon jilo)
 */
function drawFoilOrnaments(
  ctx: CanvasRenderingContext2D,
  fillStyle: string,
  strokeStyle: string,
  title: string,
  tierLabel: string,
) {
  ctx.save()
  ctx.fillStyle = fillStyle
  ctx.strokeStyle = strokeStyle
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // 1. Tashqi va ichki qo'shaloq nozik ramka
  ctx.lineWidth = 5
  strokeRoundedRect(ctx, 22, 22, TEX_W - 44, TEX_H - 44, 30)

  ctx.lineWidth = 2.2
  strokeRoundedRect(ctx, 36, 36, TEX_W - 72, TEX_H - 72, 22)

  // 2. 4 burchak medalyonlari
  drawCornerOrnament(ctx, 52, 52, 1, 1)
  drawCornerOrnament(ctx, TEX_W - 52, 52, -1, 1)
  drawCornerOrnament(ctx, 52, TEX_H - 52, 1, -1)
  drawCornerOrnament(ctx, TEX_W - 52, TEX_H - 52, -1, -1)

  // 3. Tepada kichik toj/oy bezagi va yulduzchalar
  drawSparkStar(ctx, TEX_W / 2, 68, 12)
  drawSparkStar(ctx, TEX_W / 2 - 42, 68, 5.5)
  drawSparkStar(ctx, TEX_W / 2 + 42, 68, 5.5)

  // Yuqori markaziy chiziqchalar
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(TEX_W / 2 - 110, 68)
  ctx.lineTo(TEX_W / 2 - 58, 68)
  ctx.moveTo(TEX_W / 2 + 58, 68)
  ctx.lineTo(TEX_W / 2 + 110, 68)
  ctx.stroke()

  // 4. Markaziy nishon atrofidagi konsentrik foil halo (tarot/collector uslub)
  const cx = TEX_W / 2
  const cy = 296
  ctx.lineWidth = 3.2
  ctx.beginPath()
  ctx.arc(cx, cy, 166, 0, Math.PI * 2)
  ctx.stroke()

  ctx.lineWidth = 1.6
  ctx.setLineDash([4, 10])
  ctx.beginPath()
  ctx.arc(cx, cy, 180, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])

  // Yon bezak yulduzchalar
  drawSparkStar(ctx, 64, cy, 7)
  drawSparkStar(ctx, TEX_W - 64, cy, 7)
  drawSparkStar(ctx, 94, 152, 5)
  drawSparkStar(ctx, TEX_W - 94, 152, 5)
  drawSparkStar(ctx, 94, 444, 5)
  drawSparkStar(ctx, TEX_W - 94, 444, 5)

  // 5. Pastki nom plastinkasi (nameplate banner — LYRA uslubi)
  const bannerY = 524
  ctx.lineWidth = 2.6
  strokeRoundedRect(ctx, 62, bannerY, TEX_W - 124, 96, 18)

  // Banner ichki burchak chiziqlari
  ctx.lineWidth = 1.4
  strokeRoundedRect(ctx, 70, bannerY + 8, TEX_W - 140, 80, 12)

  // Yutuq nomi (qisqartirib, o'qishli qilib joylash)
  const cleanTitle = title.trim().toUpperCase()
  const fontSize = cleanTitle.length > 20 ? 22 : cleanTitle.length > 14 ? 25 : 28
  ctx.font = `800 ${fontSize}px "Onest", system-ui, -apple-system, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // Maksimal kenglikka sig'dirish
  const maxTextW = TEX_W - 168
  ctx.fillText(cleanTitle, TEX_W / 2, bannerY + 42, maxTextW)

  // Tier nomi (pastda nozik letter-spaced yozuv)
  ctx.font = '700 14px "Onest", system-ui, -apple-system, sans-serif'
  const spacedTier = tierLabel.split('').join(' ')
  ctx.fillText(spacedTier, TEX_W / 2, bannerY + 72, maxTextW)

  // 6. Eng pastki KIVVI muhr chizig'i
  ctx.font = '700 12px "Onest", system-ui, -apple-system, sans-serif'
  ctx.fillText('K I V V I', TEX_W / 2, TEX_H - 54)

  ctx.restore()
}

/** 3 ta PBR CanvasTexture (albedo, metalness, roughness) yaratadi */
function buildCardTextures(
  badgeImg: HTMLImageElement | null,
  title: string,
  tierLabel: string,
  preset: FoilMaterialPreset,
  unlocked: boolean,
): {
  map: THREE.CanvasTexture
  metalnessMap: THREE.CanvasTexture
  roughnessMap: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
} {
  // 1) ALBEDO (rangli karta)
  const albedoCanvas = document.createElement('canvas')
  albedoCanvas.width = TEX_W
  albedoCanvas.height = TEX_H
  const actx = albedoCanvas.getContext('2d')!

  // Chuqur mat karta foni (subtle vertical gradient)
  const bgGrad = actx.createLinearGradient(0, 0, 0, TEX_H)
  bgGrad.addColorStop(0, preset.matteCardTop)
  bgGrad.addColorStop(1, preset.matteCardBottom)
  actx.fillStyle = bgGrad
  actx.fillRect(0, 0, TEX_W, TEX_H)

  // Markaziy juda sokin radial yorug'lik (nishonni ajratib turadi)
  const centerGlow = actx.createRadialGradient(TEX_W / 2, 296, 10, TEX_W / 2, 296, 195)
  centerGlow.addColorStop(0, unlocked ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.03)')
  centerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
  actx.fillStyle = centerGlow
  actx.fillRect(0, 0, TEX_W, TEX_H)

  // Foil bezaklar (albedo qatlamida #D4AF37 yoki tier metall rangi)
  drawFoilOrnaments(actx, preset.foilHex, preset.foilHex, title, tierLabel)

  // Markaziy nishon rasmi
  if (badgeImg && badgeImg.naturalWidth > 0) {
    actx.save()
    if (!unlocked) {
      actx.filter = 'grayscale(1) brightness(0.65) contrast(0.85)'
      actx.globalAlpha = 0.55
    }
    const maxBadge = 270
    const scale = Math.min(maxBadge / badgeImg.naturalWidth, maxBadge / badgeImg.naturalHeight)
    const dw = badgeImg.naturalWidth * scale
    const dh = badgeImg.naturalHeight * scale
    actx.drawImage(badgeImg, (TEX_W - dw) / 2, 296 - dh / 2, dw, dh)
    actx.restore()
  }

  // 2) METALNESS MAP (oq = 100% metall foil, qora = 0% mat qog'oz/velvet)
  const metalCanvas = document.createElement('canvas')
  metalCanvas.width = TEX_W
  metalCanvas.height = TEX_H
  const mctx = metalCanvas.getContext('2d')!
  mctx.fillStyle = '#080808'
  mctx.fillRect(0, 0, TEX_W, TEX_H)
  if (unlocked) {
    drawFoilOrnaments(mctx, '#ffffff', '#ffffff', title, tierLabel)
  }

  // 3) ROUGHNESS MAP (och kulrang = mat ~0.88, to'q qora = ko'zgu foil ~0.06-0.14)
  const roughCanvas = document.createElement('canvas')
  roughCanvas.width = TEX_W
  roughCanvas.height = TEX_H
  const rctx = roughCanvas.getContext('2d')!
  rctx.fillStyle = '#e0e0e0' // mat fon (~0.88 roughness)
  rctx.fillRect(0, 0, TEX_W, TEX_H)
  if (unlocked) {
    const roughVal = Math.max(12, Math.min(60, Math.round(preset.roughness * 255)))
    const roughHex = `#${roughVal.toString(16).padStart(2, '0').repeat(3)}`
    drawFoilOrnaments(rctx, roughHex, roughHex, title, tierLabel)
  }

  // 4) BUMP MAP (foil bo'rtmasi — stamped gold foil hissi)
  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = TEX_W
  bumpCanvas.height = TEX_H
  const bctx = bumpCanvas.getContext('2d')!
  bctx.fillStyle = '#808080'
  bctx.fillRect(0, 0, TEX_W, TEX_H)
  if (unlocked) {
    drawFoilOrnaments(bctx, '#ffffff', '#ffffff', title, tierLabel)
  }

  const map = new THREE.CanvasTexture(albedoCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  map.needsUpdate = true

  const metalnessMap = new THREE.CanvasTexture(metalCanvas)
  metalnessMap.anisotropy = 4
  metalnessMap.needsUpdate = true

  const roughnessMap = new THREE.CanvasTexture(roughCanvas)
  roughnessMap.anisotropy = 4
  roughnessMap.needsUpdate = true

  const bumpMap = new THREE.CanvasTexture(bumpCanvas)
  bumpMap.needsUpdate = true

  return { map, metalnessMap, roughnessMap, bumpMap }
}

/** ExtrudeGeometry UV koordinatalarini [0..1] diapazonga normallashtiradi */
function normalizeCardUVs(geometry: THREE.ExtrudeGeometry) {
  const uv = geometry.attributes.uv
  const pos = geometry.attributes.position
  const norm = geometry.attributes.normal
  if (!uv || !pos || !norm) return

  for (let i = 0; i < pos.count; i++) {
    const nz = norm.getZ(i)
    if (Math.abs(nz) > 0.5) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const u = (x + CARD_W / 2) / CARD_W
      const v = (y + CARD_H / 2) / CARD_H
      // Orqa yuzada gorizontal ko'zgu bo'lmasligi uchun u ni teskari qilamiz
      uv.setXY(i, nz < 0 ? 1 - u : u, v)
    }
  }
  uv.needsUpdate = true
}

export default function FoilCardWebGL({
  badgeUrl,
  title,
  tierLabel,
  preset,
  unlocked,
  rotationTargetRef,
  onWebGLReady,
  onWebGLError,
}: FoilCardWebGLProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer | null = null
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      onWebGLError?.()
      return
    }

    const width = container.clientWidth || 260
    const height = container.clientHeight || 320
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.outputColorSpace = THREE.SRGBColorSpace

    container.innerHTML = ''
    container.appendChild(renderer.domElement)
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'

    const scene = new THREE.Scene()

    // Studio PBR environment reflections (Procreate 3D yorug'lik muhiti kabi)
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04)
    scene.environment = envRT.texture
    roomEnv.dispose()

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 50)
    camera.position.set(0, 0, 6.2)

    // Yo'naltirilgan yorug'liklar — karta burilganda foil jilosi keskin o'zgarishi uchun
    const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.2)
    keyLight.position.set(2.5, 3.2, 4.5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 1.1)
    rimLight.position.set(-3.0, -2.0, 3.5)
    scene.add(rimLight)

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.35)
    scene.add(ambientLight)

    // 3D qalinlikka va bevel qirraga ega karta geometriyasi
    const shape = createRoundedCardShape(CARD_W, CARD_H, CARD_RADIUS)
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: CARD_DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.02,
      bevelSegments: 4,
      curveSegments: 16,
    })
    geometry.center()
    normalizeCardUVs(geometry)

    let textures = buildCardTextures(null, title, tierLabel, preset, unlocked)

    const faceMaterial = new THREE.MeshPhysicalMaterial({
      map: textures.map,
      metalnessMap: textures.metalnessMap,
      roughnessMap: textures.roughnessMap,
      bumpMap: textures.bumpMap,
      bumpScale: unlocked ? 0.016 : 0,
      metalness: preset.metalness,
      roughness: 1.0, // roughnessMap orqali boshqariladi
      iridescence: unlocked ? preset.iridescence : 0,
      iridescenceIOR: 1.35,
      clearcoat: unlocked ? 0.25 : 0,
      clearcoatRoughness: 0.15,
      envMapIntensity: unlocked ? 1.65 : 0.6,
    })

    const edgeMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(unlocked ? preset.foilHex : preset.edgeHex),
      metalness: unlocked ? 0.94 : 0.2,
      roughness: unlocked ? 0.18 : 0.8,
      envMapIntensity: unlocked ? 1.4 : 0.5,
    })

    const cardMesh = new THREE.Mesh(geometry, [faceMaterial, edgeMaterial])
    scene.add(cardMesh)

    // Nishon rasmini yuklab teksturalarni yangilash
    let disposed = false
    if (badgeUrl) {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        if (disposed) return
        const nextTex = buildCardTextures(img, title, tierLabel, preset, unlocked)
        textures.map.dispose()
        textures.metalnessMap.dispose()
        textures.roughnessMap.dispose()
        textures.bumpMap.dispose()
        textures = nextTex
        faceMaterial.map = nextTex.map
        faceMaterial.metalnessMap = nextTex.metalnessMap
        faceMaterial.roughnessMap = nextTex.roughnessMap
        faceMaterial.bumpMap = nextTex.bumpMap
        faceMaterial.needsUpdate = true
      }
      img.src = badgeUrl
    }

    onWebGLReady?.()

    // Reduced motion tekshiruvi
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let rafId = 0
    let t = 0
    let curX = 0
    let curY = 0

    const animate = () => {
      if (disposed || !renderer) return
      rafId = requestAnimationFrame(animate)

      const target = rotationTargetRef.current
      let goalX = target.x
      let goalY = target.y

      if (!target.dragging && !reducedMotion) {
        t += 0.018
        // Sokin nafas oluvchi 2-o'qli tebranish — foil jilosini jonli ko'rsatadi
        goalY += Math.sin(t) * 0.24
        goalX += Math.cos(t * 0.75) * 0.09
      }

      const damping = target.dragging ? 0.26 : 0.09
      curX += (goalX - curX) * damping
      curY += (goalY - curY) * damping

      cardMesh.rotation.x = curX
      cardMesh.rotation.y = curY
      cardMesh.position.y = reducedMotion ? 0 : Math.sin(t * 1.1) * 0.035

      renderer.render(scene, camera)
    }

    rafId = requestAnimationFrame(animate)

    // ResizeObserver bilan konteyner o'lchamiga moslashish
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const entry = entries[0]
            if (!entry || !renderer || disposed) return
            const w = Math.max(1, Math.round(entry.contentRect.width))
            const h = Math.max(1, Math.round(entry.contentRect.height))
            camera.aspect = w / h
            camera.updateProjectionMatrix()
            renderer.setSize(w, h)
          })
        : null
    ro?.observe(container)

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      ro?.disconnect()
      geometry.dispose()
      faceMaterial.dispose()
      edgeMaterial.dispose()
      textures.map.dispose()
      textures.metalnessMap.dispose()
      textures.roughnessMap.dispose()
      textures.bumpMap.dispose()
      envRT.dispose()
      pmremGenerator.dispose()
      renderer?.dispose()
      if (renderer?.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [badgeUrl, title, tierLabel, preset, unlocked, rotationTargetRef, onWebGLReady, onWebGLError])

  return <div ref={containerRef} className="w-full h-full pointer-events-none" />
}
