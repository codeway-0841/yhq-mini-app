import { memo, useEffect, useRef, type ReactNode } from 'react'
import type { Rive } from '@rive-app/webgl2-course'
import { fetchRiveAssetBuffer } from '../config/cdn'
import { useRiveFallbackState } from '../hooks/useRiveFallbackState'

/**
 * Brilliant `endstates.*.riv` hamda `progress-check.*.riv` artboardlarini view-model orqali ishga tushiradi.
 *
 * Brilliant bu artboardlarni oddiy animatsiya sifatida emas, ViewModel (`StreakEndstateVM`,
 * `StreaksForgiveVM`, `LessonEndstateVM`, `PracticeEndstateVM`, `XPStarburstVM`,
 * `ProgressCheckIntroVM`, `ProgressCheckEndstateVM`, `RateTheAppVM`, `PremiumNudgeVM`,
 * `RecommendedLevelCheckVM`) orqali boshqaradi.
 */
export type BrilliantEndstateKind =
  | 'streak'
  | 'charge'
  | 'lesson'
  | 'practice'
  | 'xp'
  | 'progress-intro'
  | 'progress-endstate'
  | 'rate-app'
  | 'premium-lock'
  | 'recommended-level'
  | 'post-checkout'
  | 'review-mistakes'
  | 'review-complete'
  | 'lcr-transition'
  | 'assessment-intro'
  | 'warm-up'
  | 'level-insertion'
  | 'koji-entrance'
  | 'icp-node'
  | 'lesson-loader'
  | 'rux-short'
  | 'rux-long'

export type BrilliantLessonTrigger = 'kojiGem' | 'kojiFlip' | 'kojiSpin' | 'koji360' | 'kojiFail'
export type BrilliantPracticeTrigger = 'play100' | 'play50Plus' | 'playFailure'
export type BrilliantProgressTrigger = 'playMastered' | 'playPassed' | 'playPoor'

const ENDSTATES_FILE = 'endstates.e233a7c3.riv'
const PROGRESS_CHECK_FILE = 'progress-check.ae37b864.riv'
const POST_CHECKOUT_FILE = 'post-checkout-flow-premium-pro.a15dbd04.riv'
const LCR_TRANSITION_FILE = 'lcr-koji-transition.c8f8f68d.riv'
const LEVEL_CHECK_FILE = 'level-check.e74e7d3c.riv'
const ASSESSMENT_INTRO_FILE = 'level-check-assessment-intro.1dfae46f.riv'
const LEVEL_INSERTION_FILE = 'level-insertion-intro.fb376b71.riv'
const LOHP_ENTRANCE_FILE = 'lohp_koji_entrance.344647d5.riv'
const ICP_NODE_FILE = 'icp-node.add6a472.riv'
const LESSON_LOADER_FILE = 'lesson_loader_apr_13_26.riv'
const RUX_SHORT_FILE = 'rux_short_apr_22_26.riv'
const RUX_LONG_FILE = 'rux_long_apr_22_26.riv'

