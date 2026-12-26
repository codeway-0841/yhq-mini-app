import { useEffect, useRef, useState } from 'react'
import type { Rive } from '@rive-app/webgl2-course'
import {
  getBrilliantBuffer,
  loadBrilliantRiveRuntime,
} from '../../shared/components/BrilliantEndstateRive'

export type KojiMode =
  | 'welcome'
  | 'tutor'
  | 'peek'
  | 'voice_active'
  | 'goal'
  | 'diagnostic'
  | 'celebrate'

export type KojiGesture =
  | 'waveLeft'
  | 'waveRight'
  | 'lookRight'
  | 'lookLeft'
  | 'yesAnd'
  | 'successSmall'
  | 'successBigOne'
  | 'successBigTwo'

interface KojiMascotProps {
  mode: KojiMode
  className?: string
  talking?: boolean
  subject?: 'math' | 'cs'
  /** Increment/change to fire a live gesture without remounting the Rive WebGL canvas */
  gesture?: KojiGesture
  gestureSeq?: number
}

interface RiveVmInstance {
  boolean?: (name: string) => { value: boolean } | null
  number?: (name: string) => { value: number } | null
  string?: (name: string) => { value: string } | null
  trigger?: (name: string) => { trigger: () => void } | null
}

const isJsdom =
  typeof window !== 'undefined' && Boolean(window.navigator?.userAgent?.includes('jsdom'))

const ONBOARDING_RIVE_FILES = [
  'ask_koji.410199b8.riv',
  'level-check-assessment-intro.1dfae46f.riv',
] as const

/** Preload onboarding Rive binaries + WASM runtime on flow entry so step transitions are instant. */
export function preloadOnboardingRive(): void {
  if (isJsdom || typeof window === 'undefined') return
  void loadBrilliantRiveRuntime().catch(() => undefined)
  for (const file of ONBOARDING_RIVE_FILES) {
    void getBrilliantBuffer(file).catch(() => undefined)
  }
}

/** Instant zero-latency Koji vector placeholder shown only until WebGL Rive first frame is ready */
function KojiInstantFallback() {
  return (
    <svg viewBox="0 0 80 80" className="size-3/4 max-h-28 max-w-28" aria-hidden="true">
      <defs>
        <linearGradient id="kojiFallbackGrad" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#1ED760" />
          <stop offset="62%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#BEF264" />
        </linearGradient>
      </defs>
      <path
        d="M40 10 C47 10, 51 20, 58 23 C65 26, 70 32, 70 40 C70 48, 65 54, 58 57 C51 60, 47 70, 40 70 C33 70, 29 60, 22 57 C15 54, 10 48, 10 40 C10 32, 15 26, 22 23 C29 20, 33 10, 40 10 Z"
        fill="url(#kojiFallbackGrad)"
      />
      <rect x="28" y="30" width="24" height="19" rx="6" fill="#FFFFFF" />
      <rect x="36" y="36" width="9" height="11" rx="1.5" fill="#09090B" />
    </svg>
  )
}

/**
 * Brilliant.org /welcome/ 1:1 Rive stage:
 * - `welcome` / `tutor` / `peek` / `voice_active` / `goal` / `celebrate`:
 *    `ask_koji.410199b8.riv` (`MAIN_AskKoji_52x52` / `AskKoji` / `AskKojiVM`)
 * - `diagnostic` (Screen 12 intro):
 *    `level-check-assessment-intro.1dfae46f.riv` (`MAIN_AssessmentIntro` / `AssessmentIntro` / `LevelCheckVM`)
 */
