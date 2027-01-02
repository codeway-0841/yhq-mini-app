import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import katex from 'katex'
import { RotateCcw, Trophy, X } from 'lucide-react'
import { BrilliantCompletionStage } from '../../shared/components/BrilliantCompletionContent'
import { BrilliantEndstateRive } from '../../shared/components/BrilliantEndstateRive'
import { BrilliantEndstateShell } from '../../shared/components/BrilliantEndstateShell'
import { BrilliantPracticeHeader, BrilliantPracticeFeedbackDock } from '../../shared/components/BrilliantPracticeChrome'
import { Button } from '../../shared/components/ui/button'
import { config } from '../../shared/config'
import { onAccountReset } from '../../shared/lib/account-events'
import { goBack } from '../../shared/lib/navigation'
import { playSound } from '../../shared/lib/sounds'
import { useAppStore } from '../../shared/store/useAppStore'
import { BrilliantCourseMap, PathMascot, type CourseBlockMeta } from '../lessons'
import {
  fetchBrilliantCourseDetail,
  peekBrilliantCourseDetail,
  type BrilliantCatalogCourseFull,
} from './brilliantCatalogClient'
import {
  loadBrilliantManager,
  mountBrilliantWidgets,
  checkBrilliantWidget,
  dismissBrilliantFeedback,
  startOverBrilliantWidget,
  type BrilliantManagerExports,
} from './brilliantManager'
import './brilliant-chapter.css'

interface GlossaryEntry {
  term: string
  label: string
  definition: string
}

interface ChapterComponent {
  __typename: string
  difficulty?: string
  text?: string
  url?: string
  alt?: string
  width?: number
  caption?: string | null
  poster?: string | null
  behavior?: string
  border?: boolean
  rows?: string[][]
  content?: unknown[]
  choices?: Array<{ label: string; response: string }>
  asset?: { name?: string; forceLightMode?: boolean }
  solvable?: { name?: string; forceLightMode?: boolean }
  prompt?: ChapterComponent[]
  explanation?: { content?: unknown[][] }
}

interface ChapterPage {
  components?: ChapterComponent[]
}

interface PracticeExplanationStep {
  authoredName?: string
  text?: string
  componentAsset?: { slug?: string; forceLightMode?: boolean } | null
}

interface PracticeQuestion {
  questionText?: string
  questionSubtext?: string
  prompt?: ChapterComponent[]
  solvable?: {
    authoredName?: string
    componentAsset?: { slug?: string; forceLightMode?: boolean } | null
  } | null
  explanation?: {
    steps?: PracticeExplanationStep[]
  } | null
}

interface ChapterLesson {
  slug: string
  assessmentTitle?: string
  lesson?: {
    title: string
    content?: { glossary?: GlossaryEntry[] }
  }
  lessonContent?: { pages: ChapterPage[] }
  practiceSet?: {
    slug?: string
    questions?: PracticeQuestion[]
  }
}

type ApiCourseDetail = BrilliantCatalogCourseFull

interface ChapterManifestLesson {
  slug: string
  pages?: number
}

interface ChapterManifest {
  course: string
  chapter: string
  chapterName: string
  lessons: ChapterManifestLesson[]
}

interface WidgetBundle {
  compiledJs?: string
  interactivesManifest?: Record<string, { data?: { moduleName?: string } }>
}

interface HostEventDetail {
  assetAuthoredName?: string
  message?: Record<string, unknown>
}

const BASE = '/brilliant/polygons'
const PASSED_STORAGE_KEY = 'kivvi-brilliant-polygons-passed'

const POLYGONS_LESSONS_META = [
  { slug: 'polygons-angles-3', title: 'Angles in Polygons' },
  { slug: 'external-angles', title: 'Exterior and Interior Angles' },
  { slug: 'polygon-angle-relationships', title: 'Polygon Angle Relationships' },
] as const

const POLYGONS_BLOCKS: readonly CourseBlockMeta[] = [
  {
    id: 1,
    titleUz: 'Polygons',
    titleRu: 'Polygons',
    sections: POLYGONS_LESSONS_META.map((l) => ({ key: l.slug, title: l.title })),
  },
]

function getPassedStorageKey(courseSlug?: string): string {
  return courseSlug ? `kivvi-brilliant-${courseSlug}-passed` : PASSED_STORAGE_KEY
}

function readPassedSet(storageKey: string): Set<string> {
  if (typeof window === 'undefined') return new Set()
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return new Set(parsed.filter((x): x is string => typeof x === 'string'))
  } catch {
    // ignore storage errors
  }
  return new Set()
}

function savePassedSet(storageKey: string, next: Set<string>): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(storageKey, JSON.stringify([...next]))
  } catch {
    // ignore storage errors
  }
}

function normalizeLessonPayload(raw: ChapterLesson): ChapterLesson {
  if (raw.lessonContent?.pages?.length) return raw
  const questions = raw.practiceSet?.questions
  if (!Array.isArray(questions) || questions.length === 0) return raw

  const pages: ChapterPage[] = questions.map((q) => {
    const prompt: ChapterComponent[] = []
    if (q.questionText) prompt.push({ __typename: 'LessonText', text: q.questionText })
    if (q.questionSubtext) prompt.push({ __typename: 'LessonText', text: q.questionSubtext })
    if (Array.isArray(q.prompt)) prompt.push(...q.prompt)

    const expSteps: ChapterComponent[] = []
    for (const st of q.explanation?.steps ?? []) {
      if (st.text) expSteps.push({ __typename: 'LessonText', text: st.text })
      const assetSlug = st.componentAsset?.slug || st.authoredName
      if (assetSlug) {
        expSteps.push({
          __typename: 'LessonInteractive',
          asset: { name: assetSlug, forceLightMode: st.componentAsset?.forceLightMode },
        })
      }
    }

    const solvableName = q.solvable?.componentAsset?.slug || q.solvable?.authoredName
    const problem: ChapterComponent = {
      __typename: 'LessonProblem',
      prompt,
      solvable: solvableName
        ? { name: solvableName, forceLightMode: q.solvable?.componentAsset?.forceLightMode }
        : undefined,
      explanation: expSteps.length > 0 ? { content: [expSteps] } : undefined,
    }
    return { components: [problem] }
  })

  return {
    ...raw,
    lesson: raw.lesson ?? { title: raw.assessmentTitle || raw.slug },
    lessonContent: { pages },
  }
}

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] ?? c))
}

