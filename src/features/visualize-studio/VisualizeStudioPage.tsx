import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cog,
  Flame,
  Moon,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Volume2,
  Zap,
} from 'lucide-react'
import { useAppStore } from '../../shared/store/useAppStore'
import { goBack } from '../../shared/lib/navigation'
import { PageHeader } from '../../shared/components/ui/page-header'
import { cn } from '../../shared/lib/cn'
import { speak, stopSpeaking } from '../../shared/lib/speech'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import type { ProjectedAnchor, StudioTheme } from './engine-a'
import {
  GENERAL_PHYSICS_STUDIOS,
  type GeneralPhysicsStudioSpec,
  type MountedThreeScene,
} from './generalPhysicsScenes'
import type { StudioBilingual } from './studioTypes'
import './director-shell.css'

const STUDIO_META = [
  {
    icon: Flame,
    accentBg: 'bg-[#e05a1e]/15 text-[#e05a1e]',
    formula: 'η = 1 − T₂ / T₁  ·  P·V^γ = const',
  },
  {
    icon: Zap,
    accentBg: 'bg-[#2563eb]/15 text-[#2563eb]',
    formula: 'ε = N·B·A·ω  ·  Φ = B·S',
  },
  {
    icon: Cog,
    accentBg: 'bg-[#0d9488]/15 text-[#0d9488]',
    formula: 'F = −k·x − b·v  ·  T = 2π√(m/k)',
  },
] as const

function getInitialParams(spec: GeneralPhysicsStudioSpec, variantIdx: number): Record<string, number> {
  const v = spec.variants[variantIdx] ?? spec.variants[0]
  const base: Record<string, number> = {}
  for (const c of spec.controls) {
    base[c.id] = Number(((c.min + c.max) / 2).toFixed(1))
  }
  return {
    ...base,
    ...(spec.steps[0]?.sim ?? {}),
    ...(v?.defaults ?? {}),
  }
}

/* -------------------------------------------------------------------------- */
/*  Dedicated Full-Bleed Three.js Engine A Player (fresh canvas per studio)   */
/* -------------------------------------------------------------------------- */