const KIND = {
  streak:              { file: ENDSTATES_FILE,        artboard: 'MAIN_streak-endstate',       stateMachine: 'StreakEndstate',         viewModel: 'StreakEndstateVM' },
  charge:              { file: ENDSTATES_FILE,        artboard: 'Streaks Forgive',            stateMachine: 'streaksForgive',         viewModel: 'StreaksForgiveVM' },
  lesson:              { file: ENDSTATES_FILE,        artboard: 'MAIN_lesson-endstate',       stateMachine: 'LessonEndstate',         viewModel: 'LessonEndstateVM' },
  practice:            { file: ENDSTATES_FILE,        artboard: 'MAIN_practice-endstate',     stateMachine: 'PracticeEndstate',       viewModel: 'PracticeEndstateVM' },
  xp:                  { file: ENDSTATES_FILE,        artboard: 'MAIN_xp-starburst',          stateMachine: 'XPStarburst',            viewModel: 'XPStarburstVM' },
  'rate-app':          { file: ENDSTATES_FILE,        artboard: 'MAIN_RateTheApp',            stateMachine: 'RateTheApp',             viewModel: 'RateTheAppVM' },
  'premium-lock':      { file: ENDSTATES_FILE,        artboard: 'MAIN_premium-nudge',         stateMachine: 'PremiumNudgeLockBounce', viewModel: 'PremiumNudgeVM' },
  'recommended-level': { file: ENDSTATES_FILE,        artboard: 'MAIN_RecommendedLevelCheck', stateMachine: 'RecommendedLevelCheck',  viewModel: 'RecommendedLevelCheckVM' },
  'progress-intro':    { file: PROGRESS_CHECK_FILE,   artboard: 'MAIN_ProgressCheckIntro',    stateMachine: 'ProgressCheckIntro',     viewModel: 'ProgressCheckIntroVM' },
  'progress-endstate': { file: PROGRESS_CHECK_FILE,   artboard: 'MAIN_ProgressCheckEndstate', stateMachine: 'ProgressCheckEndstate',  viewModel: 'ProgressCheckEndstateVM' },
  'post-checkout':     { file: POST_CHECKOUT_FILE,    artboard: 'MAIN_PostCheckoutFlow',      stateMachine: 'PostCheckoutFlow',       viewModel: 'PostCheckoutFlowVM' },
  'review-mistakes':   { file: LCR_TRANSITION_FILE,   artboard: 'MAIN_ReviewMistakes',        stateMachine: 'ReviewMistakes',         viewModel: 'ReviewMistakesVM' },
  'lcr-transition':    { file: LEVEL_CHECK_FILE,      artboard: 'MAIN_LevelCheckTransition',  stateMachine: 'LevelCheckTransition',   viewModel: 'LevelCheckTransitionVM' },
  'assessment-intro':  { file: ASSESSMENT_INTRO_FILE, artboard: 'MAIN_AssessmentIntro',       stateMachine: 'AssessmentIntro',        viewModel: 'LevelCheckVM' },
  'warm-up':           { file: 'lesson_loader_apr_13_26.riv', artboard: 'MAIN_practice-warm-up-loader', stateMachine: 'PracticeWarmUpLoader', viewModel: 'PracticeWarmUpLoaderVM' },
  'review-complete':   { file: LEVEL_CHECK_FILE,      artboard: 'MAIN_ReviewComplete',        stateMachine: 'ReviewComplete',         viewModel: 'ReviewCompleteVM' },
  'level-insertion':   { file: LEVEL_INSERTION_FILE,  artboard: 'MAIN_LevelInsertionIntro',   stateMachine: 'LevelInsertionIntro',    viewModel: 'LevelInsertionIntroVM' },
  'koji-entrance':     { file: LOHP_ENTRANCE_FILE,    artboard: 'MAIN_KojiEntrance',          stateMachine: 'KojiEntrance',           viewModel: 'KojiEntranceVM' },
  'icp-node':          { file: ICP_NODE_FILE,         artboard: 'Gameboard Node',             stateMachine: 'ICPNode',                viewModel: 'ICPNodeVM' },
  'lesson-loader':     { file: LESSON_LOADER_FILE,    artboard: 'MAIN_Lesson Loader',         stateMachine: 'LessonLoader',           viewModel: 'LessonLoaderVM', defaultFit: 'cover' as const },
  'rux-short':         { file: RUX_SHORT_FILE,        artboard: 'MAIN_RUXKojiBook',           stateMachine: 'RUXKojiBook',            viewModel: 'RUXKojiBookVM' },
  'rux-long':          { file: RUX_LONG_FILE,         artboard: 'MAIN_RUXKojiBriefcase',      stateMachine: 'RUXKojiBriefcase',       viewModel: 'RUXKojiBriefcaseVM' },
} as const

let wasmConfigured = false

export function getBrilliantBuffer(file: string): Promise<ArrayBuffer> {
  return fetchRiveAssetBuffer(file)
}

export async function loadBrilliantRiveRuntime() {
  const [pkg, wasmMod, fallbackMod] = await Promise.all([
    import('@rive-app/webgl2-course'),
    import('@rive-app/webgl2-course/rive.wasm?url'),
    import('@rive-app/webgl2-course/rive_fallback.wasm?url'),
  ])
  const mod = ((pkg as { default?: unknown }).default ?? pkg) as typeof import('@rive-app/webgl2-course')
  if (!wasmConfigured && mod.RuntimeLoader) {
    const wasmUrl = (wasmMod as { default?: string }).default ?? wasmMod
    const fallbackUrl = (fallbackMod as { default?: string }).default ?? fallbackMod
    if (typeof wasmUrl === 'string') mod.RuntimeLoader.setWasmUrl(wasmUrl)
    if (typeof fallbackUrl === 'string') mod.RuntimeLoader.setWasmFallbackUrl(fallbackUrl)
    wasmConfigured = true
  }
  return mod
}

