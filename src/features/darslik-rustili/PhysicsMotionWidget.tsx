import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Volume2 } from 'lucide-react'
import { cn } from '../../shared/lib/cn'
import { speak, stopSpeaking } from '../../shared/lib/speech'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import type { BilingualText, LessonAct } from './BrilliantInteractiveEngine'
import type { WidgetEvaluationState } from './BrilliantWidgetEngines'
import {
  buildProjectileCurve,
  computeFreeFallMetrics,
  computeProjectileMetrics,
  sampleFreeFall,
  sampleProjectile,
  sampleUniformAccel,
  type PhysicsMotionMode,
} from './physicsMotionMath'

export interface PhysicsSliderSpec {
  id: 'v0' | 'a' | 'h0' | 'g' | 'angleDeg'
  label: BilingualText
  unit: string
  min: number
  max: number
  step: number
  initial: number
}

export interface PhysicsMotionStepSpec {
  kind: 'physics_motion'
  id: string
  act?: LessonAct
  mode: PhysicsMotionMode
  prompt: BilingualText
  formulaHint?: string
  /** Fixed duration in seconds for uniform_accel (default 4s) */
  duration?: number
  /** Gravity constant for projectile mode (default 10 m/s^2 for clean school math) */
  gravity?: number
  /** Target metric to match */
  goal: {
    metric: 'distance' | 'finalSpeed' | 'impactTime' | 'range' | 'maxHeight'
    target: number
    tolerance: number
    unit: string
    label: BilingualText
  }
  sliders: readonly PhysicsSliderSpec[]
  whyTitle: BilingualText
  why: BilingualText
}

export type PhysicsMotionValues = Record<string, number>

export function getInitialPhysicsValues(step: PhysicsMotionStepSpec): PhysicsMotionValues {
  return Object.fromEntries(step.sliders.map((s) => [s.id, s.initial]))
}

export function computePhysicsGoalValue(
  step: PhysicsMotionStepSpec,
  values: PhysicsMotionValues,
): number {
  const get = (id: PhysicsSliderSpec['id'], fallback: number) =>
    values[id] ?? step.sliders.find((s) => s.id === id)?.initial ?? fallback

  if (step.mode === 'uniform_accel') {
    const duration = step.duration ?? 4
    const s = sampleUniformAccel({ v0: get('v0', 2), a: get('a', 2), duration }, duration)
    return step.goal.metric === 'finalSpeed' ? s.v : s.x
  }

  if (step.mode === 'free_fall') {
    const m = computeFreeFallMetrics({ h0: get('h0', 45), g: get('g', 10) })
    return step.goal.metric === 'finalSpeed' ? m.impactSpeed : m.impactTime
  }

  const m = computeProjectileMetrics({
    v0: get('v0', 20),
    angleDeg: get('angleDeg', 30),
    g: step.gravity ?? get('g', 10),
  })
  return step.goal.metric === 'maxHeight' ? m.maxHeight : m.range
}

export function evaluatePhysicsMotion(
  step: PhysicsMotionStepSpec,
  values: PhysicsMotionValues,
): boolean {
  const actual = computePhysicsGoalValue(step, values)
  return Math.abs(actual - step.goal.target) <= step.goal.tolerance
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1)
}

interface StoryBeat {
  id: string
  focus: 'all' | 'vector' | 'curve' | 'challenge'
  title: BilingualText
  caption: BilingualText
}

interface StudioPreset {
  id: string
  label: BilingualText
  values: Partial<PhysicsMotionValues>
}