function ThreeStudioPlayer({
  spec,
  onBack,
}: {
  spec: GeneralPhysicsStudioSpec
  onBack: () => void
}) {
  const language = useAppStore((s) => s.settings.language)
  const appTheme = useAppStore((s) => s.settings.theme)
  const isRu = language === 'ru'
  const pick = (t: StudioBilingual) => (isRu ? t.ru : t.uz)

  const [stepIdx, setStepIdx] = useState(0)
  const [variantIdx, setVariantIdx] = useState(0)
  const [studioTheme, setStudioTheme] = useState<StudioTheme>(() =>
    appTheme === 'dark' ? 'dark' : 'light',
  )
  const [params, setParams] = useState<Record<string, number>>(() => getInitialParams(spec, 0))
  const [playing, setPlaying] = useState(true)
  const [tuneOpen, setTuneOpen] = useState(false)
  const [simSnapshot, setSimSnapshot] = useState<Record<string, number>>(() =>
    spec.simModel(getInitialParams(spec, 0), spec.variants[0]?.name ?? '', 0),
  )
  const [anchors, setAnchors] = useState<Record<string, ProjectedAnchor>>({})

  const step = spec.steps[stepIdx] ?? spec.steps[0]
  const variant = spec.variants[variantIdx] ?? spec.variants[0]

  const variantKeys = useMemo(() => {
    const keys = new Set<string>()
    for (const v of spec.variants) {
      for (const k of Object.keys(v.defaults)) keys.add(k)
    }
    return keys
  }, [spec.variants])

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const mountedRef = useRef<MountedThreeScene | null>(null)
  const simTimeRef = useRef(0)
  const paramsRef = useRef(params)
  const stepRef = useRef(step)
  const variantRef = useRef(variant)
  const playingRef = useRef(playing)

  paramsRef.current = params
  stepRef.current = step
  variantRef.current = variant
  playingRef.current = playing

  useEffect(() => () => stopSpeaking(), [])

  // Mount a brand-new Three.js Engine A scene on a fresh <canvas>
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    simTimeRef.current = 0
    const mounted = spec.mount(canvas, studioTheme)
    mountedRef.current = mounted

    const s0 = stepRef.current
    mounted.stage.setFocus(s0.focus, s0.accents)
    if (s0.reveal !== undefined) mounted.stage.setReveal(s0.reveal ?? null)
    mounted.stage.goToCamera(s0.camera.preset, s0.camera.zoom)

    const onResize = () => mounted.stage.resize()
    window.addEventListener('resize', onResize)

    let rafId = 0
    let lastTs = performance.now()
    let uiThrottle = 0

    const loop = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000)
      lastTs = ts
      if (playingRef.current) simTimeRef.current += dt

      const sim = spec.simModel(paramsRef.current, variantRef.current.name, simTimeRef.current)
      mounted.update(dt, sim, paramsRef.current)
      mounted.stage.render(dt)

      uiThrottle += dt
      if (uiThrottle >= 0.08) {
        uiThrottle = 0
        setSimSnapshot(sim)
        const nextAnchors: Record<string, ProjectedAnchor> = {}
        for (const co of stepRef.current.callouts) {
          const pt = mounted.stage.projectAnchor(co.target)
          if (pt && pt.visible) nextAnchors[co.target] = pt
        }
        setAnchors(nextAnchors)
      }
      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      mounted.dispose()
      mountedRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec])

  useEffect(() => {
    mountedRef.current?.stage.setTheme(studioTheme)
  }, [studioTheme])

  useEffect(() => {
    const m = mountedRef.current
    if (!m) return
    m.stage.setFocus(step.focus, step.accents)
    m.stage.setReveal(step.reveal ?? null)
    m.stage.goToCamera(step.camera.preset, step.camera.zoom)
    if (step.tryOut) setTuneOpen(true)
  }, [step])

  const goToStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(spec.steps.length - 1, nextIdx))
    const nextStep = spec.steps[clamped]
    setStepIdx(clamped)
    if (nextStep.sim) {
      setParams((prev) => {
        const merged = { ...prev }
        for (const [k, v] of Object.entries(nextStep.sim!)) {
          if (!variantKeys.has(k)) merged[k] = v
        }
        return merged
      })
    }
    playSound('assessment-click-option-1')
    haptics.impact('light')
  }

  const selectVariant = (idx: number) => {
    const nextV = spec.variants[idx]
    if (!nextV) return
    setVariantIdx(idx)
    setParams((prev) => ({ ...prev, ...nextV.defaults }))
    playSound('assessment-click-option-1')
    haptics.impact('light')
  }

  const tryOutPassed = step.tryOut ? step.tryOut.check(simSnapshot, params) : false
  const isDark = studioTheme === 'dark'
  const viewW = typeof window !== 'undefined' ? window.innerWidth : 390
  const viewH = typeof window !== 'undefined' ? window.innerHeight : 844

  return (
    <div className="vs-director-root" data-theme={studioTheme} data-scene={spec.sceneId}>
      {/* Full-Bleed Three.js Engine A WebGL Stage */}
      <div className="vs-stage">
        <canvas key={spec.sceneId} ref={canvasRef} aria-label={pick(spec.title)} />
      </div>

      {/* Collision-Free SVG Leader-Line Callouts (Max 2) */}
      <div className="vs-callouts">
        <svg className="vs-callout-svg" aria-hidden="true">
          {step.callouts.slice(0, 2).map((co, idx) => {
            const pt = anchors[co.target]
            if (!pt) return null
            const chipX = Math.max(96, Math.min(viewW - 96, pt.x + (idx === 0 ? -36 : 36)))
            const chipY = Math.max(
              152,
              Math.min(viewH - 255, pt.y + (co.place === 'bottom' ? 42 : -46)),
            )
            return (
              <g key={co.target}>
                <line className="vs-callout-line" x1={pt.x} y1={pt.y} x2={chipX} y2={chipY} />
                <circle className="vs-callout-halo" cx={pt.x} cy={pt.y} r="5.5" />
                <circle className="vs-callout-dot" cx={pt.x} cy={pt.y} r="3" />
              </g>
            )
          })}
        </svg>

        {step.callouts.slice(0, 2).map((co, idx) => {
          const pt = anchors[co.target]
          if (!pt) return null
          const chipX = Math.max(96, Math.min(viewW - 96, pt.x + (idx === 0 ? -36 : 36)))
          const chipY = Math.max(
            152,
            Math.min(viewH - 255, pt.y + (co.place === 'bottom' ? 42 : -46)),
          )
          return (
            <div
              key={co.target}
              className="vs-callout-chip"
              style={{ transform: `translate(${chipX}px, ${chipY}px) translate(-50%, -50%)` }}
            >
              {pick(co.label)}
            </div>
          )
        })}
      </div>

      {/* Floating Top Frameless Director Header */}
      <header
        className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex flex-col gap-2 px-3 pb-1"
        style={{ paddingTop: 'calc(var(--safe-top, env(safe-area-inset-top, 0px)) + 8px)' }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="pointer-events-auto flex min-w-0 items-start gap-2">
            <button
              type="button"
              onClick={() => {
                stopSpeaking()
                onBack()
              }}
              aria-label={isRu ? 'Назад' : 'Orqaga'}
              className="vs-glass-strong mt-0.5 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full active:scale-95"
            >
              <ArrowLeft size={17} />
            </button>

            <div className="min-w-0">
              <span className="inline-block rounded-md bg-[#e05a1e]/15 px-1.5 py-0.5 font-mono text-[10px] font-black tracking-wider text-[#e05a1e]">
                {pick(spec.badge)}
              </span>
              <h1 className="mt-0.5 truncate font-display text-[16px] font-black leading-tight sm:text-[19px]">
                {pick(spec.title)}
              </h1>
              <p className="truncate text-[11px] font-medium opacity-65">
                {pick(spec.about)}
              </p>
            </div>
          </div>

          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                mountedRef.current?.stage.resetCamera()
                haptics.impact('light')
              }}
              aria-label={isRu ? 'Сброс камеры' : 'Kamerani tiklash'}
              className="vs-glass-strong grid size-8 cursor-pointer place-items-center rounded-full active:scale-95"
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              onClick={() => {
                speak(pick(step.narration), isRu ? 'ru' : 'uz')
                haptics.impact('light')
              }}
              aria-label={isRu ? 'Озвучить' : 'Tinglash'}
              className="vs-glass-strong grid size-8 cursor-pointer place-items-center rounded-full active:scale-95"
            >
              <Volume2 size={14} />
            </button>
            <button
              type="button"
              onClick={() => {
                setStudioTheme((t) => (t === 'dark' ? 'light' : 'dark'))
                haptics.impact('light')
              }}
              aria-label={isRu ? 'Тема студии' : 'Studiya rejimi'}
              className="vs-glass-strong grid size-8 cursor-pointer place-items-center rounded-full active:scale-95"
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </div>

        {/* SimModel Monospace Telemetry Strip */}
        <div className="vs-glass-panel pointer-events-auto grid grid-cols-4 gap-1.5 rounded-2xl px-3 py-1.5">
          {spec.telemetry.map((t) => (
            <div key={t.id} className="min-w-0">
              <span className="block truncate text-[9px] font-bold uppercase tracking-wider opacity-55">
                {pick(t.label)}
              </span>
              <span className="block truncate font-mono text-[12px] font-black text-[#e05a1e]">
                {t.format(simSnapshot, params, variant.name)}
              </span>
            </div>
          ))}
        </div>
      </header>

      {/* Floating Bottom Cinema-Minimal Director Dock */}
      <footer
        className="pointer-events-none fixed right-0 bottom-0 left-0 z-20 flex flex-col gap-2 px-3 pt-1"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 10px)' }}
      >
        <div className="vs-glass-strong pointer-events-auto mx-auto flex w-full max-w-[680px] flex-col gap-2 rounded-3xl p-3">
          {tuneOpen && (
            <div
              className={cn(
                'flex flex-col gap-2 rounded-2xl border p-2.5',
                isDark ? 'border-white/10 bg-[#111317]/80' : 'border-black/8 bg-[#f6f5f0]/85',
              )}
            >
              {spec.controls.map((ctrl) => {
                const val = params[ctrl.id] ?? ctrl.min
                return (
                  <label key={ctrl.id} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[11.5px] font-extrabold">
                      <span>{pick(ctrl.label)}</span>
                      <span className="font-mono text-[#e05a1e]">
                        {val}
                        {ctrl.unit}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={ctrl.min}
                      max={ctrl.max}
                      step={ctrl.step}
                      value={val}
                      aria-label={pick(ctrl.label)}
                      onChange={(e) => {
                        const nextNum = Number(e.target.value)
                        setParams((prev) => ({ ...prev, [ctrl.id]: nextNum }))
                        haptics.impact('light')
                      }}
                      className="h-2 w-full cursor-pointer accent-[#e05a1e]"
                    />
                  </label>
                )
              })}
            </div>
          )}

          {step.tryOut && (
            <div
              className={cn(
                'flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-[11.5px] font-extrabold',
                tryOutPassed
                  ? 'border-[#157a59] bg-[#157a59]/15 text-[#157a59]'
                  : 'border-[#e05a1e]/40 bg-[#e05a1e]/10 text-[#e05a1e]',
              )}
            >
              <CheckCircle2 size={15} className="shrink-0" />
              <span>{tryOutPassed ? pick(step.tryOut.successText) : pick(step.tryOut.prompt)}</span>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[13px] font-black">{pick(step.title)}</span>
              <span className="font-mono text-[10.5px] font-bold opacity-55">
                {stepIdx + 1}/{spec.steps.length}
              </span>
            </div>
            <p className="mt-0.5 text-[12px] font-medium leading-snug opacity-80">
              {pick(step.narration)}
            </p>
          </div>

          <div className="flex gap-1 overflow-x-auto">
            {spec.steps.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                onClick={() => goToStep(idx)}
                className={cn(
                  'shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[10.5px] font-extrabold transition-colors',
                  idx === stepIdx
                    ? 'bg-[#e05a1e] text-white'
                    : isDark
                      ? 'bg-white/8 text-white/70'
                      : 'bg-black/6 text-black/65',
                )}
              >
                {pick(st.tab)}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1">
              {spec.variants.map((v, idx) => (
                <button
                  key={v.name}
                  type="button"
                  onClick={() => selectVariant(idx)}
                  className={cn(
                    'cursor-pointer rounded-full border px-2.5 py-1 text-[10.5px] font-extrabold transition-colors',
                    idx === variantIdx
                      ? isDark
                        ? 'border-[#f2f2ef] bg-[#f2f2ef] text-[#111317]'
                        : 'border-[#16171a] bg-[#16171a] text-[#f8f7f2]'
                      : isDark
                        ? 'border-white/15 bg-transparent text-white/70'
                        : 'border-black/15 bg-transparent text-black/70',
                  )}
                >
                  {pick(v.label)}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setTuneOpen((o) => !o)
                  haptics.impact('light')
                }}
                aria-pressed={tuneOpen}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-extrabold',
                  tuneOpen
                    ? 'border-[#e05a1e] bg-[#e05a1e] text-white'
                    : isDark
                      ? 'border-white/15 bg-white/5 text-[#f2f2ef]'
                      : 'border-black/15 bg-white/80 text-[#16171a]',
                )}
              >
                <SlidersHorizontal size={11} />
                <span>{isRu ? 'Настроить' : 'Sozlash'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPlaying((p) => !p)
                  haptics.impact('light')
                }}
                aria-label={playing ? (isRu ? 'Пауза' : 'Pauza') : isRu ? 'Пуск' : 'Start'}
                className={cn(
                  'grid size-7 cursor-pointer place-items-center rounded-full border',
                  isDark ? 'border-white/15 bg-white/5' : 'border-black/15 bg-white/80',
                )}
              >
                {playing ? <Pause size={12} /> : <Play size={12} />}
              </button>

              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => goToStep(stepIdx - 1)}
                aria-label={isRu ? 'Назад' : 'Oldingi'}
                className={cn(
                  'grid size-7 cursor-pointer place-items-center rounded-full border disabled:opacity-35',
                  isDark ? 'border-white/15 bg-white/5' : 'border-black/15 bg-white/80',
                )}
              >
                <ChevronLeft size={14} />
              </button>

              <button
                type="button"
                disabled={stepIdx === spec.steps.length - 1}
                onClick={() => goToStep(stepIdx + 1)}
                aria-label={isRu ? 'Далее' : 'Keyingi'}
                className="grid size-7 cursor-pointer place-items-center rounded-full bg-[#e05a1e] text-white disabled:opacity-35"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Gallery Hub — Separate Cards per Physics Branch (like Widget MVP)         */
