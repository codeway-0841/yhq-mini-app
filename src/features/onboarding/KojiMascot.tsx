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
  | 'lookUp'
  | 'lookRight'
  | 'lookLeft'
  | 'lookDown'
  | 'yesAnd'
  | 'successSmall'
  | 'successBigOne'
  | 'successBigTwo'
  | 'voiceBrackets'
  | 'voiceRecieve'
  | 'voiceExit'

interface KojiMascotProps {
  mode: KojiMode
  className?: string
  talking?: boolean
  dark?: boolean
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
  'koji_speech_apr_22_26.riv',
  'level-check-assessment-intro.1dfae46f.riv',
  'push_opt_in_apr_22_26.riv',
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
 * Brilliant 1:1 Rive Mascot Stage:
 * - `welcome` / `tutor` / `peek` / `voice_active` / `goal` / `celebrate`:
 *    `ask_koji.410199b8.riv` (`MAIN_AskKoji_52x52` / `AskKoji` / `AskKojiVM`)
 *    with full live ViewModel triggers (`playEnter`, `waveLeft`, `lookRight`, `yesAnd`,
 *    `successSmall`, `successBigTwo`, `voiceBrackets`, `voiceRecieve`, `isTalking`, `darkMode`).
 * - `diagnostic` (S14 Level Check intro):
 *    `level-check-assessment-intro.1dfae46f.riv` (`MAIN_AssessmentIntro` / `AssessmentIntro` / `LevelCheckVM`)
 * - `talking === true` (ADB-verified Brilliant speech animation):
 *    `koji_speech_apr_22_26.riv` (`MAIN_KojiSpeech` / `KojiSpeech` / `KojiSpeechVM`)
 *    with `speechOne` / `speechTwo` / `speechThree` triggers (speech bubble + glow + scale pulse).
 */
export function KojiMascot({
  mode,
  className = '',
  talking = false,
  dark = false,
  subject = 'math',
  gesture,
  gestureSeq = 0,
}: KojiMascotProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const vmInstanceRef = useRef<RiveVmInstance | null>(null)
  const [riveReady, setRiveReady] = useState(false)
  const [riveFailed, setRiveFailed] = useState(isJsdom)
  const talkingRef = useRef(talking)
  const darkRef = useRef(dark)
  const modeRef = useRef(mode)
  const subjectRef = useRef(subject)
  talkingRef.current = talking
  darkRef.current = dark
  modeRef.current = mode
  subjectRef.current = subject

  const stageKind = mode === 'diagnostic' ? 'assessment_intro' : talking ? 'koji_speech' : 'ask_koji'

  useEffect(() => {
    if (isJsdom) return
    const canvas = canvasRef.current
    if (!canvas) return
    setRiveReady(false)
    setRiveFailed(false)

    const cfg =
      stageKind === 'assessment_intro'
        ? {
            file: 'level-check-assessment-intro.1dfae46f.riv',
            artboard: 'MAIN_AssessmentIntro',
            stateMachine: 'AssessmentIntro',
            viewModel: 'LevelCheckVM',
          }
        : stageKind === 'koji_speech'
          ? {
              file: 'koji_speech_apr_22_26.riv',
              artboard: 'MAIN_KojiSpeech',
              stateMachine: 'KojiSpeech',
              viewModel: 'KojiSpeechVM',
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
    let speechTimer = 0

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
                if (dm) dm.value = darkRef.current
              } catch { /* optional */ }

              try {
                const talkProp = inst.boolean?.('isTalking')
                if (talkProp) talkProp.value = talkingRef.current
                const glowProp = inst.number?.('glowSolidIntentsity')
                if (glowProp) glowProp.value = talkingRef.current ? 1 : 0
              } catch { /* optional */ }

              if (stageKind === 'koji_speech') {
                // Brilliant speech state machine: speech-bubble waves + glow + body scale pulse.
                const speechTriggers = ['speechOne', 'speechTwo', 'speechThree'] as const
                let seq = 0
                const fireSpeech = () => {
                  if (disposed) return
                  try { inst.trigger?.(speechTriggers[seq % speechTriggers.length])?.trigger() } catch { /* optional */ }
                  seq += 1
                }
                rafId = requestAnimationFrame(() => {
                  resize()
                  fireSpeech()
                  speechTimer = window.setInterval(fireSpeech, 1300)
                })
              } else if (stageKind === 'assessment_intro') {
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
                      } else if (currentMode === 'peek') {
                        inst.trigger?.('lookDown')?.trigger()
                      } else if (currentMode === 'voice_active') {
                        inst.trigger?.('voiceBrackets')?.trigger()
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
            if (!disposed) {
              setRiveReady(false)
              setRiveFailed(true)
            }
          },
        })

        if (typeof ResizeObserver !== 'undefined') {
          observer = new ResizeObserver(resize)
          observer.observe(canvas)
        }
      })
      .catch(() => {
        if (!disposed) {
          setRiveReady(false)
          setRiveFailed(true)
        }
      })

    return () => {
      disposed = true
      if (speechTimer) window.clearInterval(speechTimer)
      if (stageKind === 'koji_speech') {
        try { vmInstanceRef.current?.trigger?.('exitKoji')?.trigger() } catch { /* optional */ }
      }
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
      const glowProp = inst.number?.('glowSolidIntentsity')
      if (glowProp) glowProp.value = talking ? 1 : 0
      if (mode === 'voice_active') {
        inst.trigger?.(talking ? 'voiceBrackets' : 'voiceExit')?.trigger()
      }
    } catch { /* optional */ }
  }, [mode, talking])

  useEffect(() => {
    const inst = vmInstanceRef.current
    if (!inst) return
    try {
      const dm = inst.boolean?.('darkMode')
      if (dm) dm.value = dark
    } catch { /* optional */ }
  }, [dark])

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
      {riveFailed && !riveReady && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <KojiInstantFallback />
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={`block size-full transition-opacity duration-100 ${riveReady ? 'opacity-100' : 'opacity-0'}`}
        aria-hidden="true"
      />
    </div>
  )
}

