import { useEffect, useRef } from 'react'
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
                  rafId = requestAnimationFrame(() => {
                    if (disposed) return
                    try { inst.trigger?.('playAssessmentIntro')?.trigger() } catch { /* optional */ }
                  })
                })
              } else {
                rafId = requestAnimationFrame(() => {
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
        })

        if (typeof ResizeObserver !== 'undefined') {
          observer = new ResizeObserver(resize)
          observer.observe(canvas)
        }
      })
      .catch(() => undefined)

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
      <canvas ref={canvasRef} className="block size-full" aria-hidden="true" />
    </div>
  )
}
