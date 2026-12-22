/**
 * Pure kinematics physics engine for KIVVI interactive motion labs.
 * SI units throughout: meters (m), seconds (s), m/s, m/s^2, degrees -> radians.
 */

export type PhysicsMotionMode = 'uniform_accel' | 'free_fall' | 'projectile'

export interface UniformAccelParams {
  v0: number // m/s
  a: number // m/s^2
  duration: number // s
}

export interface UniformAccelSample {
  t: number
  x: number
  v: number
}

export function sampleUniformAccel(
  params: UniformAccelParams,
  t: number,
): UniformAccelSample {
  const clampedT = Math.max(0, Math.min(params.duration, t))
  const x = params.v0 * clampedT + 0.5 * params.a * clampedT * clampedT
  const v = params.v0 + params.a * clampedT
  return { t: clampedT, x, v }
}

export interface FreeFallParams {
  h0: number // m (> 0)
  g: number // m/s^2 (> 0)
}

export interface FreeFallMetrics {
  impactTime: number // s
  impactSpeed: number // m/s
}

export function computeFreeFallMetrics(params: FreeFallParams): FreeFallMetrics {
  const h = Math.max(0.1, params.h0)
  const g = Math.max(0.1, params.g)
  const impactTime = Math.sqrt((2 * h) / g)
  const impactSpeed = g * impactTime
  return { impactTime, impactSpeed }
}

export function sampleFreeFall(
  params: FreeFallParams,
  t: number,
): { t: number; y: number; v: number; landed: boolean } {
  const { impactTime, impactSpeed } = computeFreeFallMetrics(params)
  if (t >= impactTime) {
    return { t: impactTime, y: 0, v: impactSpeed, landed: true }
  }
  const clampedT = Math.max(0, t)
  const y = Math.max(0, params.h0 - 0.5 * params.g * clampedT * clampedT)
  const v = params.g * clampedT
  return { t: clampedT, y, v, landed: false }
}

export interface ProjectileParams {
  v0: number // m/s
  angleDeg: number // degrees (5..85)
  g: number // m/s^2 (default 10 for clean school math or 9.8)
}

export interface ProjectileMetrics {
  vx: number
  vy0: number
  flightTime: number
  maxHeight: number
  range: number
}

export function computeProjectileMetrics(
  params: ProjectileParams,
): ProjectileMetrics {
  const rad = (params.angleDeg * Math.PI) / 180
  const vx = params.v0 * Math.cos(rad)
  const vy0 = params.v0 * Math.sin(rad)
  const g = Math.max(0.1, params.g)
  const flightTime = (2 * vy0) / g
  const maxHeight = (vy0 * vy0) / (2 * g)
  const range = vx * flightTime
  return { vx, vy0, flightTime, maxHeight, range }
}

export function sampleProjectile(
  params: ProjectileParams,
  t: number,
): { t: number; x: number; y: number; vx: number; vy: number; speed: number; landed: boolean } {
  const m = computeProjectileMetrics(params)
  if (t >= m.flightTime) {
    return {
      t: m.flightTime,
      x: m.range,
      y: 0,
      vx: m.vx,
      vy: -m.vy0,
      speed: params.v0,
      landed: true,
    }
  }
  const clampedT = Math.max(0, t)
  const x = m.vx * clampedT
  const y = Math.max(0, m.vy0 * clampedT - 0.5 * params.g * clampedT * clampedT)
  const vy = m.vy0 - params.g * clampedT
  const speed = Math.hypot(m.vx, vy)
  return { t: clampedT, x, y, vx: m.vx, vy, speed, landed: false }
}

export function buildProjectileCurve(
  params: ProjectileParams,
  steps = 40,
): { x: number; y: number }[] {
  const { flightTime } = computeProjectileMetrics(params)
  const pts: { x: number; y: number }[] = []
  for (let i = 0; i <= steps; i++) {
    const t = (flightTime * i) / steps
    const s = sampleProjectile(params, t)
    pts.push({ x: s.x, y: s.y })
  }
  return pts
}