const STORY_BEATS: Record<PhysicsMotionMode, readonly StoryBeat[]> = {
  uniform_accel: [
    {
      id: 'thrust',
      focus: 'vector',
      title: { uz: '1. Kuch & Tezlanish', ru: '1. Тяга и ускорение' },
      caption: {
        uz: 'Tezlanish (a > 0) har soniyada tezlik vektorini uzaytiradi va reaktiv iz kuchayadi.',
        ru: 'Ускорение (a > 0) каждую секунду удлиняет вектор скорости и усиливает поток.',
      },
    },
    {
      id: 'curve',
      focus: 'curve',
      title: { uz: '2. Kvadratik x(t)', ru: '2. Парабола x(t)' },
      caption: {
        uz: 'Tezlik oshgani sayin bosilgan yo‘l chiziqli emas, parabola bo‘ylab tez o‘sadi.',
        ru: 'По мере роста скорости путь растёт не линейно, а по параболе x(t).',
      },
    },
    {
      id: 'try',
      focus: 'challenge',
      title: { uz: '3. Endi siz sinang', ru: '3. Попробуйте сами' },
      caption: {
        uz: 'Slayderlarni sozlab, belgilangan masofadagi yashil nishonga aniq yetib boring.',
        ru: 'Настройте ползунки и точно доведите аппарат до зелёной отметки цели.',
      },
    },
  ],
  free_fall: [
    {
      id: 'gravity',
      focus: 'vector',
      title: { uz: '1. Gravitatsiya maydoni', ru: '1. Поле тяжести' },
      caption: {
        uz: 'Jismga pastga yo‘nalgan g tezlanish ta’sir qiladi — massa tushish vaqtini o‘zgartirmaydi.',
        ru: 'На тело действует ускорение g вниз — масса не влияет на время падения.',
      },
    },
    {
      id: 'strobe',
      focus: 'curve',
      title: { uz: '2. Stroboskop izlari', ru: '2. Стробоскоп-следы' },
      caption: {
        uz: 'Teng vaqt oralig‘ida bosilgan masofa 1 : 3 : 5 nisbatda (h ∝ t²) keskin kengayadi.',
        ru: 'За равные интервалы времени путь растёт в отношении 1 : 3 : 5 (h ∝ t²).',
      },
    },
    {
      id: 'try',
      focus: 'challenge',
      title: { uz: '3. Endi siz sinang', ru: '3. Попробуйте сами' },
      caption: {
        uz: 'Sayyora gravitatsiyasi yoki balandlikni o‘zgartirib, kerakli tushish vaqtini toping.',
        ru: 'Меняйте высоту или g, чтобы получить нужное время падения.',
      },
    },
  ],
  projectile: [
    {
      id: 'launch',
      focus: 'vector',
      title: { uz: '1. Uchish vektori', ru: '1. Вектор запуска' },
      caption: {
        uz: 'Boshlang‘ich tezlik gorizontal (vₓ = const) va vertikal (vᵧ) tashkil etuvchilarga ajraladi.',
        ru: 'Начальная скорость делится на постоянную vₓ и вертикальную vᵧ.',
      },
    },
    {
      id: 'apex',
      focus: 'curve',
      title: { uz: '2. Cho‘qqi & Simmetriya', ru: '2. Вершина и симметрия' },
      caption: {
        uz: 'Eng yuqori nuqtada vᵧ = 0 bo‘ladi; 45° burchak maksimal uchish uzoqligini beradi.',
        ru: 'В высшей точке vᵧ = 0; угол 45° даёт максимальную дальность полёта.',
      },
    },
    {
      id: 'try',
      focus: 'challenge',
      title: { uz: '3. Endi siz sinang', ru: '3. Попробуйте сами' },
      caption: {
        uz: 'Tezlik va burchakni sozlab, yashil nishonni aniq uring va sinab ko‘ring.',
        ru: 'Подберите скорость и угол, чтобы точно поразить зелёную цель.',
      },
    },
  ],
}

const STUDIO_PRESETS: Record<PhysicsMotionMode, readonly StudioPreset[]> = {
  uniform_accel: [
    { id: 'cruise', label: { uz: 'Tekis (a=0)', ru: 'Равн. (a=0)' }, values: { v0: 6, a: 0 } },
    { id: 'sport', label: { uz: 'Sport', ru: 'Спорт' }, values: { v0: 2, a: 4 } },
    { id: 'boost', label: { uz: 'Turbo', ru: 'Турбо' }, values: { v0: 4, a: 7 } },
  ],
  free_fall: [
    { id: 'moon', label: { uz: 'Oy (g=2)', ru: 'Луна (g=2)' }, values: { g: 2 } },
    { id: 'mars', label: { uz: 'Mars (g=4)', ru: 'Марс (g=4)' }, values: { g: 4 } },
    { id: 'earth', label: { uz: 'Yer (g=10)', ru: 'Земля (g=10)' }, values: { g: 10 } },
  ],
  projectile: [
    { id: 'low', label: { uz: '30° Past', ru: '30° Низко' }, values: { angleDeg: 30 } },
    { id: 'opt', label: { uz: '45° Maks', ru: '45° Макс' }, values: { angleDeg: 45 } },
    { id: 'high', label: { uz: '60° Baland', ru: '60° Высоко' }, values: { angleDeg: 60 } },
  ],
}

