import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export interface TrajectoryPoint {
  x: number
  y: number
  t: number
  vx: number
  vy: number
  speed: number
}

export interface TelemetryFrame {
  x: number
  y: number
  speed: number
  vx: number
  vy: number
  ekRatio: number // 0..1 kinetic energy share
  epRatio: number // 0..1 potential energy share
  flightTime: number
}

export interface BallisticsSceneCallbacks {
  onTelemetry?: (frame: TelemetryFrame) => void
  onImpact?: (landingX: number, flightTime: number) => void
}

const G = 10
// Scale: 1 meter in physics = 0.5 Three.js world units so 46m fits cleanly in 23 units
const SCALE = 0.5
const ORIGIN_X = -10.5 // world X where cannon sits (0m)

function physToWorldX(xm: number): number {
  return ORIGIN_X + xm * SCALE
}

function physToWorldY(ym: number): number {
  return 0.42 + ym * SCALE
}

/** Generate a realistic concrete/asphalt test-range surface texture with meter ruler lines */
function createRunwayTexture(isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 512
  const ctx = canvas.getContext('2d')!

  // Base asphalt / studio slate
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height)
  if (isDark) {
    grad.addColorStop(0, '#141821')
    grad.addColorStop(0.5, '#1b202c')
    grad.addColorStop(1, '#12161f')
  } else {
    grad.addColorStop(0, '#dde3ec')
    grad.addColorStop(0.5, '#e8edf4')
    grad.addColorStop(1, '#d4dce7')
  }
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // Fine mineral grain for photorealistic matte concrete
  for (let i = 0; i < 18000; i++) {
    const gx = Math.random() * canvas.width
    const gy = Math.random() * canvas.height
    const alpha = Math.random() * (isDark ? 0.06 : 0.05)
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`
    ctx.fillRect(gx, gy, 2, 2)
  }

  // Runway lane lines
  ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.22)' : 'rgba(51,65,85,0.2)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(0, 120)
  ctx.lineTo(canvas.width, 120)
  ctx.moveTo(0, canvas.height - 120)
  ctx.lineTo(canvas.width, canvas.height - 120)
  ctx.stroke()

  // Center dashed measurement line
  ctx.save()
  ctx.setLineDash([18, 16])
  ctx.strokeStyle = isDark ? 'rgba(99,141,255,0.35)' : 'rgba(53,87,255,0.28)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(0, canvas.height / 2)
  ctx.lineTo(canvas.width, canvas.height / 2)
  ctx.stroke()
  ctx.restore()

  // Meter tick marks across 0..50m mapped to texture width (x = -12..+18 world -> 60m span)
  const worldSpanMeters = 60
  const startMeter = -3 // ORIGIN_X is -10.5, plane center is +3, width is 30 -> -12..+18 => (-12 - (-10.5))/0.5 = -3m
  ctx.font = '700 26px system-ui, -apple-system, sans-serif'
  ctx.textAlign = 'center'

  for (let m = 0; m <= 48; m += 2) {
    const u = (m - startMeter) / worldSpanMeters
    const px = u * canvas.width
    const isMajor = m % 10 === 0
    ctx.strokeStyle = isMajor
      ? isDark ? 'rgba(226,232,240,0.42)' : 'rgba(30,41,59,0.4)'
      : isDark ? 'rgba(148,163,184,0.16)' : 'rgba(71,85,105,0.15)'
    ctx.lineWidth = isMajor ? 3 : 1.5
    ctx.beginPath()
    ctx.moveTo(px, isMajor ? 128 : 185)
    ctx.lineTo(px, isMajor ? canvas.height - 128 : canvas.height - 185)
    ctx.stroke()

    if (isMajor) {
      ctx.fillStyle = isDark ? 'rgba(226,232,240,0.72)' : 'rgba(30,41,59,0.68)'
      ctx.fillText(`${m}m`, px, canvas.height - 70)
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

interface BurstParticle {
  mesh: THREE.Mesh
  vel: THREE.Vector3
  life: number
  maxLife: number
}

export class Ballistics3DEngine {
  private container: HTMLElement
  private renderer: THREE.WebGLRenderer
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private controls: OrbitControls
  private pmrem: THREE.PMREMGenerator

  // Cannon parts
  private cannonPivot: THREE.Group
  private cannonBarrelGroup: THREE.Group
  private aimArrow: THREE.Mesh
  private muzzleLight: THREE.PointLight

  // Projectile & trails
  private ball: THREE.Mesh
  private activeTrailMesh: THREE.Mesh | null = null
  private ghostTrailMesh: THREE.Mesh | null = null
  private goldenTrailMesh: THREE.Mesh | null = null

  // Target assembly
  private targetGroup: THREE.Group
  private targetHalo: THREE.Mesh
  private targetCoreMat: THREE.MeshStandardMaterial

  // Wind particles (Stage 3)
  private windGroup: THREE.Group
  private windStreaks: { mesh: THREE.Mesh; speed: number }[] = []
  private windAx = 0

  // Explosion / smoke particles
  private particles: BurstParticle[] = []
  private particleGeo = new THREE.SphereGeometry(0.09, 8, 8)

  // Animation state
  private rafId: number | null = null
  private lastTs = 0
  private recoilAmount = 0
  private followCamera = false
  private defaultCamPos = new THREE.Vector3(0.5, 6.8, 17.5)
  private defaultTarget = new THREE.Vector3(0.5, 2.8, 0)

  // Active shot flight
  private flightState: {
    active: boolean
    angleDeg: number
    v0: number
    windAx: number
    t: number
    totalTime: number
    maxEnergy: number
    points: THREE.Vector3[]
  } | null = null

  private callbacks: BallisticsSceneCallbacks

  constructor(container: HTMLElement, isDark: boolean, callbacks: BallisticsSceneCallbacks) {
    this.container = container
    this.callbacks = callbacks

    const width = Math.max(1, container.clientWidth)
    const height = Math.max(1, container.clientHeight)

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.renderer.setSize(width, height)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = isDark ? 1.15 : 1.08
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    container.appendChild(this.renderer.domElement)

    this.scene = new THREE.Scene()
    const bgHex = isDark ? 0x0c111d : 0xdbe6f5
    this.scene.background = new THREE.Color(bgHex)
    this.scene.fog = new THREE.FogExp2(bgHex, 0.014)

    // Studio HDRI environment for crisp metallic reflections
    this.pmrem = new THREE.PMREMGenerator(this.renderer)
    const envTex = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    this.scene.environment = envTex

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 160)
    this.camera.position.copy(this.defaultCamPos)

    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.target.copy(this.defaultTarget)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.07
    this.controls.minDistance = 6
    this.controls.maxDistance = 30
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04
    this.controls.enablePan = false
    this.controls.update()

    // 3-point realistic lighting
    const hemi = new THREE.HemisphereLight(
      isDark ? 0x7aa2f7 : 0xeef6ff,
      isDark ? 0x161b26 : 0x8b95a5,
      isDark ? 0.75 : 1.05,
    )
    this.scene.add(hemi)

    const sun = new THREE.DirectionalLight(0xfff5e4, isDark ? 2.4 : 2.8)
    sun.position.set(12, 22, 14)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.near = 2
    sun.shadow.camera.far = 65
    sun.shadow.camera.left = -20
    sun.shadow.camera.right = 20
    sun.shadow.camera.top = 18
    sun.shadow.camera.bottom = -12
    sun.shadow.bias = -0.0005
    this.scene.add(sun)

    const rim = new THREE.DirectionalLight(0x3557ff, isDark ? 1.1 : 0.65)
    rim.position.set(-16, 10, -12)
    this.scene.add(rim)

    // Runway ground with procedural PBR concrete texture
    const runwayTex = createRunwayTexture(isDark)
    const runwayGeo = new THREE.PlaneGeometry(30, 7.5)
    const runwayMat = new THREE.MeshStandardMaterial({
      map: runwayTex,
      roughness: 0.78,
      metalness: 0.08,
    })
    const runway = new THREE.Mesh(runwayGeo, runwayMat)
    runway.rotation.x = -Math.PI / 2
    runway.position.set(3, 0, 0)
    runway.receiveShadow = true
    this.scene.add(runway)

    // Outer terrain skirt
    const outerGeo = new THREE.PlaneGeometry(140, 140)
    const outerMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x0f1420 : 0xcbd7e8,
      roughness: 0.92,
      metalness: 0.02,
    })
    const outerGround = new THREE.Mesh(outerGeo, outerMat)
    outerGround.rotation.x = -Math.PI / 2
    outerGround.position.y = -0.03
    outerGround.receiveShadow = true
    this.scene.add(outerGround)

    // Architectural range posts along the back edge for depth cues
    const postMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x334155 : 0x64748b,
      roughness: 0.4,
      metalness: 0.7,
    })
    for (let m = 0; m <= 40; m += 10) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.1, 12), postMat)
      post.position.set(physToWorldX(m), 0.55, -2.9)
      post.castShadow = true
      this.scene.add(post)

      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 12, 12),
        new THREE.MeshStandardMaterial({
          color: 0x3557ff,
          emissive: 0x3557ff,
          emissiveIntensity: 0.6,
          roughness: 0.2,
        }),
      )
      cap.position.set(physToWorldX(m), 1.12, -2.9)
      this.scene.add(cap)
    }

    // Build 3D Rail-Cannon assembly
    const { pivot, barrelGroup, aimArrow, muzzleLight } = this.buildCannon()
    this.cannonPivot = pivot
    this.cannonBarrelGroup = barrelGroup
    this.aimArrow = aimArrow
    this.muzzleLight = muzzleLight

    // Build metallic projectile
    const ballMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.88,
      roughness: 0.14,
      emissive: 0x3557ff,
      emissiveIntensity: 0.35,
    })
    this.ball = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), ballMat)
    this.ball.castShadow = true
    this.ball.visible = false
    this.scene.add(this.ball)

    // Build 3D Target Pedestal
    const { group, halo, coreMat } = this.buildTarget()
    this.targetGroup = group
    this.targetHalo = halo
    this.targetCoreMat = coreMat
    this.scene.add(this.targetGroup)

    // Build Wind Tunnel particle field
    this.windGroup = this.buildWindField()
    this.windGroup.visible = false
    this.scene.add(this.windGroup)

    // Start render loop
    this.lastTs = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - this.lastTs) / 1000)
      this.lastTs = now
      this.update(dt)
      this.renderer.render(this.scene, this.camera)
      this.rafId = requestAnimationFrame(loop)
    }
    this.rafId = requestAnimationFrame(loop)
  }

  private buildCannon() {
    const baseGroup = new THREE.Group()
    baseGroup.position.set(ORIGIN_X, 0, 0)

    const steelDark = new THREE.MeshStandardMaterial({
      color: 0x262c38,
      metalness: 0.82,
      roughness: 0.3,
    })
    const brushedMetal = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.88,
      roughness: 0.22,
    })
    const accentGlow = new THREE.MeshStandardMaterial({
      color: 0x3557ff,
      emissive: 0x3557ff,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    })

    // Heavy octagonal base pedestal
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.92, 0.28, 8), steelDark)
    base.position.y = 0.14
    base.castShadow = true
    base.receiveShadow = true
    baseGroup.add(base)

    // Twin hydraulic yoke side cheeks
    for (const zOff of [-0.34, 0.34]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.52, 0.14), steelDark)
      cheek.position.set(0, 0.44, zOff)
      cheek.castShadow = true
      baseGroup.add(cheek)
    }

    // Pivot hub at launch origin (y = 0.42)
    const pivot = new THREE.Group()
    pivot.position.set(0, 0.42, 0)
    baseGroup.add(pivot)

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.86, 20), brushedMetal)
    hub.rotation.x = Math.PI / 2
    hub.castShadow = true
    pivot.add(hub)

    // Recoiling barrel assembly
    const barrelGroup = new THREE.Group()
    pivot.add(barrelGroup)

    // Main rifled cylinder barrel (aligned along +X)
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 1.9, 24), brushedMetal)
    barrel.rotation.z = -Math.PI / 2
    barrel.position.x = 0.85
    barrel.castShadow = true
    barrelGroup.add(barrel)

    // Cooling jacket rings
    for (const xPos of [0.35, 0.72, 1.1, 1.48]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 10, 24), steelDark)
      ring.rotation.y = Math.PI / 2
      ring.position.x = xPos
      barrelGroup.add(ring)
    }

    // Glowing electromagnetic accelerator rail strips
    for (const zRail of [-0.17, 0.17]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.05, 0.04), accentGlow)
      rail.position.set(0.92, 0, zRail)
      barrelGroup.add(rail)
    }

    // Muzzle brake collar
    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.22, 20), steelDark)
    muzzle.rotation.z = -Math.PI / 2
    muzzle.position.x = 1.82
    barrelGroup.add(muzzle)

    // Translucent laser aim guide
    const aimGeo = new THREE.CylinderGeometry(0.022, 0.022, 2.2, 8)
    const aimMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.55,
    })
    const aimArrow = new THREE.Mesh(aimGeo, aimMat)
    aimArrow.rotation.z = -Math.PI / 2
    aimArrow.position.x = 3.05
    pivot.add(aimArrow)

    // Muzzle flash light
    const muzzleLight = new THREE.PointLight(0x60a5fa, 0, 8)
    muzzleLight.position.set(2.0, 0, 0)
    pivot.add(muzzleLight)

    this.scene.add(baseGroup)
    return { pivot, barrelGroup, aimArrow, muzzleLight }
  }

  private buildTarget() {
    const group = new THREE.Group()

    const padMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.75,
      roughness: 0.3,
    })
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.14, 32), padMat)
    pad.position.y = 0.07
    pad.receiveShadow = true
    pad.castShadow = true
    group.add(pad)

    // Concentric bullseye rings
    const outerRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.82, 0.16, 32),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.2 }),
    )
    outerRing.position.y = 0.08
    group.add(outerRing)

    const midRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.18, 32),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.1 }),
    )
    midRing.position.y = 0.085
    group.add(midRing)

    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.55,
      roughness: 0.25,
    })
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 24), coreMat)
    core.position.y = 0.09
    group.add(core)

    // Translucent tolerance zone halo
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(0.98, 1.12, 40),
      new THREE.MeshBasicMaterial({
        color: 0xef4444,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45,
      }),
    )
    halo.rotation.x = -Math.PI / 2
    halo.position.y = 0.03
    group.add(halo)

    return { group, halo, coreMat }
  }

  private buildWindField() {
    const group = new THREE.Group()
    const streakGeo = new THREE.BoxGeometry(1.4, 0.025, 0.025)
    const streakMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.45,
    })

    for (let i = 0; i < 42; i++) {
      const m = new THREE.Mesh(streakGeo, streakMat)
      m.position.set(
        (Math.random() - 0.5) * 26,
        0.9 + Math.random() * 9.5,
        (Math.random() - 0.5) * 5.5,
      )
      m.scale.x = 0.6 + Math.random() * 1.1
      group.add(m)
      this.windStreaks.push({ mesh: m, speed: 6 + Math.random() * 6 })
    }
    return group
  }

  public setAim(angleDeg: number, v0: number) {
    const rad = (angleDeg * Math.PI) / 180
    this.cannonPivot.rotation.z = rad
    const aimScale = 0.75 + ((v0 - 16) / 10) * 0.65
    this.aimArrow.scale.y = aimScale
  }

  public setStageConfig(targetMeters: number, toleranceMeters: number, windAx: number) {
    this.targetGroup.position.set(physToWorldX(targetMeters), 0, 0)
    const tolScale = Math.max(0.7, (toleranceMeters * SCALE) / 1.05)
    this.targetHalo.scale.set(tolScale, tolScale, 1)
    this.setTargetHitState(false)
    this.windAx = windAx
    this.windGroup.visible = windAx !== 0
  }

  public setTargetHitState(hit: boolean) {
    const hex = hit ? 0x29cc57 : 0xef4444
    this.targetCoreMat.color.setHex(hex)
    this.targetCoreMat.emissive.setHex(hex)
    ;(this.targetHalo.material as THREE.MeshBasicMaterial).color.setHex(hex)
  }

  public setFollowCamera(follow: boolean) {
    this.followCamera = follow
    if (!follow) {
      this.resetCamera()
    }
  }

  public resetCamera() {
    this.camera.position.copy(this.defaultCamPos)
    this.controls.target.copy(this.defaultTarget)
    this.controls.update()
  }

  public clearTrails(keepGolden = false) {
    if (this.activeTrailMesh) {
      this.scene.remove(this.activeTrailMesh)
      this.activeTrailMesh.geometry.dispose()
      this.activeTrailMesh = null
    }
    if (this.ghostTrailMesh) {
      this.scene.remove(this.ghostTrailMesh)
      this.ghostTrailMesh.geometry.dispose()
      this.ghostTrailMesh = null
    }
    if (!keepGolden && this.goldenTrailMesh) {
      this.scene.remove(this.goldenTrailMesh)
      this.goldenTrailMesh.geometry.dispose()
      this.goldenTrailMesh = null
    }
    this.ball.visible = false
  }

  public lockGoldenArc(angleDeg: number, v0: number, windAx: number) {
    if (this.goldenTrailMesh) {
      this.scene.remove(this.goldenTrailMesh)
      this.goldenTrailMesh.geometry.dispose()
      this.goldenTrailMesh = null
    }
    const pts = this.sampleFullArc(angleDeg, v0, windAx)
    const curve = new THREE.CatmullRomCurve3(pts)
    const geo = new THREE.TubeGeometry(curve, 64, 0.055, 8, false)
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf6b31f,
      emissive: 0xf6b31f,
      emissiveIntensity: 0.75,
      transparent: true,
      opacity: 0.85,
      roughness: 0.25,
    })
    this.goldenTrailMesh = new THREE.Mesh(geo, mat)
    this.scene.add(this.goldenTrailMesh)
  }

  private sampleFullArc(angleDeg: number, v0: number, windAx: number): THREE.Vector3[] {
    const rad = (angleDeg * Math.PI) / 180
    const vx0 = v0 * Math.cos(rad)
    const vy0 = v0 * Math.sin(rad)
    const totalT = (2 * vy0) / G
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 48; i++) {
      const t = (totalT * i) / 48
      const x = Math.max(0, vx0 * t + 0.5 * windAx * t * t)
      const y = Math.max(0, vy0 * t - 0.5 * G * t * t)
      pts.push(new THREE.Vector3(physToWorldX(x), physToWorldY(y), 0))
    }
    return pts
  }

  public fire(angleDeg: number, v0: number, windAx: number) {
    // Move previous active trail to translucent ghost trail
    if (this.activeTrailMesh) {
      if (this.ghostTrailMesh) {
        this.scene.remove(this.ghostTrailMesh)
        this.ghostTrailMesh.geometry.dispose()
      }
      const ghostMat = new THREE.MeshBasicMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.22,
      })
      this.activeTrailMesh.material = ghostMat
      this.ghostTrailMesh = this.activeTrailMesh
      this.activeTrailMesh = null
    }

    const rad = (angleDeg * Math.PI) / 180
    const vy0 = v0 * Math.sin(rad)
    const totalTime = (2 * vy0) / G
    const maxEnergy = 0.5 * v0 * v0

    this.recoilAmount = 0.36
    this.muzzleLight.intensity = 10

    // Spawn muzzle smoke/spark burst
    const muzzleWorld = new THREE.Vector3(
      ORIGIN_X + Math.cos(rad) * 1.9,
      0.42 + Math.sin(rad) * 1.9,
      0,
    )
    this.spawnBurst(muzzleWorld, 0x60a5fa, 14, 3.2)

    this.ball.visible = true
    this.ball.position.set(physToWorldX(0), physToWorldY(0), 0)

    this.flightState = {
      active: true,
      angleDeg,
      v0,
      windAx,
      t: 0,
      totalTime,
      maxEnergy,
      points: [new THREE.Vector3(physToWorldX(0), physToWorldY(0), 0)],
    }
  }

  public triggerImpactEffect(landingX: number, isHit: boolean) {
    const pos = new THREE.Vector3(physToWorldX(landingX), 0.2, 0)
    if (isHit) {
      this.setTargetHitState(true)
      this.spawnBurst(pos, 0x29cc57, 36, 7.2)
      this.spawnBurst(pos, 0xf6b31f, 20, 5.5)
    } else {
      this.spawnBurst(pos, 0xf59e0b, 16, 3.8)
    }
  }

  private spawnBurst(origin: THREE.Vector3, colorHex: number, count: number, speed: number) {
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.2,
      roughness: 0.2,
    })
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.particleGeo, mat)
      m.position.copy(origin)
      const theta = Math.random() * Math.PI * 2
      const up = 0.35 + Math.random() * 0.9
      const mag = speed * (0.4 + Math.random() * 0.8)
      const vel = new THREE.Vector3(
        Math.cos(theta) * mag * 0.7,
        up * mag,
        Math.sin(theta) * mag * 0.7,
      )
      this.scene.add(m)
      this.particles.push({ mesh: m, vel, life: 0, maxLife: 0.55 + Math.random() * 0.45 })
    }
  }

  private rebuildActiveTrail(points: THREE.Vector3[], hitGreen = false) {
    if (points.length < 2) return
    if (this.activeTrailMesh) {
      this.scene.remove(this.activeTrailMesh)
      this.activeTrailMesh.geometry.dispose()
    }
    const curve = new THREE.CatmullRomCurve3(points)
    const geo = new THREE.TubeGeometry(curve, Math.max(8, points.length * 2), 0.06, 8, false)
    const col = hitGreen ? 0x29cc57 : 0x3557ff
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    })
    this.activeTrailMesh = new THREE.Mesh(geo, mat)
    this.scene.add(this.activeTrailMesh)
  }

  private update(dt: number) {
    // Recoil spring recovery
    if (this.recoilAmount > 0.001) {
      this.recoilAmount = Math.max(0, this.recoilAmount - dt * 1.8)
      this.cannonBarrelGroup.position.x = -this.recoilAmount
    } else {
      this.cannonBarrelGroup.position.x = 0
    }

    // Muzzle flash fade
    if (this.muzzleLight.intensity > 0.05) {
      this.muzzleLight.intensity *= Math.pow(0.01, dt)
    } else {
      this.muzzleLight.intensity = 0
    }

    // Animate 3D wind tunnel streaks
    if (this.windGroup.visible && this.windAx !== 0) {
      const dir = Math.sign(this.windAx)
      for (const s of this.windStreaks) {
        s.mesh.position.x += dir * s.speed * dt
        if (s.mesh.position.x < -14) s.mesh.position.x = 14
        if (s.mesh.position.x > 14) s.mesh.position.x = -14
      }
    }

    // Update burst particles with gravity & floor bounce
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]
      p.life += dt
      if (p.life >= p.maxLife) {
        this.scene.remove(p.mesh)
        this.particles.splice(i, 1)
        continue
      }
      p.vel.y -= 12 * dt
      p.mesh.position.addScaledVector(p.vel, dt)
      if (p.mesh.position.y < 0.08) {
        p.mesh.position.y = 0.08
        p.vel.y *= -0.45
        p.vel.x *= 0.7
        p.vel.z *= 0.7
      }
      const s = 1 - p.life / p.maxLife
      p.mesh.scale.setScalar(Math.max(0.05, s))
    }

    // Active projectile flight simulation (1.35x real-time for snappy feel)
    if (this.flightState?.active) {
      const fs = this.flightState
      fs.t = Math.min(fs.totalTime, fs.t + dt * 1.55)

      const rad = (fs.angleDeg * Math.PI) / 180
      const vx0 = fs.v0 * Math.cos(rad)
      const vy0 = fs.v0 * Math.sin(rad)

      const x = Math.max(0, vx0 * fs.t + 0.5 * fs.windAx * fs.t * fs.t)
      const y = Math.max(0, vy0 * fs.t - 0.5 * G * fs.t * fs.t)
      const vx = vx0 + fs.windAx * fs.t
      const vy = vy0 - G * fs.t
      const speed = Math.hypot(vx, vy)

      const worldPos = new THREE.Vector3(physToWorldX(x), physToWorldY(y), 0)
      this.ball.position.copy(worldPos)

      const lastPt = fs.points[fs.points.length - 1]
      if (!lastPt || lastPt.distanceTo(worldPos) > 0.22) {
        fs.points.push(worldPos.clone())
        this.rebuildActiveTrail(fs.points)
      }

      // Live energy conservation ratio
      const ek = 0.5 * speed * speed
      const ep = G * y
      const totalE = Math.max(0.01, ek + ep)

      this.callbacks.onTelemetry?.({
        x,
        y,
        speed,
        vx,
        vy,
        ekRatio: ek / totalE,
        epRatio: ep / totalE,
        flightTime: fs.t,
      })

      if (this.followCamera) {
        const desiredTarget = new THREE.Vector3(worldPos.x, Math.max(1.8, worldPos.y * 0.7), 0)
        this.controls.target.lerp(desiredTarget, 0.12)
      }

      if (fs.t >= fs.totalTime) {
        fs.active = false
        fs.points.push(new THREE.Vector3(physToWorldX(x), physToWorldY(0), 0))
        this.rebuildActiveTrail(fs.points)
        this.callbacks.onImpact?.(x, fs.totalTime)
      }
    }

    this.controls.update()
  }

  public resize() {
    const w = Math.max(1, this.container.clientWidth)
    const h = Math.max(1, this.container.clientHeight)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(w, h)
  }

  public dispose() {
    if (this.rafId != null) cancelAnimationFrame(this.rafId)
    this.controls.dispose()
    this.pmrem.dispose()
    this.particleGeo.dispose()
    this.renderer.dispose()
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement)
    }
  }
}