function renderMath(expr: string, displayMode = false): string {
  const normalized = expr.replace(/\\degree/g, '^\\circ').trim()
  try {
    return katex.renderToString(normalized, { throwOnError: false, displayMode })
  } catch {
    return esc(expr.replace(/\\degree/g, '°').trim())
  }
}

function formatPlainTextInline(raw: string): string {
  return esc(raw)
    .replace(
      /\[\^([^\]]+)\]/g,
      (_, term: string) =>
        `<button type="button" class="bch-glossary-btn" data-glossary="${term}">${term}</button>`,
    )
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
}

function inlineMd(s: string): string {
  const mathHtml: string[] = []
  const tokenized = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr: string) => {
    const idx = mathHtml.length
    const isDisplay = /\\begin\{/.test(expr)
    mathHtml.push(renderMath(expr, isDisplay))
    return `@@BCHMATH_${idx}@@`
  })
  const formatted = formatPlainTextInline(tokenized)
  return formatted.replace(/@@BCHMATH_(\d+)@@/g, (_, idx: string) => mathHtml[Number(idx)] ?? '')
}

export function renderBrilliantMarkdown(s: string): string {
  const mathTokens: Array<{ expr: string; html?: string }> = []
  const tokenized = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr: string) => {
    const idx = mathTokens.length
    mathTokens.push({ expr })
    return `@@BCHMATH_${idx}@@`
  })

  const blocksHtml = tokenized
    .split(/\n{2,}/)
    .map((rawBlock) => {
      const soloMatch = rawBlock.trim().match(/^@@BCHMATH_(\d+)@@([.,:;!?])?$/)
      if (soloMatch) {
        const idx = Number(soloMatch[1])
        const trailing = soloMatch[2] ?? ''
        const token = mathTokens[idx]
        if (token) {
          const exprWithPunct = trailing ? `${token.expr.trim()} ${trailing}` : token.expr
          token.html = renderMath(exprWithPunct, true)
          return `<div class="bch-math-block">@@BCHMATH_${idx}@@</div>`
        }
      }

      const formatted = formatPlainTextInline(rawBlock)
      if (formatted.startsWith('# ')) return `<h1>${formatted.slice(2)}</h1>`
      if (formatted.startsWith('## ')) return `<h2>${formatted.slice(3)}</h2>`
      return `<p>${formatted.replace(/\n/g, '<br/>')}</p>`
    })
    .join('')

  return blocksHtml.replace(/@@BCHMATH_(\d+)@@/g, (_, idxStr: string) => {
    const token = mathTokens[Number(idxStr)]
    if (!token) return ''
    return token.html ?? renderMath(token.expr, /\\begin\{/.test(token.expr))
  })
}

const md = renderBrilliantMarkdown

function compText(parts: unknown[] | undefined): string {
  if (!Array.isArray(parts)) return ''
  return parts
    .map((c) => {
      const x = c as ChapterComponent
      return x?.__typename === 'LessonText' && typeof x.text === 'string' ? md(x.text) : ''
    })
    .join('')
}

function findWidgetEntry(
  bundle: WidgetBundle | null,
  assetName: string | undefined,
): { authoredName: string; moduleName: string } | null {
  if (!assetName || !bundle?.interactivesManifest) return null
  const man = bundle.interactivesManifest
  if (man[assetName]?.data?.moduleName) {
    return { authoredName: assetName, moduleName: man[assetName].data.moduleName }
  }
  for (const [authoredName, entry] of Object.entries(man)) {
    if (entry?.data?.moduleName === assetName) {
      return { authoredName, moduleName: assetName }
    }
  }
  return null
}

const lessonPairCache = new Map<string, readonly [ChapterLesson, WidgetBundle]>()
const inFlightLessonPairs = new Map<string, Promise<readonly [ChapterLesson, WidgetBundle]>>()

function peekLessonPair(
  slug: string,
  courseSlug?: string,
): readonly [ChapterLesson, WidgetBundle] | null {
  const cacheKey = courseSlug ? `${courseSlug}:${slug}` : `polygons:${slug}`
  return lessonPairCache.get(cacheKey) ?? null
}

async function fetchLessonPair(
  slug: string,
  courseSlug?: string,
): Promise<readonly [ChapterLesson, WidgetBundle]> {
  const cacheKey = courseSlug ? `${courseSlug}:${slug}` : `polygons:${slug}`
  const cached = lessonPairCache.get(cacheKey)
  if (cached) return cached

  const existing = inFlightLessonPairs.get(cacheKey)
  if (existing) return existing

  const lessonUrl = courseSlug
    ? `${config.apiBaseUrl}/brilliant/courses/${encodeURIComponent(courseSlug)}/lessons/${encodeURIComponent(slug)}`
    : `${BASE}/lessons/${slug}.json`
  const bundleUrl = courseSlug
    ? `${config.apiBaseUrl}/brilliant/courses/${encodeURIComponent(courseSlug)}/bundles/${encodeURIComponent(slug)}`
    : `${BASE}/widget-bundles/${slug}.json`

  const promise = (async () => {
    const [lessonResp, bundleResp] = await Promise.all([fetch(lessonUrl), fetch(bundleUrl)])
    if (!lessonResp.ok || !bundleResp.ok) {
      throw new Error(`HTTP ${lessonResp.status}/${bundleResp.status} (${slug})`)
    }
    const [rawLesson, bundle] = await Promise.all([
      lessonResp.json() as Promise<ChapterLesson>,
      bundleResp.json() as Promise<WidgetBundle>,
    ])
    const pair = [normalizeLessonPayload(rawLesson), bundle] as const
    // Xotira chegarasi: maksimal 30 ta dars bundle'ini keshda saqlaymiz
    if (lessonPairCache.size >= 30) {
      const oldestKey = lessonPairCache.keys().next().value
      if (oldestKey) lessonPairCache.delete(oldestKey)
    }
    lessonPairCache.set(cacheKey, pair)
    return pair
  })().finally(() => {
    inFlightLessonPairs.delete(cacheKey)
  })

  inFlightLessonPairs.set(cacheKey, promise)
  return promise
}