/**
 * Brilliant native S19 Push Opt-In Rive stage (`push_opt_in_apr_22_26.riv`)
 * Falls back cleanly to children if WebGL/Rive is unavailable (e.g. jsdom).
 */
export function PushOptInRive({
  className = '',
  fallback,
}: {
  className?: string
  fallback: React.ReactNode
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [riveReady, setRiveReady] = useState(false)

  useEffect(() => {
    if (isJsdom) return
    const canvas = canvasRef.current
    if (!canvas) return
    setRiveReady(false)

    let disposed = false
    let rive: Rive | null = null
    let observer: ResizeObserver | null = null
    let rafId = 0

    void Promise.all([loadBrilliantRiveRuntime(), getBrilliantBuffer('push_opt_in_apr_22_26.riv')])
      .then(([mod, buffer]) => {
        if (disposed) return
        const { Rive: RiveCtor, Layout, Fit, Alignment } = mod
        const resize = () => {
          if (rive && canvas.clientWidth > 0 && canvas.clientHeight > 0) {
            try { rive.resizeDrawingSurfaceToCanvas() } catch { /* ignore */ }
          }
        }
        rive = new RiveCtor({
          buffer: buffer.slice(0),
          canvas,
          autoplay: true,
          autoBind: false,
          useOffscreenRenderer: true,
          layout: new Layout({ fit: Fit.Contain, alignment: Alignment.Center }),
          onLoad: () => {
            if (disposed || !rive) return
            resize()
            setRiveReady(true)
            try {
              const vm = rive.viewModelByName('OptInVM') ?? rive.defaultViewModel?.()
              const inst = (vm?.defaultInstance() ?? vm?.instance() ?? null) as unknown as RiveVmInstance | null
              if (inst) {
                rive.bindViewModelInstance(inst as never)
                rafId = requestAnimationFrame(() => {
                  if (disposed) return
                  try { inst.trigger?.('playAnimation')?.trigger() } catch { /* optional */ }
                })
              }
            } catch { /* optional */ }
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
      if (rafId) cancelAnimationFrame(rafId)
      observer?.disconnect()
      rive?.cleanup()
    }
  }, [])

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {!riveReady && fallback}
      <canvas
        ref={canvasRef}
        className={`block size-full transition-opacity duration-200 ${riveReady ? 'opacity-100' : 'pointer-events-none absolute inset-0 opacity-0'}`}
        aria-hidden="true"
      />
    </div>
  )
}