export function preloadBrilliantEndstateAssets(
  kinds: readonly BrilliantEndstateKind[] = ['lesson-loader', 'warm-up'],
): void {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return
  void loadBrilliantRiveRuntime().catch(() => undefined)
  const seen = new Set<string>()
  for (const kind of kinds) {
    const file = KIND[kind]?.file
    if (!file || seen.has(file)) continue
    seen.add(file)
    void getBrilliantBuffer(file).catch(() => undefined)
  }
}

export interface BrilliantEndstateRiveProps {
  kind: BrilliantEndstateKind
  label: string
  fit?: 'contain' | 'cover'
  /**
   * `streak` uchun `streakAnimation` (0 = Koji bilan birinchi seriya sahnasi, 1 = chaqmoq, 2 = marra);
   * `lesson` / `practice` / `progress-*` uchun `color` indeksi (0 = Green, 1 = Blue, 2 = Red, 3 = Orange, 4 = Yellow, 5 = Purple).
   */
  variant?: number
  /** `lesson` kind uchun qaysi Koji animatsiyasi o'ynashi */
  lessonTrigger?: BrilliantLessonTrigger
  /**
   * `MAIN_lesson-endstate` ichidagi rejim:
   * - `isLevel = false, skillCheckMastered = false` -> Oddiy dars yakuni (dumaloq podium + 3D checkmark tanga)
   * - `isLevel = true, skillCheckMastered = false`  -> Bosqich/Daraja yakuni (raqamli 3D Olmos)
   * - `skillCheckMastered = true`                   -> Skill Check Mastered (to'lqinli oltin nishon + nurlar)
   */
  isLevel?: boolean
  levelNumber?: number
  skillCheckMastered?: boolean
  /** `practice` kind uchun qaysi natija animatsiyasi o'ynashi */
  practiceTrigger?: BrilliantPracticeTrigger
  /** `progress-endstate` kind uchun qaysi bosqich imtihoni natijasi o'ynashi */
  progressTrigger?: BrilliantProgressTrigger
  /** `review-mistakes` uchun to'g'ri / jami xatolar soni */
  correctNum?: number
  totalNum?: number
  /** `level-insertion` uchun daraja nomi */
  levelTitle?: string
  /** `level-insertion` uchun tugun nomlari */
  skillTitles?: string[]
  /** `icp-node` tugun holatlari (`ICPNodeVM` 1:1) */
  nodeCompleted?: boolean
  nodeSelect?: boolean
  nodeLocked?: boolean
  nodeLevel?: boolean
  nodeProgressCheck?: boolean
  nodeMastered?: boolean
  nodePremium?: boolean
  nodeTrigger?: 'kojiAppear' | 'kojiAppearEnter' | 'kojiDisappear' | 'kojiEnterLesson' | 'kojiExitLesson'
  /** Bir xil `nodeTrigger`ni qayta ishga tushirish uchun hisoblagich */
  nodeTriggerSeq?: number
  dark?: boolean
  /** O'zgarsa animatsiya boshidan qayta o'ynaydi */
  nonce?: number
  className?: string
  fallback?: ReactNode
  /** Rive ichidagi timeline eventlari */
  onRiveEvent?: (name: string) => void
}