interface BrilliantLessonOverlayProps {
  courseSlug?: string
  slug: string
  lesson: ChapterLesson | null
  bundle: WidgetBundle | null
  lessonError?: string | null
  manager: BrilliantManagerExports | null
  managerReady: boolean
  managerError: string | null
  onRequestLesson: (slug: string) => void
  onRetryManager: () => void
  onComplete: () => void
  onClose: () => void
}

/**
 * Brilliant 1:1 dars ekrani:
 * - Yuqorida faqat X + yashil progress bar + chaqmoq
 * - Chetdan-chetga full-bleed #efefef Elm vidjet tasmasi
 * - Glossariy so'zi bosilganda ta'rif kartasi
 * - Masala tagida o'ngda "Start over" tugmasi
 * - Pastda real Koji + Brilliant 1:1 Inverted 3D Continue / Check dock
 */
function BrilliantLessonOverlay({
  courseSlug,
  slug,
  lesson,
  bundle,
  lessonError,
  manager,
  managerReady,
  managerError,
  onRequestLesson,
  onRetryManager,
  onComplete,
  onClose,
}: BrilliantLessonOverlayProps) {
  const lang = useAppStore((s) => s.settings.language)
  const theme = useAppStore((s) => s.settings.theme)
  const ru = lang === 'ru'
  const isDark =
    theme === 'dark' ||
    (typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark')

  const mainRef = useRef<HTMLElement | null>(null)
  const [pageIdx, setPageIdx] = useState(0)
  const [widgetStatus, setWidgetStatus] = useState<'none' | 'canCheck' | 'correct' | 'wrong'>('none')
  const [feedbackText, setFeedbackText] = useState<string | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState<number | null>(null)
  const [activeGlossary, setActiveGlossary] = useState<GlossaryEntry | null>(null)
  const [bundleReadyForSlug, setBundleReadyForSlug] = useState<string | null>(null)
  const [mountError, setMountError] = useState<string | null>(null)
  const [completedScreen, setCompletedScreen] = useState(false)
  const [earnedXp, setEarnedXp] = useState(0)

  const onPortRef = useRef<(detail: HostEventDetail) => void>(() => {})

  useEffect(() => {
    setPageIdx(0)
    setWidgetStatus('none')
    setFeedbackText(null)
    setShowExplanation(false)
    setSelectedChoiceIdx(null)
    setActiveGlossary(null)
    setMountError(null)
    setCompletedScreen(false)
    setEarnedXp(0)
  }, [slug])

  useEffect(() => {
    if (!lesson || !bundle) onRequestLesson(slug)
  }, [slug, lesson, bundle, onRequestLesson])

  const bundleKey = courseSlug ? `${courseSlug}:${slug}` : slug

  useEffect(() => {
    if (!manager || !slug || !bundle?.compiledJs || !bundle.interactivesManifest) return
    try {
      mountBrilliantWidgets(manager, bundleKey, bundle.compiledJs, bundle.interactivesManifest)
      setBundleReadyForSlug(bundleKey)
      setMountError(null)
    } catch (e) {
      console.error('[brilliant-chapter] mount failed', e)
      setMountError(
        ru
          ? 'Не удалось запустить интерактивный виджет.'
          : 'Interaktiv vidjetni ishga tushirib bo‘lmadi.',
      )
    }
  }, [manager, slug, bundleKey, bundle, ru])

  // Faqat forceLightMode=true (och #efefef fonli) vidjetlar ichida qora matn himoyasi;
  // forceLightMode=false (masalan, 2x2 variant kartalari) esa CSS light-dark() orqali Dark/Light temaga o'zi moslashadi
  useEffect(() => {
    if (!managerReady) return
    const styleText = ':host{color:#141414} ._6370514a,._6370514a *{color:#141414 !important}'
    const inject = () => {
      document
        .querySelectorAll('.bch-widget-band custom-interactive, .bch-widget-inline custom-interactive')
        .forEach((el) => {
          const sr = (el as HTMLElement & { shadowRoot?: ShadowRoot }).shadowRoot
          if (sr && !sr.querySelector('style[data-bch-fix]')) {
            const st = document.createElement('style')
            st.dataset.bchFix = '1'
            st.textContent = styleText
            sr.appendChild(st)
          }
        })
    }
    inject()
    const observer = new MutationObserver(inject)
    if (mainRef.current) {
      observer.observe(mainRef.current, { childList: true, subtree: true })
    }
    const timer = window.setInterval(inject, 400)
    return () => {
      observer.disconnect()
      window.clearInterval(timer)
    }
  }, [managerReady, slug, pageIdx, showExplanation])

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<HostEventDetail>).detail
      if (detail?.message) onPortRef.current(detail)
    }
    window.addEventListener('bch-host-message', handler)
    return () => window.removeEventListener('bch-host-message', handler)
  }, [])

  const glossaryMap = useMemo(() => {
    const map = new Map<string, GlossaryEntry>()
    for (const g of lesson?.lesson?.content?.glossary ?? []) {
      map.set(g.term.toLowerCase(), g)
      if (g.label) map.set(g.label.toLowerCase(), g)
    }
    return map
  }, [lesson])

  const pages = lesson?.lessonContent?.pages ?? []
  const page = pages[pageIdx]
  const totalPages = Math.max(1, pages.length)

  const widgets = useMemo(() => {
    if (!page || !bundle) return []
    const out: Array<{ authoredName: string; moduleName: string; solvable: boolean }> = []
    for (const c of page.components ?? []) {
      const asset =
        c.__typename === 'LessonInteractive'
          ? c.asset?.name
          : c.__typename === 'LessonProblem'
            ? c.solvable?.name
            : undefined
      const entry = findWidgetEntry(bundle, asset)
      if (entry) out.push({ ...entry, solvable: c.__typename === 'LessonProblem' })
    }
    return out
  }, [page, bundle])

  const solvableWidget = useMemo(() => widgets.find((w) => w.solvable) ?? null, [widgets])
  const problemComponent = useMemo(
    () => page?.components?.find((c) => c.__typename === 'LessonProblem') ?? null,
    [page],
  )
  const explanationSteps = useMemo(
    () => (problemComponent?.explanation?.content ?? []).flat() as ChapterComponent[],
    [problemComponent],
  )
  const hasExplanation = explanationSteps.length > 0

  const scrollMainTo = useCallback((top: number) => {
    if (!mainRef.current) return
    if (typeof mainRef.current.scrollTo === 'function') {
      mainRef.current.scrollTo({ top, behavior: 'smooth' })
    } else {
      mainRef.current.scrollTop = top
    }
  }, [])

  const resetStage = useCallback(() => {
    setWidgetStatus('none')
    setFeedbackText(null)
    setShowExplanation(false)
    setSelectedChoiceIdx(null)
    setActiveGlossary(null)
    scrollMainTo(0)
  }, [scrollMainTo])

  const onPort = useCallback(
    (detail: HostEventDetail) => {
      const msg = detail.message
      if (!msg) return

      if (
        solvableWidget &&
        detail.assetAuthoredName &&
        detail.assetAuthoredName !== solvableWidget.authoredName
      ) {
        return
      }

      if (msg.tag === 'CanCheckCorrectnessChanged') {
        const canCheck = Boolean(msg.canCheckCorrectness)
        setWidgetStatus((prev) => {
          if (prev === 'correct') return prev
          if (prev === 'wrong') return canCheck ? 'canCheck' : prev
          return canCheck ? 'canCheck' : 'none'
        })
      } else if (msg.tag === 'UserActionPerformed') {
        setWidgetStatus((prev) => {
          if (prev !== 'wrong') return prev
          const canNow =
            solvableWidget && manager ? Boolean(manager.getCanCheckCorrectness(solvableWidget.authoredName)) : true
          return canNow ? 'canCheck' : 'none'
        })
      } else if (msg.tag === 'MarkCorrect') {
        playSound('correct')
        setWidgetStatus((prev) => {
          if (prev !== 'correct') {
            setEarnedXp((xp) => xp + (problemComponent?.difficulty === 'HARD' ? 40 : 15))
          }
          return 'correct'
        })
        setFeedbackText(null)
      } else if (msg.tag === 'MarkIncorrect' || msg.tag === 'MarkIncorrectLastTry') {
        playSound('incorrect')
        setWidgetStatus('wrong')
        setFeedbackText(
          typeof msg.customMessage === 'string' && msg.customMessage.trim()
            ? msg.customMessage
            : null,
        )
      }
    },
    [solvableWidget, manager, problemComponent?.difficulty],
  )
  onPortRef.current = onPort

  const handleTextClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-glossary]')
      if (!target) return
      const key = (target.dataset.glossary ?? '').toLowerCase()
      const found = glossaryMap.get(key)
      if (found) {
        setActiveGlossary((prev) => (prev?.term === found.term ? null : found))
      }
    },
    [glossaryMap],
  )

  const next = useCallback(() => {
    if (pageIdx + 1 < pages.length) {
      playSound('continue')
      setPageIdx((p) => p + 1)
      resetStage()
    } else {
      playSound('endstate')
      setCompletedScreen(true)
    }
  }, [pageIdx, pages.length, resetStage])

  const handleRetryProblem = useCallback(() => {
    if (solvableWidget) {
      dismissBrilliantFeedback(solvableWidget.authoredName)
      const canNow = manager ? Boolean(manager.getCanCheckCorrectness(solvableWidget.authoredName)) : true
      setWidgetStatus(canNow ? 'canCheck' : 'none')
    } else {
      setWidgetStatus('none')
    }
    setFeedbackText(null)
  }, [solvableWidget, manager])

  const handleStartOver = useCallback(() => {
    if (!solvableWidget) return
    startOverBrilliantWidget(solvableWidget.authoredName)
    setWidgetStatus('none')
    setFeedbackText(null)
    setShowExplanation(false)
  }, [solvableWidget])

  const handleExplain = useCallback(() => {
    if (!hasExplanation) return
    playSound('hint')
    setShowExplanation(true)
    window.setTimeout(() => {
      if (mainRef.current) scrollMainTo(mainRef.current.scrollHeight)
    }, 60)
  }, [hasExplanation, scrollMainTo])

  const error = managerError || mountError || lessonError || null
  const hasProblemOnPage = Boolean(problemComponent && solvableWidget)
  const widgetsMounted = managerReady && bundleReadyForSlug === bundleKey
  const answeredStatus =
    widgetStatus === 'correct'
      ? 'correct'
      : widgetStatus === 'wrong'
        ? 'wrong'
        : widgetStatus === 'canCheck'
          ? 'pending'
          : null
  const hasNext = pageIdx + 1 < pages.length
  const progressPct = Math.max(6, Math.round(((pageIdx + 1) / totalPages) * 100))
  const mascotAnim = widgetStatus === 'correct' ? 'happy' : widgetStatus === 'wrong' ? 'oops' : 'idle'
  const dockExpanded = widgetStatus === 'correct' || widgetStatus === 'wrong'

  if (completedScreen) {
    return (
      <div className="bch-root fixed inset-0 z-[60] bg-pcanvas text-pfg">
        <BrilliantEndstateShell
          primaryLabel={ru ? 'Продолжить' : 'Davom etish'}
          primaryVariant="secondary"
          onPrimaryClick={onComplete}
        >
          <BrilliantCompletionStage
            mode={lesson?.practiceSet ? 'practice' : 'lesson'}
            heading={ru ? 'Урок завершён!' : 'Dars yakunlandi!'}
            subtitle={lesson?.lesson?.title || slug}
            xpLabel="XP"
            dark={isDark}
            earnedXp={Math.max(15, earnedXp)}
            showXp
            fallback={
              <div className="grid size-24 place-items-center rounded-full bg-psurface text-psuccess">
                <Trophy size={44} />
              </div>
            }
          />
        </BrilliantEndstateShell>
      </div>
    )
  }

  return (
    <div className="bch-root fixed inset-0 z-[60] flex flex-col bg-pcanvas text-pfg">
      <BrilliantPracticeHeader
        currentIndex={pageIdx + 1}
        total={totalPages}
        answeredCount={0}
        outcomes={{}}
        onClose={onClose}
        closeLabel={ru ? 'Закрыть' : 'Yopish'}
        language={lang}
        dots={[]}
        progressPct={progressPct}
        streakHot={widgetStatus === 'correct'}
        inFixedOverlay
      />

      <main
        ref={mainRef}
        onClick={handleTextClick}
        className={
          dockExpanded
            ? 'flex min-h-0 w-full flex-1 flex-col overflow-y-auto overscroll-contain pb-[calc(16.5rem+var(--safe-bottom,0px))]'
            : 'flex min-h-0 w-full flex-1 flex-col overflow-y-auto overscroll-contain pb-[calc(10.5rem+var(--safe-bottom,0px))]'
        }
      >
        {error && (
          <div className="mx-auto my-4 w-full max-w-[540px] px-5">
            <div className="space-y-3 rounded-2xl bg-psurface p-4">
              <p className="text-sm font-bold text-pdanger">{error}</p>
              <Button variant="secondary" size="sm" onClick={onRetryManager}>
                {ru ? 'Повторить' : 'Qayta yuklash'}
              </Button>
            </div>
          </div>
        )}

        {!lesson && !error && (
          <div className="mx-auto my-auto flex w-full max-w-[540px] flex-col items-center justify-center gap-4 px-5 py-10" role="status">
            <div className="size-44">
              <BrilliantEndstateRive
                kind="lesson-loader"
                label={ru ? 'Загрузка урока' : 'Dars yuklanmoqda'}
                dark={isDark}
                className="size-full"
                fallback={
                  <div className="mx-auto my-12 size-12 animate-spin rounded-full border-4 border-psurface border-t-pprimary" />
                }
              />
            </div>
            <p className="text-sm font-semibold text-pmuted">
              {ru ? 'Загрузка интерактивного урока...' : 'Interaktiv dars yuklanmoqda...'}
            </p>
          </div>
        )}

        {page && (
          <div className="brilliant-practice-run flex w-full flex-col gap-5 py-5">
            {(page.components ?? []).map((c, idx) => {
              if (c.__typename === 'LessonText') {
                return (
                  <div key={idx} className="mx-auto w-full max-w-[540px] px-5">
                    <div
                      className="bch-text"
                      dangerouslySetInnerHTML={{ __html: md(c.text ?? '') }}
                    />
                  </div>
                )
              }
              if (c.__typename === 'LessonImage') {
                return (
                  <div key={idx} className="mx-auto w-full max-w-[540px] px-5">
                    <img
                      className="bch-img"
                      src={c.url}
                      alt={c.alt ?? ''}
                      width={c.width ?? 540}
                    />
                  </div>
                )
              }
              if (c.__typename === 'LessonVideo' && c.url) {
                const isGif = c.behavior === 'GIF'
                return (
                  <div key={idx} className="mx-auto w-full max-w-[540px] px-5">
                    <video
                      className="bch-video"
                      src={c.url}
                      poster={c.poster ?? undefined}
                      autoPlay={isGif}
                      loop={isGif}
                      muted={isGif}
                      controls={!isGif}
                      playsInline
                    />
                  </div>
                )
              }
              if (c.__typename === 'LessonTable' && Array.isArray(c.rows) && c.rows.length > 0) {
                return (
                  <div key={idx} className="mx-auto w-full max-w-[540px] overflow-x-auto px-5">
                    <table className="bch-table">
                      <tbody>
                        {c.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => {
                              const Tag = rIdx === 0 ? 'th' : 'td'
                              return (
                                <Tag
                                  key={cIdx}
                                  dangerouslySetInnerHTML={{ __html: inlineMd(cell) }}
                                />
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              }
              if (c.__typename === 'LessonConceptBox') {
                return (
                  <div key={idx} className="mx-auto w-full max-w-[540px] px-5">
                    <div className="bch-concept">
                      <div className="bch-concept-title">{ru ? 'Концепт' : 'Konsept'}</div>
                      <div
                        className="bch-text"
                        dangerouslySetInnerHTML={{ __html: compText(c.content) }}
                      />
                    </div>
                  </div>
                )
              }
              if (c.__typename === 'LessonChoice') {
                const chosen = selectedChoiceIdx !== null ? c.choices?.[selectedChoiceIdx] : null
                return (
                  <div key={idx} className="mx-auto w-full max-w-[540px] px-5">
                    <div className="bch-choice">
                      {(c.choices ?? []).map((ch, ci) => (
                        <button
                          key={ci}
                          type="button"
                          data-selected={selectedChoiceIdx === ci ? 'true' : 'false'}
                          onClick={() => {
                            playSound('click')
                            setSelectedChoiceIdx(ci)
                          }}
                          dangerouslySetInnerHTML={{ __html: inlineMd(ch.label) }}
                        />
                      ))}
                      {chosen && (
                        <div
                          className="bch-concept bch-text mt-1"
                          dangerouslySetInnerHTML={{ __html: md(chosen.response) }}
                        />
                      )}
                    </div>
                  </div>
                )
              }
              if (c.__typename === 'LessonInteractive' || c.__typename === 'LessonProblem') {
                const isSolvable = c.__typename === 'LessonProblem'
                const assetObj = isSolvable ? c.solvable : c.asset
                const asset = assetObj?.name
                const forceLight = assetObj?.forceLightMode !== false
                const entry = findWidgetEntry(bundle, asset)

                const renderWidgetElement = (
                  targetEntry: { authoredName: string; moduleName: string } | null,
                  targetAsset: string | undefined,
                  targetForceLight: boolean,
                  keySuffix: string,
                ) => {
                  if (targetEntry && widgetsMounted) {
                    if (targetForceLight) {
                      return (
                        <div className="bch-widget-band" data-theme="light">
                          <div className="bch-widget-inner">
                            <custom-interactive
                              key={`${slug}:${pageIdx}:${keySuffix}:${targetEntry.authoredName}`}
                              authored-name={targetEntry.authoredName}
                            />
                          </div>
                        </div>
                      )
                    }
                    return (
                      <div className="mx-auto w-full max-w-[540px] px-5">
                        <div className="bch-widget-adaptive" data-force-light="false">
                          <custom-interactive
                            key={`${slug}:${pageIdx}:${keySuffix}:${targetEntry.authoredName}`}
                            authored-name={targetEntry.authoredName}
                          />
                        </div>
                      </div>
                    )
                  }
                  return (
                    <div
                      className={
                        targetForceLight
                          ? 'bch-widget-band flex items-center justify-center'
                          : 'mx-auto w-full max-w-[540px] px-5'
                      }
                      data-theme={targetForceLight ? 'light' : undefined}
                    >
                      <p className="py-6 text-center text-sm font-semibold text-pmuted">
                        {widgetsMounted
                          ? `${ru ? 'Виджет не найден' : 'Vidjet topilmadi'}: ${targetAsset ?? '?'}`
                          : ru
                            ? 'Загрузка интерактива...'
                            : 'Interaktiv vidjet yuklanmoqda...'}
                      </p>
                    </div>
                  )
                }

                return (
                  <div key={idx} className="w-full space-y-4">
                    {isSolvable &&
                      (c.prompt ?? []).map((pr, pIdx) => {
                        if (pr.__typename === 'LessonText') {
                          return (
                            <div key={pIdx} className="mx-auto w-full max-w-[540px] px-5">
                              <div
                                className="bch-text"
                                dangerouslySetInnerHTML={{ __html: md(pr.text ?? '') }}
                              />
                            </div>
                          )
                        }
                        if (pr.__typename === 'LessonImage') {
                          return (
                            <div key={pIdx} className="mx-auto w-full max-w-[540px] px-5">
                              <img
                                className="bch-img"
                                src={pr.url}
                                alt={pr.alt ?? ''}
                                width={pr.width ?? 540}
                              />
                            </div>
                          )
                        }
                        if (pr.__typename === 'LessonInteractive') {
                          const prEntry = findWidgetEntry(bundle, pr.asset?.name)
                          const prLight = pr.asset?.forceLightMode !== false
                          return (
                            <div key={pIdx} className="w-full">
                              {renderWidgetElement(prEntry, pr.asset?.name, prLight, `p:${idx}:${pIdx}`)}
                            </div>
                          )
                        }
                        return null
                      })}
                    {renderWidgetElement(entry, asset, forceLight, `w:${idx}`)}
                    {isSolvable && forceLight && entry && widgetsMounted && (
                      <div className="mx-auto flex w-full max-w-[540px] justify-end px-5">
                        <button
                          type="button"
                          onClick={handleStartOver}
                          className="inline-flex cursor-pointer items-center gap-2 rounded-full px-2.5 py-1.5 text-[14.5px] font-bold text-pfg transition-opacity hover:opacity-80 active:scale-95"
                        >
                          <RotateCcw size={16} strokeWidth={2.25} />
                          <span>{ru ? 'Начать заново' : 'Start over'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )
              }
              return null
            })}

            {activeGlossary && (
              <div className="mx-auto w-full max-w-[540px] px-5">
                <div className="bch-concept relative pr-10" role="note">
                  <button
                    type="button"
                    aria-label={ru ? 'Закрыть' : 'Yopish'}
                    onClick={() => setActiveGlossary(null)}
                    className="absolute right-3 top-3 grid size-7 cursor-pointer place-items-center rounded-full text-pmuted hover:text-pfg"
                  >
                    <X size={16} />
                  </button>
                  <div className="bch-concept-title capitalize">{activeGlossary.label || activeGlossary.term}</div>
                  <div
                    className="bch-text text-[15px]"
                    dangerouslySetInnerHTML={{ __html: md(activeGlossary.definition) }}
                  />
                </div>
              </div>
            )}

            {feedbackText && widgetStatus === 'wrong' && (
              <div className="mx-auto w-full max-w-[540px] px-5">
                <div className="bch-concept">
                  <p className="text-[14.5px] font-bold text-pfg">{feedbackText}</p>
                </div>
              </div>
            )}

            {showExplanation && hasExplanation && (
              <div className="mx-auto w-full max-w-[540px] px-5">
                <div className="bch-concept space-y-3">
                  <div className="bch-concept-title">{ru ? 'Объяснение' : 'Tushuntirish'}</div>
                  {explanationSteps.map((step, sIdx) => {
                    if (step.__typename === 'LessonText') {
                      return (
                        <div
                          key={sIdx}
                          className="bch-text"
                          dangerouslySetInnerHTML={{ __html: md(step.text ?? '') }}
                        />
                      )
                    }
                    if (step.__typename === 'LessonInteractive') {
                      const expEntry = findWidgetEntry(bundle, step.asset?.name)
                      if (!expEntry || !widgetsMounted) return null
                      return (
                        <div key={sIdx} className="bch-widget-inline" data-theme="light">
                          <custom-interactive
                            key={`${slug}:${pageIdx}:exp:${sIdx}:${expEntry.authoredName}`}
                            authored-name={expEntry.authoredName}
                          />
                        </div>
                      )
                    }
                    return null
                  })}
                  {widgetStatus === 'wrong' && (
                    <div className="pt-1">
                      <Button variant="secondary" size="sm" onClick={next}>
                        {hasNext
                          ? ru
                            ? 'Перейти дальше →'
                            : 'Keyingi qadamga o‘tish →'
                          : ru
                            ? 'Завершить'
                            : 'Tugatish'}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {!lesson ? null : !hasProblemOnPage ? (
        <div className="shrink-0 bg-pcanvas px-4 pb-[calc(0.875rem+var(--safe-bottom,0px))] pt-2.5">
          <div className="mx-auto flex w-full max-w-[540px] items-center gap-3">
            <div aria-hidden="true" className="relative block size-12 shrink-0">
              <PathMascot animation="idle" variant="avatar" />
            </div>
            <Button variant="secondary" className="h-[52px] flex-1 text-[16px]" onClick={next}>
              {hasNext ? (ru ? 'Продолжить' : 'Davom etish') : ru ? 'Завершить' : 'Tugatish'}
            </Button>
          </div>
        </div>
      ) : (
        <BrilliantPracticeFeedbackDock
          answeredStatus={answeredStatus}
          isPhase2={false}
          xpEarned={widgetStatus === 'correct' ? (problemComponent?.difficulty === 'HARD' ? 40 : 15) : 0}
          language={lang}
          mascotSlot={<PathMascot animation={mascotAnim} variant="avatar" />}
          canCheck={widgetStatus === 'canCheck'}
          onCheck={() => {
            if (solvableWidget) checkBrilliantWidget(solvableWidget.authoredName)
          }}
          onExplain={handleExplain}
          onContinue={widgetStatus === 'wrong' ? handleRetryProblem : next}
          continueLabel={
            widgetStatus === 'wrong'
              ? ru
                ? 'Попробовать снова'
                : 'Qayta urinish'
              : hasNext
                ? ru
                  ? 'Далее'
                  : 'Davom etish'
                : ru
                  ? 'Готово'
                  : 'Tugatish'
          }
        />
      )}
    </div>
  )
}

/**
 * Brilliant 1:1 Geometry and Measurement — Unit 1: Polygons.
 * Avval Brilliant 1:1 kurs xaritasi (BrilliantCourseMap) ochiladi va shu vaqtda
 * Elm widget manager hamda 1-dars fonda tayyorlanadi; tugunni bosib Start qilganda
 * full-bleed interaktiv dars darhol ochiladi.
 */
export default function BrilliantChapterPage() {
  const navigate = useNavigate()
  const { courseSlug } = useParams<{ courseSlug?: string }>()
  const isDynamicCourse = Boolean(courseSlug)
  const storageKey = getPassedStorageKey(courseSlug)
  const lang = useAppStore((s) => s.settings.language)
  const ru = lang === 'ru'

  const [manifest, setManifest] = useState<ChapterManifest | null>(null)
  const [courseDetail, setCourseDetail] = useState<ApiCourseDetail | null>(() =>
    courseSlug ? peekBrilliantCourseDetail(courseSlug) : null,
  )
  const [courseLoading, setCourseLoading] = useState(() =>
    courseSlug ? peekBrilliantCourseDetail(courseSlug) === null : false,
  )
  const [courseError, setCourseError] = useState(false)
  const [lessons, setLessons] = useState<Record<string, ChapterLesson>>({})
  const [bundles, setBundles] = useState<Record<string, WidgetBundle>>({})
  const [lessonErrors, setLessonErrors] = useState<Record<string, string>>({})
  const [manager, setManager] = useState<BrilliantManagerExports | null>(null)
  const [managerReady, setManagerReady] = useState(false)
  const [managerError, setManagerError] = useState<string | null>(null)
  const [reloadNonce, setReloadNonce] = useState(0)
  const [passed, setPassed] = useState<Set<string>>(() => readPassedSet(storageKey))

  useEffect(() => {
    const cached = courseSlug ? peekBrilliantCourseDetail(courseSlug) : null
    setPassed(readPassedSet(storageKey))
    setLessons({})
    setBundles({})
    setLessonErrors({})
    setCourseDetail(cached)
    setCourseError(false)
    setCourseLoading(isDynamicCourse && cached === null)
  }, [courseSlug, storageKey, isDynamicCourse])

  useEffect(() => {
    return onAccountReset(() => {
      setPassed(new Set())
    })
  }, [])

  const ensureLessonLoaded = useCallback(
    (slug: string) => {
      if (!slug || (lessons[slug] && bundles[slug])) return
      setLessonErrors((prev) => {
        if (!prev[slug]) return prev
        const nextErr = { ...prev }
        delete nextErr[slug]
        return nextErr
      })
      void fetchLessonPair(slug, courseSlug)
        .then(([lData, bData]) => {
          setLessons((prev) => (prev[slug] ? prev : { ...prev, [slug]: lData }))
          setBundles((prev) => (prev[slug] ? prev : { ...prev, [slug]: bData }))
        })
        .catch(() => {
          setLessonErrors((prev) => ({
            ...prev,
            [slug]: ru
              ? 'Не удалось загрузить урок. Попробуйте снова.'
              : 'Darsni yuklab bo‘lmadi. Qayta urinib ko‘ring.',
          }))
        })
    },
    [lessons, bundles, courseSlug, ru],
  )

  // Xarita ochilishi bilanoq manager va 1-darsni fonda yuklab tayyorlab qo'yish
  useEffect(() => {
    let active = true
    setManagerError(null)
    void loadBrilliantManager()
      .then((m) => {
        if (active) {
          setManager(m)
          setManagerReady(true)
        }
      })
      .catch(() => {
        if (active) {
          setManagerError(
            ru
              ? 'Интерактивный движок не загрузился. Проверьте соединение и попробуйте снова.'
              : 'Interaktiv dvigatel yuklanmadi. Internetni tekshirib qayta urining.',
          )
        }
      })
    return () => {
      active = false
    }
  }, [ru, reloadNonce])

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        if (courseSlug) {
          const cachedDetail = peekBrilliantCourseDetail(courseSlug)
          let detail: ApiCourseDetail
          if (cachedDetail && reloadNonce === 0) {
            detail = cachedDetail
            setCourseDetail(detail)
            setCourseLoading(false)
            setCourseError(false)
          } else {
            setCourseLoading(true)
            setCourseError(false)
            detail = await fetchBrilliantCourseDetail(courseSlug)
            if (!active) return
            setCourseDetail(detail)
            setCourseLoading(false)
          }
          const firstAvail = (detail.chapters ?? [])
            .flatMap((ch) => ch.lessons)
            .find((l) => l.available)
          if (firstAvail) {
            const [firstLesson, firstBundle] = await fetchLessonPair(firstAvail.slug, courseSlug)
            if (!active) return
            setLessons((prev) => ({ ...prev, [firstAvail.slug]: firstLesson }))
            setBundles((prev) => ({ ...prev, [firstAvail.slug]: firstBundle }))
          }
          return
        }

        const resp = await fetch(`${BASE}/manifest.json`)
        if (!resp.ok) return
        const m = (await resp.json()) as ChapterManifest
        if (!active) return
        setManifest(m)
        const firstSlug = m.lessons[0]?.slug
        if (firstSlug) {
          const [firstLesson, firstBundle] = await fetchLessonPair(firstSlug)
          if (!active) return
          setLessons((prev) => ({ ...prev, [firstSlug]: firstLesson }))
          setBundles((prev) => ({ ...prev, [firstSlug]: firstBundle }))
        }
      } catch {
        if (active && courseSlug) {
          setCourseLoading(false)
          setCourseError(true)
        }
      }
    })()
    return () => {
      active = false
    }
  }, [courseSlug, reloadNonce])

  // Polygons demo uchun qolgan 2 ta darsni fonda keshlab qo'yish (74 kurslik rejimda faqat bosilganda yuklanadi)
  useEffect(() => {
    if (courseSlug || !manifest || !managerReady) return
    let active = true
    const timer = window.setTimeout(() => {
      for (const item of manifest.lessons.slice(1)) {
        if (lessons[item.slug] && bundles[item.slug]) continue
        void fetchLessonPair(item.slug)
          .then(([lData, bData]) => {
            if (!active) return
            setLessons((prev) => (prev[item.slug] ? prev : { ...prev, [item.slug]: lData }))
            setBundles((prev) => (prev[item.slug] ? prev : { ...prev, [item.slug]: bData }))
          })
          .catch(() => {})
      }
    }, 300)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [courseSlug, manifest, managerReady, lessons, bundles])

  const blocks = useMemo<readonly CourseBlockMeta[]>(() => {
    if (courseSlug) {
      if (!courseDetail?.chapters?.length) return []
      return courseDetail.chapters
        .map((ch, idx) => {
          const availableLessons = ch.lessons.filter((l) => l.available)
          return {
            id: idx + 1,
            titleUz: ch.name,
            titleRu: ch.name,
            sections: availableLessons.map((l) => ({
              key: l.slug,
              title: lessons[l.slug]?.lesson?.title ?? l.title,
            })),
          }
        })
        .filter((b) => b.sections.length > 0)
    }

    if (!manifest?.lessons?.length) return POLYGONS_BLOCKS
    return [
      {
        id: 1,
        titleUz: manifest.chapterName || 'Polygons',
        titleRu: manifest.chapterName || 'Polygons',
        sections: manifest.lessons.map((item) => {
          const meta = POLYGONS_LESSONS_META.find((m) => m.slug === item.slug)
          return {
            key: item.slug,
            title: lessons[item.slug]?.lesson?.title ?? meta?.title ?? item.slug,
          }
        }),
      },
    ]
  }, [courseSlug, courseDetail, manifest, lessons])

  const progress = useMemo(
    () => ({
      passed,
      lockSequential: false,
      loading: courseLoading,
      error: courseError,
      refresh: () => setReloadNonce((n) => n + 1),
    }),
    [passed, courseLoading, courseError],
  )

  const courseTitle = courseSlug
    ? courseDetail?.title || courseSlug
    : 'Geometry and Measurement'
  const courseSubtitle = courseSlug
    ? courseDetail?.description || ''
    : 'Start exploring geometry with an intuitive introduction to the essentials.'

  const handleActiveSectionChange = useCallback(
    (section: { key: string | number }) => {
      ensureLessonLoaded(String(section.key))
    },
    [ensureLessonLoaded],
  )

  return (
    <BrilliantCourseMap
      subjectId="matematika"
      blocks={blocks}
      progress={progress}
      courseTitle={courseTitle}
      courseSubtitle={courseSubtitle}
      sectionCountLabel={ru ? 'уроков' : 'dars'}
      unitLabelUz="UNIT"
      unitLabelRu="UNIT"
      includeUnitCheck={false}
      onBackHome={() => goBack(navigate)}
      onActiveSectionChange={handleActiveSectionChange}
      trackEventPrefix={courseSlug ? `brilliant_${courseSlug}` : 'brilliant_polygons'}
      dataCourse={courseSlug ?? 'geometry'}
      renderOverlay={(ctx) => {
        const activeSlug = String(ctx.section.key)
        const cachedPair = peekLessonPair(activeSlug, courseSlug)
        return (
          <BrilliantLessonOverlay
            courseSlug={courseSlug}
            slug={activeSlug}
            lesson={lessons[activeSlug] ?? cachedPair?.[0] ?? null}
            bundle={bundles[activeSlug] ?? cachedPair?.[1] ?? null}
            lessonError={lessonErrors[activeSlug] ?? null}
            manager={manager}
            managerReady={managerReady}
            managerError={managerError}
            onRequestLesson={ensureLessonLoaded}
            onRetryManager={() => {
              setReloadNonce((n) => n + 1)
              ensureLessonLoaded(activeSlug)
            }}
            onComplete={() => {
              const key = `${ctx.block.id}:${ctx.sectionIdx}`
              setPassed((prev) => {
                const nextSet = new Set(prev)
                nextSet.add(key)
                savePassedSet(storageKey, nextSet)
                return nextSet
              })
              ctx.close()
            }}
            onClose={ctx.close}
          />
        )
      }}
    />
  )
}