export function PhysicsMotionWidget({
  step,
  values,
  checked,
  isRu,
  pick,
  onChange,
}: {
  step: PhysicsMotionStepSpec
  values: PhysicsMotionValues
  checked: WidgetEvaluationState
  isRu: boolean
  pick: (t: BilingualText) => string
  onChange: (next: PhysicsMotionValues) => void
}) {
  const locked = checked === 'correct'
  const [playing, setPlaying] = useState(true)
  const [simTime, setSimTime] = useState(0)
  const [beatIdx, setBeatIdx] = useState(2) // Default to active challenge view, user can step 1→2→3
  const rafRef = useRef<number | null>(null)
  const lastTsRef = useRef<number | null>(null)

  const beats = STORY_BEATS[step.mode]
  const activeBeat = beats[beatIdx] ?? beats[beats.length - 1]
  const presets = STUDIO_PRESETS[step.mode]

  const getVal = (id: PhysicsSliderSpec['id'], fallback: number) =>
    values[id] ?? step.sliders.find((s) => s.id === id)?.initial ?? fallback

  const v0 = getVal('v0', step.mode === 'projectile' ? 20 : 2)
  const a = getVal('a', 2)
  const h0 = getVal('h0', 45)
  const g = step.gravity ?? getVal('g', 10)
  const angleDeg = getVal('angleDeg', 30)
  const duration = step.duration ?? 4

  const totalTime =
    step.mode === 'uniform_accel'
      ? duration
      : step.mode === 'free_fall'
        ? computeFreeFallMetrics({ h0, g }).impactTime
        : computeProjectileMetrics({ v0, angleDeg, g }).flightTime

  useEffect(() => () => stopSpeaking(), [])

  // Smooth 60fps loop with automatic loop pause at end
  useEffect(() => {
    if (!playing) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      lastTsRef.current = null
      return
    }

    const tick = (ts: number) => {
      if (lastTsRef.current === null) lastTsRef.current = ts
      const dt = Math.min(0.05, (ts - lastTsRef.current) / 1000)
      lastTsRef.current = ts
      setSimTime((prev) => {
        const next = prev + dt
        if (next >= totalTime) {
          setPlaying(false)
          return totalTime
        }
        return next
      })
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      lastTsRef.current = null
    }
  }, [playing, totalTime])

  const togglePlay = () => {
    haptics.impact('light')
    playSound('assessment-click-option-1')
    if (simTime >= totalTime - 0.02) {
      setSimTime(0)
      setPlaying(true)
    } else {
      setPlaying((p) => !p)
    }
  }

  const resetSim = () => {
    haptics.impact('light')
    setPlaying(false)
    setSimTime(0)
  }

  const updateSlider = (id: PhysicsSliderSpec['id'], num: number) => {
    if (locked) return
    setPlaying(true)
    setSimTime(0)
    playSound('assessment-click-option-1')
    haptics.impact('light')
    onChange({ ...values, [id]: num })
  }

  const applyPreset = (preset: StudioPreset) => {
    if (locked) return
    setPlaying(true)
    setSimTime(0)
    playSound('assessment-click-option-1')
    haptics.impact('light')
    const merged: PhysicsMotionValues = { ...values }
    for (const [k, v] of Object.entries(preset.values)) {
      if (typeof v === 'number') merged[k] = v
    }
    onChange(merged)
  }

  const goalActual = computePhysicsGoalValue(step, values)
  const goalHit = Math.abs(goalActual - step.goal.target) <= step.goal.tolerance

  // Compute live samples from pure SimModel
  const uaSample = sampleUniformAccel({ v0, a, duration }, simTime)
  const uaEnd = sampleUniformAccel({ v0, a, duration }, duration)
  const uaMaxX = Math.max(50, step.goal.target * 1.25, uaEnd.x * 1.1)

  const ffMetrics = computeFreeFallMetrics({ h0, g })
  const ffSample = sampleFreeFall({ h0, g }, simTime)
  const ffMaxH = Math.max(80, h0)

  const projMetrics = computeProjectileMetrics({ v0, angleDeg, g })
  const projSample = sampleProjectile({ v0, angleDeg, g }, simTime)
  const projCurve = buildProjectileCurve({ v0, angleDeg, g }, 44)
  const projMaxX = Math.max(50, step.goal.target * 1.25, projMetrics.range * 1.12)
  const projMaxY = Math.max(25, projMetrics.maxHeight * 1.38)

  // Live 3-cell SimModel Telemetry strip
  const telemetry =
    step.mode === 'uniform_accel'
      ? [
          { label: 't', val: `${simTime.toFixed(1)} s`, tone: 'text-pfg' },
          { label: 'v(t)', val: `${fmt(uaSample.v)} m/s`, tone: 'text-[#d95f18]' },
          { label: 'x(4s)', val: `${fmt(uaEnd.x)} m`, tone: goalHit ? 'text-[#29cc57]' : 'text-pprimary' },
        ]
      : step.mode === 'free_fall'
        ? [
            { label: 'y(t)', val: `${fmt(ffSample.y)} m`, tone: 'text-pfg' },
            { label: 'v(t)', val: `${fmt(ffSample.v)} m/s`, tone: 'text-[#d95f18]' },
            { label: 't_hit', val: `${ffMetrics.impactTime.toFixed(2)} s`, tone: goalHit ? 'text-[#29cc57]' : 'text-pprimary' },
          ]
        : [
            { label: 'H_max', val: `${fmt(projMetrics.maxHeight)} m`, tone: 'text-pfg' },
            { label: 'T', val: `${projMetrics.flightTime.toFixed(1)} s`, tone: 'text-[#d95f18]' },
            { label: 'R', val: `${fmt(projMetrics.range)} m`, tone: goalHit ? 'text-[#29cc57]' : 'text-pprimary' },
          ]

  const dimCurve = activeBeat.focus === 'vector' ? 0.25 : 1
  const dimVector = activeBeat.focus === 'curve' ? 0.28 : 1

  return (
    <div className="flex w-full flex-col items-center gap-3">
      {/* Studio header prompt */}
      <h2 className="text-center font-display text-[17.5px] font-extrabold leading-snug text-pfg">
        {pick(step.prompt)}
      </h2>

      {/* Braun/Rams Guided Story Rail (Dim & Illuminate) */}
      <div className="grid w-full max-w-[360px] grid-cols-3 gap-1 rounded-2xl bg-psurface p-1.5">
        {beats.map((b, idx) => {
          const active = idx === beatIdx
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => {
                setBeatIdx(idx)
                haptics.impact('light')
              }}
              className={cn(
                'flex min-h-[36px] cursor-pointer items-center justify-center rounded-xl px-1.5 py-1.5 text-center text-[11px] font-extrabold leading-tight transition-all',
                active
                  ? 'bg-pcard text-pfg shadow-xs'
                  : 'text-pmuted hover:text-pfg',
              )}
            >
              <span className="truncate">{pick(b.title)}</span>
            </button>
          )
        })}
      </div>

      {/* Main Frameless Matte-Clay CAD Studio Stage */}
      <div
        className={cn(
          'relative w-full max-w-[360px] overflow-hidden rounded-3xl border-2 bg-psurface shadow-xs transition-colors',
          checked === 'correct'
            ? 'border-[#29cc57]'
            : checked === 'wrong'
              ? 'border-[#f59e0b]'
              : 'border-pline',
        )}
      >
        {/* Top instrument telemetry bar */}
        <div className="flex items-center justify-between border-b border-[rgb(var(--p-line-rgb)/0.7)] bg-[rgb(var(--p-card-rgb)/0.8)] px-3 py-2">
          <div className="flex items-center gap-3">
            {telemetry.map((m) => (
              <div key={m.label} className="flex flex-col leading-none">
                <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-pmuted">
                  {m.label}
                </span>
                <span className={cn('mt-0.5 font-mono text-[12.5px] font-black', m.tone)}>
                  {m.val}
                </span>
              </div>
            ))}
          </div>
          {step.formulaHint && (
            <span className="rounded-lg bg-psurface px-2 py-1 font-mono text-[11px] font-extrabold text-pfg">
              {step.formulaHint}
            </span>
          )}
        </div>

        {/* SVG Matte-Clay 2.5D CAD Canvas */}
        <div className="px-2 pt-2">
          {step.mode === 'uniform_accel' && (() => {
            const padL = 24
            const padR = 20
            const trackW = 340 - padL - padR
            const mapX = (meters: number) => padL + (Math.min(uaMaxX, Math.max(0, meters)) / uaMaxX) * trackW
            const carX = mapX(uaSample.x)
            const targetX = mapX(step.goal.target)
            const vecLen = Math.min(58, Math.max(12, uaSample.v * 2.4))
            const plumeLen = Math.min(48, Math.max(6, a * 6.5))

            const pts = Array.from({ length: 24 }, (_, i) => {
              const t = (duration * i) / 23
              const sx = sampleUniformAccel({ v0, a, duration }, t).x
              const gx = 32 + (i / 23) * 276
              const gy = 84 - (Math.min(uaMaxX, sx) / uaMaxX) * 56
              return `${gx.toFixed(1)},${gy.toFixed(1)}`
            }).join(' ')

            const areaPts = `32,84 ${pts} 308,84`

            return (
              <svg viewBox="0 0 340 198" className="h-[192px] w-full select-none" aria-label="Uniform acceleration studio">
                <defs>
                  <linearGradient id="clayBody" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f8fafc" />
                    <stop offset="55%" stopColor="#cbd5e1" />
                    <stop offset="100%" stopColor="#94a3b8" />
                  </linearGradient>
                  <linearGradient id="exhaustGlow" x1="1" y1="0.5" x2="0" y2="0.5">
                    <stop offset="0%" stopColor="#ff6b1a" stopOpacity="0.95" />
                    <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="airFlow" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3557ff" stopOpacity="0.02" />
                    <stop offset="60%" stopColor="#3557ff" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#3557ff" stopOpacity="0.04" />
                  </linearGradient>
                  <filter id="softBlur" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="3.2" />
                  </filter>
                </defs>

                {/* Upper x(t) curve instrument */}
                <g opacity={dimCurve} className="transition-opacity duration-200">
                  <rect x="20" y="10" width="300" height="82" rx="14" className="fill-pcard stroke-pline" strokeWidth="1" />
                  <line x1="32" y1="56" x2="308" y2="56" className="stroke-pline" strokeWidth="0.7" strokeDasharray="3 3" />
                  <polygon points={areaPts} fill="url(#airFlow)" />
                  <polyline fill="none" stroke="#3557ff" strokeWidth="2.4" strokeLinecap="round" points={pts} />
                  <text x="32" y="24" className="fill-pmuted font-mono text-[9.5px] font-bold">
                    x(t) · {isRu ? 'ПАРАБОЛА ПУТИ' : 'YO‘L PARABOLASI'}
                  </text>
                  <text x="308" y="24" textAnchor="end" className="fill-pprimary font-mono text-[9.5px] font-black">
                    {fmt(uaSample.x)} / {fmt(step.goal.target)} m
                  </text>
                </g>

                {/* Milled 2.5D aluminum track rail */}
                <rect x={padL - 4} y="154" width={trackW + 8} height="8" rx="4" fill="url(#clayBody)" stroke="#475569" strokeWidth="0.8" />
                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const tx = padL + frac * trackW
                  return (
                    <g key={frac}>
                      <line x1={tx} y1="154" x2={tx} y2="164" stroke="#64748b" strokeWidth="1.2" />
                      <text x={tx} y="178" textAnchor="middle" className="fill-pmuted font-mono text-[9.5px] font-bold">
                        {Math.round(frac * uaMaxX)}m
                      </text>
                    </g>
                  )
                })}

                {/* Target pin */}
                <g>
                  <line x1={targetX} y1="108" x2={targetX} y2="154" stroke="#29cc57" strokeWidth="1.8" strokeDasharray="3 2" />
                  <rect x={targetX - 18} y="98" width="36" height="15" rx="5" fill="#29cc57" />
                  <text x={targetX} y="108.5" textAnchor="middle" fill="#ffffff" className="font-mono text-[9px] font-black">
                    {fmt(step.goal.target)}m
                  </text>
                </g>

                {/* Volumetric thrust plume when accelerating */}
                {a > 0 && (
                  <g opacity={dimVector}>
                    <ellipse
                      cx={carX - 18 - plumeLen * 0.45}
                      cy="141"
                      rx={plumeLen * 0.6}
                      ry="7"
                      fill="url(#exhaustGlow)"
                      filter="url(#softBlur)"
                    />
                  </g>
                )}

                {/* Ground contact shadow */}
                <ellipse cx={carX} cy="155" rx="22" ry="3.5" fill="#0f172a" opacity="0.22" />

                {/* Matte-Clay 2.5D CAD Vehicle Pod */}
                <g transform={`translate(${carX}, 141)`}>
                  <path
                    d="M -20 6 L -20 -4 Q -18 -13 -4 -14 L 10 -12 Q 21 -9 22 4 L 22 6 Z"
                    fill="url(#clayBody)"
                    stroke="#334155"
                    strokeWidth="1.2"
                  />
                  {/* Canopy glass */}
                  <path d="M -6 -11 L 8 -10 Q 14 -7 15 -2 L -6 -2 Z" fill="#3557ff" opacity="0.82" />
                  {/* Rear thruster nozzle */}
                  <rect x="-23" y="-3" width="4" height="7" rx="1.5" fill="#475569" />
                  {/* Wheels */}
                  <circle cx="-11" cy="8" r="5" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
                  <circle cx="11" cy="8" r="5" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
                </g>

                {/* Velocity vector + callout pin */}
                <g opacity={dimVector} className="transition-opacity duration-200">
                  <line
                    x1={carX + 23}
                    y1="138"
                    x2={carX + 23 + vecLen}
                    y2="138"
                    stroke="#d95f18"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <polygon
                    points={`${carX + 25 + vecLen},138 ${carX + 18 + vecLen},133.5 ${carX + 18 + vecLen},142.5`}
                    fill="#d95f18"
                  />
                  <text
                    x={Math.min(312, carX + 24 + vecLen * 0.5)}
                    y="129"
                    textAnchor="middle"
                    fill="#d95f18"
                    className="font-mono text-[9.5px] font-black"
                  >
                    v={fmt(uaSample.v)}
                  </text>
                </g>
              </svg>
            )
          })()}

          {step.mode === 'free_fall' && (() => {
            const topY = 22
            const groundY = 166
            const spanY = groundY - topY
            const mapY = (meters: number) => groundY - (Math.min(ffMaxH, Math.max(0, meters)) / ffMaxH) * spanY
            const ballY = mapY(ffSample.y)

            const strobeCount = 5
            const strobes = Array.from({ length: strobeCount + 1 }, (_, i) => {
              const t = (ffMetrics.impactTime * i) / strobeCount
              return { t, y: mapY(sampleFreeFall({ h0, g }, t).y) }
            })
            const shadowScale = 0.45 + 0.55 * (1 - ffSample.y / ffMaxH)

            return (
              <svg viewBox="0 0 340 198" className="h-[192px] w-full select-none" aria-label="Free fall studio">
                <defs>
                  <radialGradient id="claySphere" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="45%" stopColor="#cbd5e1" />
                    <stop offset="100%" stopColor="#475569" />
                  </radialGradient>
                  <linearGradient id="fallSlipstream" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3557ff" stopOpacity="0" />
                    <stop offset="100%" stopColor="#3557ff" stopOpacity="0.35" />
                  </linearGradient>
                </defs>

                {/* Machined drop tower pillar */}
                <rect x="64" y={topY - 4} width="12" height={spanY + 6} rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="1" opacity="0.55" />
                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const y = groundY - frac * spanY
                  return (
                    <g key={frac}>
                      <line x1="60" y1={y} x2="78" y2={y} stroke="#64748b" strokeWidth="1.2" />
                      <text x="54" y={y + 3} textAnchor="end" className="fill-pmuted font-mono text-[9.5px] font-bold">
                        {Math.round(frac * ffMaxH)}m
                      </text>
                    </g>
                  )
                })}

                {/* Release arm at h0 */}
                <line x1="76" y1={mapY(h0)} x2="146" y2={mapY(h0)} stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />

                {/* Volumetric slipstream behind falling sphere */}
                <rect
                  x="130"
                  y={Math.max(mapY(h0), ballY - 38)}
                  width="16"
                  height={Math.max(0, ballY - Math.max(mapY(h0), ballY - 38))}
                  rx="8"
                  fill="url(#fallSlipstream)"
                  opacity={dimVector}
                />

                {/* Quadratic strobe dots */}
                <g opacity={dimCurve} className="transition-opacity duration-200">
                  {strobes.map((st, idx) => (
                    <g key={idx}>
                      <circle
                        cx="138"
                        cy={st.y}
                        r="4.2"
                        fill="#3557ff"
                        opacity={st.t <= simTime + 0.01 ? 0.5 : 0.14}
                      />
                    </g>
                  ))}
                </g>

                {/* Ground plate + dynamic contact shadow */}
                <rect x="44" y={groundY} width="166" height="8" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="0.9" />
                <ellipse cx="138" cy={groundY + 1} rx={14 * shadowScale} ry={3 * shadowScale} fill="#0f172a" opacity="0.28" />

                {/* Matte-Clay 3D sphere */}
                <circle cx="138" cy={ballY} r="11" fill="url(#claySphere)" stroke="#334155" strokeWidth="1.2" />

                {/* Gravity vector callout */}
                <g opacity={dimVector}>
                  <line x1="158" y1={ballY} x2="158" y2={Math.min(groundY - 4, ballY + 26)} stroke="#d95f18" strokeWidth="2.4" strokeLinecap="round" />
                  <polygon
                    points={`158,${Math.min(groundY, ballY + 30)} 153.5,${Math.min(groundY - 6, ballY + 23)} 162.5,${Math.min(groundY - 6, ballY + 23)}`}
                    fill="#d95f18"
                  />
                  <text x="167" y={ballY + 14} fill="#d95f18" className="font-mono text-[9.5px] font-black">
                    g={g}
                  </text>
                </g>

                {/* Right-side Braun telemetry card */}
                <rect x="218" y="20" width="108" height="152" rx="14" className="fill-pcard stroke-pline" strokeWidth="1" />
                <text x="230" y="42" className="fill-pmuted font-mono text-[9px] font-bold">TARGET t_hit</text>
                <text x="230" y="60" className="fill-[#29cc57] font-mono text-[15px] font-black">
                  {fmt(step.goal.target)} s
                </text>
                <line x1="230" y1="70" x2="314" y2="70" className="stroke-pline" strokeWidth="0.8" />
                <text x="230" y="88" className="fill-pmuted font-mono text-[9px] font-bold">CURRENT</text>
                <text x="230" y="106" className="fill-pprimary font-mono text-[15px] font-black">
                  {ffMetrics.impactTime.toFixed(2)} s
                </text>
                <line x1="230" y1="116" x2="314" y2="116" className="stroke-pline" strokeWidth="0.8" />
                <text x="230" y="134" className="fill-pmuted font-mono text-[9px] font-bold">v_impact</text>
                <text x="230" y="152" className="fill-pfg font-mono text-[14px] font-black">
                  {fmt(ffMetrics.impactSpeed)} m/s
                </text>
              </svg>
            )
          })()}

          {step.mode === 'projectile' && (() => {
            const padL = 28
            const groundY = 164
            const plotW = 288
            const plotH = 132
            const mapX = (x: number) => padL + (Math.min(projMaxX, Math.max(0, x)) / projMaxX) * plotW
            const mapY = (y: number) => groundY - (Math.min(projMaxY, Math.max(0, y)) / projMaxY) * plotH
            const curvePts = projCurve.map((p) => `${mapX(p.x).toFixed(1)},${mapY(p.y).toFixed(1)}`).join(' ')
            const ballX = mapX(projSample.x)
            const ballY = mapY(projSample.y)
            const targetX = mapX(step.goal.target)
            const apexX = mapX(projMetrics.range / 2)
            const apexY = mapY(projMetrics.maxHeight)

            // Instantaneous velocity vector arrow
            const vScale = 1.4
            const vxEnd = ballX + projSample.vx * vScale
            const vyEnd = ballY - projSample.vy * vScale

            // Launcher barrel angle
            const rad = (angleDeg * Math.PI) / 180
            const barrelX = padL + Math.cos(rad) * 24
            const barrelY = groundY - Math.sin(rad) * 24

            return (
              <svg viewBox="0 0 340 198" className="h-[192px] w-full select-none" aria-label="Projectile studio">
                <defs>
                  <radialGradient id="projSphere" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="45%" stopColor="#93c5fd" />
                    <stop offset="100%" stopColor="#1d4ed8" />
                  </radialGradient>
                  <filter id="plumeBlur" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="2.6" />
                  </filter>
                </defs>

                {/* Subtle horizon rule */}
                <line x1={padL} y1={apexY} x2={padL + plotW} y2={apexY} className="stroke-pline" strokeWidth="0.7" strokeDasharray="3 3" opacity={dimCurve} />

                {/* Volumetric glowing parabola ribbon */}
                <g opacity={dimCurve} className="transition-opacity duration-200">
                  <polyline
                    fill="none"
                    stroke="#3557ff"
                    strokeWidth="7"
                    opacity="0.16"
                    filter="url(#plumeBlur)"
                    points={curvePts}
                  />
                  <polyline
                    fill="none"
                    stroke="#3557ff"
                    strokeWidth="2.3"
                    strokeDasharray="5 3.5"
                    points={curvePts}
                  />
                  {/* Callout 1: Apex v_y = 0 */}
                  <circle cx={apexX} cy={apexY} r="3.5" fill="#3557ff" />
                  <rect x={Math.min(268, Math.max(36, apexX - 28))} y={Math.max(8, apexY - 22)} width="58" height="15" rx="5" className="fill-pcard stroke-pline" strokeWidth="0.8" />
                  <text x={Math.min(297, Math.max(65, apexX + 1))} y={Math.max(18.5, apexY - 11.5)} textAnchor="middle" className="fill-pprimary font-mono text-[8.8px] font-black">
                    vᵧ=0 · {fmt(projMetrics.maxHeight)}m
                  </text>
                </g>

                {/* Milled ground plate */}
                <rect x={padL - 6} y={groundY} width={plotW + 14} height="8" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="0.9" />
                {[0, 0.5, 1].map((frac) => {
                  const tx = padL + frac * plotW
                  return (
                    <text key={frac} x={tx} y="185" textAnchor="middle" className="fill-pmuted font-mono text-[9.5px] font-bold">
                      {Math.round(frac * projMaxX)}m
                    </text>
                  )
                })}

                {/* Target flag */}
                <line x1={targetX} y1={groundY - 34} x2={targetX} y2={groundY} stroke="#29cc57" strokeWidth="2.2" />
                <polygon points={`${targetX},${groundY - 34} ${targetX + 16},${groundY - 27} ${targetX},${groundY - 20}`} fill="#29cc57" />

                {/* Matte-Clay CAD Launcher Base + Articulated Barrel */}
                <line x1={padL} y1={groundY} x2={barrelX} y2={barrelY} stroke="#334155" strokeWidth="7" strokeLinecap="round" />
                <line x1={padL} y1={groundY} x2={barrelX} y2={barrelY} stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx={padL} cy={groundY} r="6.5" fill="#cbd5e1" stroke="#334155" strokeWidth="1.2" />

                {/* Live Velocity Vector Callout */}
                <g opacity={dimVector}>
                  <line x1={ballX} y1={ballY} x2={vxEnd} y2={vyEnd} stroke="#d95f18" strokeWidth="2.4" strokeLinecap="round" />
                  <circle cx={vxEnd} cy={vyEnd} r="2.8" fill="#d95f18" />
                </g>

                {/* Projectile Sphere */}
                <circle cx={ballX} cy={ballY} r="7.5" fill="url(#projSphere)" stroke="#1e3a8a" strokeWidth="1" />
              </svg>
            )
          })()}
        </div>

        {/* Narrated step caption + Play / Reset / Audio controls */}
        <div className="flex flex-col gap-2 border-t border-[rgb(var(--p-line-rgb)/0.7)] bg-[rgb(var(--p-card-rgb)/0.6)] px-3 py-2.5">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[12px] font-semibold leading-snug text-pmuted">
              {pick(activeBeat.caption)}
            </p>
            <button
              type="button"
              onClick={() => {
                speak(pick(activeBeat.caption), isRu ? 'ru' : 'uz')
                haptics.impact('light')
              }}
              aria-label={isRu ? 'Озвучить шаг' : 'Qadamni tinglash'}
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-psurface text-pprimary active:scale-95"
            >
              <Volume2 size={15} />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Preset Morph switchboard */}
            <div className="flex flex-wrap gap-1.5">
              {presets.map((pr) => (
                <button
                  key={pr.id}
                  type="button"
                  disabled={locked}
                  onClick={() => applyPreset(pr)}
                  className="min-h-[34px] cursor-pointer rounded-xl bg-psurface px-2.5 py-1.5 text-[11px] font-extrabold text-pfg transition-colors hover:text-pprimary active:scale-95"
                >
                  {pick(pr.label)}
                </button>
              ))}
            </div>

            {/* Playback buttons */}
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full bg-pprimary px-3.5 py-1.5 text-[11.5px] font-extrabold text-white shadow-[0_2px_0_#243fd6] active:translate-y-[1px]"
              >
                {playing ? <Pause size={12} /> : <Play size={12} />}
                <span>{playing ? (isRu ? 'Пауза' : 'Pauza') : isRu ? 'Пуск' : 'Start'}</span>
              </button>
              <button
                type="button"
                onClick={resetSim}
                aria-label={isRu ? 'Сбросить' : 'Qayta'}
                className="grid size-9 cursor-pointer place-items-center rounded-full bg-pcard text-pfg active:scale-95"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Machined Braun Parameter Sliders */}
      <div className="flex w-full max-w-[360px] flex-col gap-2 rounded-2xl bg-psurface p-3">
        {step.sliders.map((sl) => {
          const val = values[sl.id] ?? sl.initial
          return (
            <label key={sl.id} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[12.5px] font-extrabold">
                <span className="text-pfg">{pick(sl.label)}</span>
                <span className="rounded-lg bg-pcard px-2 py-0.5 font-mono text-pprimary">
                  {fmt(val)} {sl.unit}
                </span>
              </div>
              <input
                type="range"
                min={sl.min}
                max={sl.max}
                step={sl.step}
                value={val}
                disabled={locked}
                aria-label={pick(sl.label)}
                onChange={(e) => updateSlider(sl.id, Number(e.target.value))}
                className="h-2.5 w-full cursor-pointer accent-[#3557ff]"
              />
            </label>
          )
        })}
      </div>
    </div>
  )
}