/* -------------------------------------------------------------------------- */

export default function VisualizeStudioPage() {
  const navigate = useNavigate()
  const language = useAppStore((s) => s.settings.language)
  const isRu = language === 'ru'
  const pick = (t: StudioBilingual) => (isRu ? t.ru : t.uz)
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  if (activeIdx !== null) {
    const selected = GENERAL_PHYSICS_STUDIOS[activeIdx]
    return (
      <ThreeStudioPlayer
        key={selected.sceneId}
        spec={selected}
        onBack={() => setActiveIdx(null)}
      />
    )
  }

  return (
    <div className="min-h-dvh bg-pcanvas">
      <PageHeader
        title={isRu ? 'Visualize 3D · Физика' : 'Visualize 3D · Fizika'}
        size="lg"
        onBack={() => goBack(navigate)}
        className="mb-3"
      />

      <div className="mx-auto flex max-w-[680px] flex-col gap-3 px-4 pb-10">
        <div className="rounded-3xl bg-psurface p-4">
          <p className="text-[13.5px] font-semibold leading-snug text-pmuted">
            {isRu
              ? 'Интерактивные 3D CAD-студии на базе Three.js Engine A. Выберите раздел общей физики, чтобы открыть 3D-разрез, вращать камеру и управлять параметрами.'
              : 'Three.js Engine A asosidagi interaktiv 3D CAD studiyalar. Istalgan umumiy fizika bo‘limini tanlab, 3D kesma modelni aylantiring va parametrlarni boshqaring.'}
          </p>
        </div>

        {GENERAL_PHYSICS_STUDIOS.map((st, idx) => {
          const meta = STUDIO_META[idx] ?? STUDIO_META[0]
          const Icon = meta.icon
          return (
            <button
              key={st.sceneId}
              type="button"
              onClick={() => {
                haptics.impact('light')
                playSound('assessment-click-option-1')
                setActiveIdx(idx)
              }}
              className="flex w-full cursor-pointer items-start gap-3.5 rounded-3xl border border-pline bg-pcard p-4 text-left transition-transform active:scale-[0.985]"
            >
              <span className={cn('grid size-12 shrink-0 place-items-center rounded-2xl', meta.accentBg)}>
                <Icon size={24} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-[10.5px] font-black tracking-wider text-[#e05a1e]">
                  {idx + 1}. {pick(st.badge)}
                </span>
                <span className="mt-0.5 block font-display text-[16.5px] font-black leading-snug text-pfg">
                  {pick(st.title)}
                </span>
                <span className="mt-1 block text-[12.5px] font-medium leading-snug text-pmuted">
                  {pick(st.about)}
                </span>
                <span className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-lg bg-psurface px-2 py-0.5 font-mono text-[11px] font-bold text-pfg">
                    {meta.formula}
                  </span>
                  <span className="text-[12px] font-extrabold text-pprimary">
                    {st.steps.length} {isRu ? 'шагов →' : 'qadam →'}
                  </span>
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