export const BrilliantEndstateRive = memo(function BrilliantEndstateRive({
  kind,
  label,
  fit,
  variant = 0,
  lessonTrigger = 'kojiFlip',
  isLevel = false,
  levelNumber = 1,
  skillCheckMastered = false,
  practiceTrigger = 'play100',
  progressTrigger = 'playMastered',
  correctNum = 0,
  totalNum = 5,
  levelTitle = '',
  skillTitles,
  nodeCompleted = false,
  nodeSelect = true,
  nodeLocked = false,
  nodeLevel = false,
  nodeProgressCheck = false,
  nodeMastered = false,
  nodePremium = false,
  nodeTrigger = 'kojiAppear',
  nodeTriggerSeq = 0,
  dark = false,
  nonce = 0,
  className = '',
  fallback = null,
  onRiveEvent,
}: BrilliantEndstateRiveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const instanceRef = useRef<ReturnType<NonNullable<ReturnType<Rive['viewModelByName']>>['instance']> | null>(null)
  const darkRef = useRef(dark)
  const variantRef = useRef(variant)
  const lessonTriggerRef = useRef(lessonTrigger)
  const isLevelRef = useRef(isLevel)
  const levelNumberRef = useRef(levelNumber)
  const skillCheckMasteredRef = useRef(skillCheckMastered)
  const practiceTriggerRef = useRef(practiceTrigger)
  const progressTriggerRef = useRef(progressTrigger)
  const correctNumRef = useRef(correctNum)
  const totalNumRef = useRef(totalNum)
  const levelTitleRef = useRef(levelTitle)
  const skillTitlesRef = useRef(skillTitles)
  const nodeCompletedRef = useRef(nodeCompleted)
  const nodeSelectRef = useRef(nodeSelect)
  const nodeLockedRef = useRef(nodeLocked)
  const nodeLevelRef = useRef(nodeLevel)
  const nodeProgressCheckRef = useRef(nodeProgressCheck)
  const nodeMasteredRef = useRef(nodeMastered)
  const nodePremiumRef = useRef(nodePremium)
  const nodeTriggerRef = useRef(nodeTrigger)
  const nodeTriggerSeqRef = useRef(nodeTriggerSeq)
  const lastFiredTriggerRef = useRef<{ name: string; seq: number } | null>(null)
  const wasIcpHiddenRef = useRef(false)
  const fitRef = useRef(fit)
  const onEventRef = useRef(onRiveEvent)
  const { showFallback, canvasVisibilityClass, beginLoading, markReady, markError } = useRiveFallbackState()
  darkRef.current = dark
  variantRef.current = variant
  lessonTriggerRef.current = lessonTrigger
  isLevelRef.current = isLevel
  levelNumberRef.current = levelNumber
  skillCheckMasteredRef.current = skillCheckMastered
  practiceTriggerRef.current = practiceTrigger
  progressTriggerRef.current = progressTrigger
  correctNumRef.current = correctNum
  totalNumRef.current = totalNum
  levelTitleRef.current = levelTitle
  skillTitlesRef.current = skillTitles
  nodeCompletedRef.current = nodeCompleted
  nodeSelectRef.current = nodeSelect
  nodeLockedRef.current = nodeLocked
  nodeLevelRef.current = nodeLevel
  nodeProgressCheckRef.current = nodeProgressCheck
  nodeMasteredRef.current = nodeMastered
  nodePremiumRef.current = nodePremium
  nodeTriggerRef.current = nodeTrigger
  nodeTriggerSeqRef.current = nodeTriggerSeq
  fitRef.current = fit
  onEventRef.current = onRiveEvent

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const cfg = KIND[kind]
    let disposed = false
    let rive: Rive | null = null
    let observer: ResizeObserver | null = null
    let frame = 0
    beginLoading()

    void Promise.all([
      loadBrilliantRiveRuntime(),
      getBrilliantBuffer(cfg.file),
    ]).then(([mod, buffer]) => {
      if (disposed) return
      const { Rive: RiveCtor, Layout, Fit, Alignment, EventType } = mod
      const resize = () => {
        if (rive && canvas.clientWidth > 0 && canvas.clientHeight > 0) {
          try { rive.resizeDrawingSurfaceToCanvas() } catch { /* canvas yo'q bo'lib qolgan */ }
        }
      }
      const activeFit =
        (fitRef.current ?? ('defaultFit' in cfg ? (cfg as { defaultFit?: 'contain' | 'cover' }).defaultFit : 'contain')) === 'cover'
          ? Fit.Cover
          : Fit.Contain
      rive = new RiveCtor({
        buffer: buffer.slice(0),
        canvas,
        artboard: cfg.artboard,
        stateMachines: cfg.stateMachine,
        autoplay: true,
        autoBind: false,
        useOffscreenRenderer: true,
        layout: new Layout({ fit: activeFit, alignment: Alignment.Center }),
        onLoad: () => {
          if (disposed || !rive) return
          resize()
          markReady()
          if (EventType?.RiveEvent) {
            try {
              rive.on(EventType.RiveEvent, (ev) => {
                const data = ev?.data as { name?: string } | undefined
                if (data?.name && onEventRef.current) {
                  onEventRef.current(data.name)
                }
              })
            } catch { /* event listener ixtiyoriy */ }
          }
          const vm = rive.viewModelByName(cfg.viewModel)
          const inst = vm?.defaultInstance() ?? vm?.instance() ?? null
          if (!inst) return
          rive.bindViewModelInstance(inst)
          instanceRef.current = inst as never

          const setNum = (prop: string, val: number) => {
            try {
              const p = inst.number(prop)
              if (p) p.value = val
            } catch { /* property may not exist on VM */ }
          }
          const setBool = (prop: string, val: boolean) => {
            try {
              const p = inst.boolean(prop)
              if (p) p.value = val
            } catch { /* property may not exist on VM */ }
          }
          const setStr = (prop: string, val: string) => {
            try {
              const p = inst.string(prop)
              if (p) p.value = val
            } catch { /* property may not exist on VM */ }
          }
          const fire = (prop: string) => {
            try { inst.trigger(prop)?.trigger() } catch { /* ignore */ }
          }

          setBool('darkMode', darkRef.current)

          if (kind === 'streak') {
            setNum('streakAnimation', variantRef.current)
            fire('playAnimation')
          } else if (
            kind === 'charge' ||
            kind === 'xp' ||
            kind === 'rate-app' ||
            kind === 'premium-lock' ||
            kind === 'koji-entrance' ||
            kind === 'rux-short' ||
            kind === 'rux-long'
          ) {
            fire('playAnimation')
          } else if (kind === 'post-checkout') {
            setBool('text', false)
            fire('playAnimation')
          } else if (
            kind === 'progress-intro' ||
            kind === 'recommended-level' ||
            kind === 'review-complete'
          ) {
            setNum('color', variantRef.current)
            fire('playAnimation')
          } else if (kind === 'review-mistakes') {
            setNum('color', variantRef.current)
            setNum('correctNum', correctNumRef.current)
            setNum('totalNum', totalNumRef.current)
            fire('playAnimation')
          } else if (kind === 'lcr-transition') {
            fire('playAnimation')
          } else if (kind === 'assessment-intro') {
            setNum('color', variantRef.current)
            fire('playAssessmentIntro')
          } else if (kind === 'warm-up') {
            setBool('darkMode', darkRef.current)
            setNum('color', variantRef.current)
            fire('playAnimation')
          } else if (kind === 'level-insertion') {
            const titles = skillTitlesRef.current ?? ['1-dars', '2-dars', '3-dars']
            setNum('color', variantRef.current)
            setNum('numberOfSkills1to4', Math.max(1, Math.min(4, titles.length)))
            setStr('levelTitle', levelTitleRef.current || 'Yangi bosqich')
            titles.slice(0, 4).forEach((t, idx) => setStr(`skillTitle0${idx + 1}`, t))
            fire('playAnimation')
          } else if (kind === 'icp-node') {
            const comp = nodeCompletedRef.current
            const locked = !comp && nodeLockedRef.current
            const hidden = comp || locked || nodeLevelRef.current
            wasIcpHiddenRef.current = hidden
            setNum('color', variantRef.current)
            setBool('completed', comp)
            setBool('padlock', locked)
            setBool('lockedProgressCheck', locked && nodeProgressCheckRef.current)
            setBool('level', nodeLevelRef.current)
            setBool('progressCheck', nodeProgressCheckRef.current)
            setBool('mastered', nodeMasteredRef.current)
            setBool('premiumNode', nodePremiumRef.current)
            setBool('select', nodeSelectRef.current)
            setBool('hover', false)
            setBool('cursorDown', false)
            setBool('startIdle', true)
            setNum('icon', locked ? 3 : comp && !nodeLevelRef.current ? 1 : 0)
            const initialTrig = nodeTriggerRef.current
            const initialSeq = nodeTriggerSeqRef.current
            lastFiredTriggerRef.current = { name: initialTrig, seq: initialSeq }
            if (initialTrig !== 'kojiAppear' || !hidden) {
              // Rive starts advancing the state machine after onLoad returns; delay trigger 2 frames.
              frame = requestAnimationFrame(() => {
                frame = requestAnimationFrame(() => {
                  if (!disposed) fire(initialTrig)
                })
              })
            }
          } else if (kind === 'progress-endstate') {
            setNum('color', variantRef.current)
            fire(progressTriggerRef.current)
          } else if (kind === 'lesson') {
            setNum('color', variantRef.current)
            setBool('level', isLevelRef.current)
            setBool('skillCheckMastered', skillCheckMasteredRef.current)
            setNum('levelNumber', levelNumberRef.current)
            fire(lessonTriggerRef.current)
          } else if (kind === 'lesson-loader') {
            setBool('darkMode', Boolean(darkRef.current))
            setBool('level', Boolean(isLevelRef.current))
            setNum('color', variantRef.current)
            fire('enter')
          } else if (kind === 'practice') {
            setNum('color', variantRef.current)
            fire(practiceTriggerRef.current)
          }
        },
        onLoadError: () => { if (!disposed) markError() },
      })
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(resize)
        observer.observe(canvas)
      }
    }).catch(() => { if (!disposed) markError() })

    return () => {
      disposed = true
      if (frame) cancelAnimationFrame(frame)
      observer?.disconnect()
      instanceRef.current = null
      lastFiredTriggerRef.current = null
      wasIcpHiddenRef.current = false
      rive?.cleanup()
    }
  }, [kind, variant, nonce, lessonTrigger, isLevel, levelNumber, skillCheckMastered, practiceTrigger, progressTrigger, correctNum, totalNum, levelTitle, beginLoading, markReady, markError])

  useEffect(() => {
    const inst = instanceRef.current as unknown as {
      boolean?: (n: string) => { value: boolean } | null
      number?: (n: string) => { value: number } | null
      trigger?: (n: string) => { trigger: () => void } | null
    } | null
    if (!inst) return
    try {
      const dm = inst.boolean?.('darkMode')
      if (dm) dm.value = dark
      if (kind === 'icp-node') {
        const locked = !nodeCompleted && nodeLocked
        const setB = (n: string, v: boolean) => { const p = inst.boolean?.(n); if (p) p.value = v }
        const setN = (n: string, v: number) => { const p = inst.number?.(n); if (p) p.value = v }
        setB('completed', nodeCompleted)
        setB('padlock', locked)
        setB('lockedProgressCheck', locked && nodeProgressCheck)
        setB('level', nodeLevel)
        setB('progressCheck', nodeProgressCheck)
        setB('mastered', nodeMastered)
        setB('premiumNode', nodePremium)
        setB('select', nodeSelect)
        setN('icon', locked ? 3 : nodeCompleted && !nodeLevel ? 1 : 0)
        const hidden = nodeCompleted || locked || nodeLevel
        if (hidden !== wasIcpHiddenRef.current) {
          wasIcpHiddenRef.current = hidden
          inst.trigger?.(hidden ? 'kojiDisappear' : 'kojiAppear')?.trigger()
        }
      }
    } catch { /* ignore */ }
  }, [dark, kind, nodeCompleted, nodeLocked, nodeLevel, nodeProgressCheck, nodeMastered, nodePremium, nodeSelect])

  useEffect(() => {
    if (kind !== 'icp-node') return
    const inst = instanceRef.current as unknown as {
      trigger?: (n: string) => { trigger: () => void } | null
    } | null
    if (!inst) return
    const last = lastFiredTriggerRef.current
    if (last && last.name === nodeTrigger && last.seq === nodeTriggerSeq) return
    lastFiredTriggerRef.current = { name: nodeTrigger, seq: nodeTriggerSeq }
    try { inst.trigger?.(nodeTrigger)?.trigger() } catch { /* ignore */ }
  }, [kind, nodeTrigger, nodeTriggerSeq])

  const setIcpPointer = (prop: 'hover' | 'cursorDown', val: boolean) => {
    if (kind !== 'icp-node') return
    try {
      const p = (instanceRef.current as unknown as { boolean?: (n: string) => { value: boolean } | null } | null)?.boolean?.(prop)
      if (p) p.value = val
    } catch { /* ignore */ }
  }

  return (
    <div
      className={`relative ${className}`}
      role="img"
      aria-label={label}
      onPointerEnter={() => setIcpPointer('hover', true)}
      onPointerLeave={() => { setIcpPointer('hover', false); setIcpPointer('cursorDown', false) }}
      onPointerDown={() => setIcpPointer('cursorDown', true)}
      onPointerUp={() => setIcpPointer('cursorDown', false)}
    >
      <canvas ref={canvasRef} className={`absolute inset-0 size-full ${canvasVisibilityClass}`} aria-hidden="true" />
      {showFallback && fallback && <div className="absolute inset-0 flex items-center justify-center">{fallback}</div>}
    </div>
  )
})

export default BrilliantEndstateRive