export function KojiMascot({
  mode,
  className = '',
  talking = false,
  subject = 'math',
  gesture,
  gestureSeq = 0,
}: KojiMascotProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const vmInstanceRef = useRef<RiveVmInstance | null>(null)
  const [riveReady, setRiveReady] = useState(false)
  const talkingRef = useRef(talking)
  const modeRef = useRef(mode)
  const subjectRef = useRef(subject)
  talkingRef.current = talking
  modeRef.current = mode
  subjectRef.current = subject

  const stageKind = mode === 'diagnostic' ? 'assessment_intro' : 'ask_koji'

  useEffect(() => {
    if (isJsdom) return
    const canvas = canvasRef.current
    if (!canvas) return
    setRiveReady(false)

    const cfg =
      stageKind === 'assessment_intro'
        ? {
            file: 'level-check-assessment-intro.1dfae46f.riv',
            artboard: 'MAIN_AssessmentIntro',
            stateMachine: 'AssessmentIntro',
            viewModel: 'LevelCheckVM',
          }
        : {
            file: 'ask_koji.410199b8.riv',
            artboard: 'MAIN_AskKoji_52x52',
            stateMachine: 'AskKoji',
            viewModel: 'AskKojiVM',
          }

    let disposed = false
    let rive: Rive | null = null
    let observer: ResizeObserver | null = null
    let rafId = 0

    void Promise.all([loadBrilliantRiveRuntime(), getBrilliantBuffer(cfg.file)])
      .then(([mod, buffer]) => {
        if (disposed) return
        const { Rive: RiveCtor, Layout, Fit, Alignment } = mod

        const resize = () => {
          if (rive && canvas.clientWidth > 0 && canvas.clientHeight > 0) {
            try {
              rive.resizeDrawingSurfaceToCanvas()
            } catch {
              // ignore detached canvas
            }
          }
        }

        rive = new RiveCtor({
          buffer: buffer.slice(0),
          canvas,
          artboard: cfg.artboard,
          stateMachines: cfg.stateMachine,
          autoplay: true,
          autoBind: false,
          useOffscreenRenderer: true,
          layout: new Layout({
            fit: Fit.Contain,
            alignment: Alignment.Center,
          }),
          onLoad: () => {
            if (disposed || !rive) return
            resize()
            setRiveReady(true)

            try {
              const vm = rive.viewModelByName(cfg.viewModel) ?? rive.defaultViewModel?.()
              const inst = (vm?.defaultInstance() ?? vm?.instance() ?? null) as unknown as RiveVmInstance | null
              if (!inst) return
              rive.bindViewModelInstance(inst as never)
              vmInstanceRef.current = inst

              try {
                const dm = inst.boolean?.('darkMode')
                if (dm) dm.value = false
              } catch { /* optional */ }

              try {
                const talkProp = inst.boolean?.('isTalking')
                if (talkProp) talkProp.value = talkingRef.current
              } catch { /* optional */ }

              if (stageKind === 'assessment_intro') {
                try {
                  const colorProp = inst.number?.('color')
                  if (colorProp) colorProp.value = subjectRef.current === 'cs' ? 5 : 1
                } catch { /* optional */ }

                rafId = requestAnimationFrame(() => {
                  resize()
                  rafId = requestAnimationFrame(() => {
                    if (disposed) return
                    try { inst.trigger?.('playAssessmentIntro')?.trigger() } catch { /* optional */ }
                  })
                })
              } else {
                rafId = requestAnimationFrame(() => {
                  resize()
                  rafId = requestAnimationFrame(() => {
                    if (disposed) return
                    try {
                      inst.trigger?.('playEnter')?.trigger()
                      const currentMode = modeRef.current
                      if (currentMode === 'welcome') {
                        inst.trigger?.('waveLeft')?.trigger()
                      } else if (currentMode === 'tutor') {
                        inst.trigger?.('lookRight')?.trigger()
                      } else if (currentMode === 'voice_active') {
                        inst.trigger?.('yesAnd')?.trigger()
                      } else if (currentMode === 'celebrate') {
                        inst.trigger?.('successBigTwo')?.trigger()
                      }
                    } catch {
                      // optional triggers
                    }
                  })
                })
              }
            } catch {
              // fallback to default autoplay
            }
          },
          onLoadError: () => {
            if (!disposed) setRiveReady(false)
          },
        })

        if (typeof ResizeObserver !== 'undefined') {
          observer = new ResizeObserver(resize)
          observer.observe(canvas)
        }
      })
      .catch(() => {
        if (!disposed) setRiveReady(false)
      })

    return () => {
      disposed = true
      vmInstanceRef.current = null
      if (rafId) cancelAnimationFrame(rafId)
      observer?.disconnect()
      rive?.cleanup()
    }
  }, [stageKind])

  useEffect(() => {
    const inst = vmInstanceRef.current
    if (!inst) return
    try {
      const talkProp = inst.boolean?.('isTalking')
      if (talkProp) talkProp.value = talking
    } catch { /* optional */ }
  }, [talking])

  useEffect(() => {
    if (stageKind !== 'assessment_intro') return
    const inst = vmInstanceRef.current
    if (!inst) return
    try {
      const colorProp = inst.number?.('color')
      if (colorProp) colorProp.value = subject === 'cs' ? 5 : 1
    } catch { /* optional */ }
  }, [stageKind, subject])

  useEffect(() => {
    if (!gesture || gestureSeq <= 0) return
    const inst = vmInstanceRef.current
    if (!inst) return
    try {
      inst.trigger?.(gesture)?.trigger()
    } catch { /* optional */ }
  }, [gesture, gestureSeq])

  return (
    <div
      role="img"
      aria-label="Koji"
      className={`relative flex items-center justify-center select-none ${className}`}
    >
      {!riveReady && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <KojiInstantFallback />
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={`block size-full transition-opacity duration-150 ${riveReady ? 'opacity-100' : 'opacity-0'}`}
        aria-hidden="true"
      />
    </div>
  )
}
