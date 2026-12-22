import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import {
  buildProjectileCurve,
  computeFreeFallMetrics,
  computeProjectileMetrics,
  sampleFreeFall,
  sampleProjectile,
  sampleUniformAccel,
} from '../../../src/features/darslik-rustili/physicsMotionMath'
import { BrilliantInteractiveEngine } from '../../../src/features/darslik-rustili/BrilliantInteractiveEngine'

vi.mock('../../../src/features/lessons', () => ({
  PathMascot: () => <div data-testid="koji-mascot" />,
}))

vi.mock('../../../src/shared/lib/speech', () => ({
  speak: vi.fn(),
  stopSpeaking: vi.fn(),
}))

vi.mock('../../../src/shared/lib/sounds', () => ({
  playSound: vi.fn(),
}))

describe('Physics Motion Math Audit (Kinematics)', () => {
  it('computes uniform acceleration x(t) and v(t) accurately', () => {
    const end = sampleUniformAccel({ v0: 2, a: 4, duration: 4 }, 4)
    expect(end.x).toBe(40) // 2*4 + 0.5*4*16 = 40
    expect(end.v).toBe(18) // 2 + 4*4 = 18

    const clamped = sampleUniformAccel({ v0: 2, a: 4, duration: 4 }, 10)
    expect(clamped.t).toBe(4)
    expect(clamped.x).toBe(40)
  })

  it('computes free fall impact time, impact speed, and quadratic height law', () => {
    const m = computeFreeFallMetrics({ h0: 45, g: 10 })
    expect(m.impactTime).toBeCloseTo(3, 6)
    expect(m.impactSpeed).toBeCloseTo(30, 6)

    const mid = sampleFreeFall({ h0: 45, g: 10 }, 1)
    expect(mid.y).toBeCloseTo(40, 6) // 45 - 5 = 40
    expect(mid.landed).toBe(false)

    const hit = sampleFreeFall({ h0: 45, g: 10 }, 5)
    expect(hit.y).toBe(0)
    expect(hit.landed).toBe(true)
  })

  it('computes projectile range, max height, symmetry, and landing curve', () => {
    const m45 = computeProjectileMetrics({ v0: 20, angleDeg: 45, g: 10 })
    expect(m45.range).toBeCloseTo(40, 5) // 400 * sin(90) / 10 = 40
    expect(m45.maxHeight).toBeCloseTo(10, 5) // (20*sin45)^2 / 20 = 200/20 = 10

    // Complementary angles (30 deg and 60 deg) yield equal range
    const m30 = computeProjectileMetrics({ v0: 20, angleDeg: 30, g: 10 })
    const m60 = computeProjectileMetrics({ v0: 20, angleDeg: 60, g: 10 })
    expect(m30.range).toBeCloseTo(m60.range, 5)

    const curve = buildProjectileCurve({ v0: 20, angleDeg: 45, g: 10 }, 20)
    expect(curve[0].y).toBe(0)
    expect(curve[curve.length - 1].y).toBe(0)
    expect(curve[curve.length - 1].x).toBeCloseTo(40, 4)

    const apex = sampleProjectile({ v0: 20, angleDeg: 45, g: 10 }, m45.flightTime / 2)
    expect(apex.vy).toBeCloseTo(0, 5)
  })
})

describe('PhysicsMotionWidget inside BrilliantInteractiveEngine', () => {
  it('completes uniform_accel, free_fall, and projectile labs with retry and pass', () => {
    const onClose = vi.fn()
    const onStartPractice = vi.fn()

    render(
      <BrilliantInteractiveEngine
        spec={{
          id: 'kinematics-pilot-test',
          steps: [
            {
              kind: 'physics_motion',
              id: 'ua-1',
              act: 'discovery',
              mode: 'uniform_accel',
              prompt: { uz: '40 m masofaga yeting', ru: 'Достигните 40 м' },
              duration: 4,
              goal: {
                metric: 'distance',
                target: 40,
                tolerance: 1,
                unit: 'm',
                label: { uz: 'Yo‘l', ru: 'Путь' },
              },
              sliders: [
                { id: 'v0', label: { uz: 'v0', ru: 'v0' }, unit: 'm/s', min: 0, max: 10, step: 1, initial: 2 },
                { id: 'a', label: { uz: 'a', ru: 'a' }, unit: 'm/s²', min: 0, max: 8, step: 1, initial: 1 },
              ],
              whyTitle: { uz: 'To‘g‘ri!', ru: 'Верно!' },
              why: { uz: 'x = 40 m', ru: 'x = 40 м' },
            },
            {
              kind: 'physics_motion',
              id: 'ff-1',
              act: 'discovery',
              mode: 'free_fall',
              prompt: { uz: '3 s da tushsin', ru: 'Падение за 3 с' },
              goal: {
                metric: 'impactTime',
                target: 3,
                tolerance: 0.1,
                unit: 's',
                label: { uz: 'Vaqt', ru: 'Время' },
              },
              sliders: [
                { id: 'h0', label: { uz: 'h0', ru: 'h0' }, unit: 'm', min: 5, max: 80, step: 5, initial: 20 },
                { id: 'g', label: { uz: 'g', ru: 'g' }, unit: 'm/s²', min: 2, max: 20, step: 2, initial: 10 },
              ],
              whyTitle: { uz: 'Zo‘r!', ru: 'Отлично!' },
              why: { uz: 'h = 45 m', ru: 'h = 45 м' },
            },
            {
              kind: 'physics_motion',
              id: 'pr-1',
              act: 'practice',
              mode: 'projectile',
              prompt: { uz: '40 m nishon', ru: 'Цель 40 м' },
              gravity: 10,
              goal: {
                metric: 'range',
                target: 40,
                tolerance: 1.5,
                unit: 'm',
                label: { uz: 'Uzoqlik', ru: 'Дальность' },
              },
              sliders: [
                { id: 'v0', label: { uz: 'v0', ru: 'v0' }, unit: 'm/s', min: 10, max: 30, step: 2, initial: 20 },
                { id: 'angleDeg', label: { uz: 'alpha', ru: 'alpha' }, unit: '°', min: 15, max: 75, step: 5, initial: 20 },
              ],
              whyTitle: { uz: 'Nishon!', ru: 'Цель!' },
              why: { uz: '45° da 40 m', ru: 'При 45° — 40 м' },
            },
          ],
        }}
        onClose={onClose}
        onStartPractice={onStartPractice}
      />,
    )

    // 1. uniform_accel: initial (v0=2, a=1 => 16m) fails, then a=4 => 40m passes
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/Yana bir oz\./i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Qayta urinish/i }))

    fireEvent.change(screen.getByLabelText('a'), { target: { value: '4' } })
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 2. free_fall: set h0 = 45 -> impactTime = 3s
    fireEvent.change(screen.getByLabelText('h0'), { target: { value: '45' } })
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 3. projectile: set alpha = 45 -> range = 40m
    fireEvent.change(screen.getByLabelText('alpha'), { target: { value: '45' } })
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+15 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(onStartPractice).toHaveBeenCalledTimes(1)
  })
})
