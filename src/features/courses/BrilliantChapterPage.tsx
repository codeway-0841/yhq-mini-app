import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import katex from 'katex'
import { BrilliantPracticeHeader, BrilliantPracticeFeedbackDock } from '../../shared/components/BrilliantPracticeChrome'
import { useAppStore } from '../../shared/store/useAppStore'
import { loadBrilliantManager, mountBrilliantWidgets, checkBrilliantWidget, type BrilliantManagerExports } from './brilliantManager'
import './brilliant-chapter.css'

interface ChapterComponent {
  __typename: string
  text?: string
  url?: string
  alt?: string
  width?: number
  caption?: string | null
  content?: unknown[]
  choices?: Array<{ label: string; response: string }>
  asset?: { name?: string }
  solvable?: { name?: string }
  prompt?: unknown[]
  explanation?: { content?: unknown[][] }
}

interface ChapterPage {
  components?: ChapterComponent[]
}

interface ChapterLesson {
  slug: string
  lesson: { title: string }
  lessonContent: { pages: ChapterPage[] }
}

interface ChapterManifest {
  course: string
  chapter: string
  chapterName: string
  lessons: Array<{ slug: string }>
}

interface WidgetBundle {
  compiledJs?: string
  interactivesManifest?: Record<string, { data?: { moduleName?: string } }>
}

const BASE = '/brilliant/polygons'

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] ?? c))
}

function renderMath(expr: string): string {
  const normalized = expr.replace(/\\degree/g, '^\\circ').trim()
  try {
    return katex.renderToString(normalized, { throwOnError: false, displayMode: false })
  } catch {
    return expr.replace(/\\degree/g, '°').trim()
  }
}

function md(s: string): string {
  const parts = esc(s).split(/(\$\$[^$]+\$\$)/g)
  const t = parts.map((part) => part.startsWith('$$') && part.endsWith('$$')
    ? renderMath(part.slice(2, -2))
    : part.replace(/\[\^([^\]]+)\]/g, '[$1]').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  ).join('')
  return t.split(/\n{2,}/).map((block) => {
    if (block.startsWith('# ')) return `<h1>${block.slice(2)}</h1>`
    if (block.startsWith('## ')) return `<h2>${block.slice(3)}</h2>`
    return `<p>${block.replace(/\n/g, '<br/>')}</p>`
  }).join('')
}

function KojiMascot() {
  return (
    <svg viewBox="0 0 48 52" width="48" height="52" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id="bch-koji" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#20d957" />
          <stop offset="100%" stopColor="#d8f547" />
        </linearGradient>
      </defs>
      <path d="M24 3c4 0 6 3 10 4s8 1 9 5 1 7 2 11-1 8-3 12-5 6-9 7-6 3-9 3-6-1-9-3-7-3-9-7-4-8-3-12 1-7 2-11 5-4 9-5 6-4 10-4Z" fill="url(#bch-koji)" />
      <rect x="15" y="17" width="18" height="18" rx="4" fill="#ffffff" />
      <rect x="19" y="21" width="10" height="10" rx="2" fill="#141414" />
    </svg>
  )
}

function compText(parts: unknown[] | undefined): string {
  if (!Array.isArray(parts)) return ''
  return parts.map((c) => {
    const x = c as ChapterComponent
    return x?.__typename === 'LessonText' && typeof x.text === 'string' ? md(x.text) : ''
  }).join('')
}

function findWidgetEntry(bundle: WidgetBundle | null, assetName: string | undefined): { authoredName: string; moduleName: string } | null {
  if (!assetName || !bundle?.interactivesManifest) return null
  const man = bundle.interactivesManifest
  if (man[assetName]?.data?.moduleName) return { authoredName: assetName, moduleName: man[assetName].data.moduleName }
  for (const [authoredName, entry] of Object.entries(man)) {
    if (entry?.data?.moduleName === assetName) return { authoredName, moduleName: assetName }
  }
  return null
}

/** Brilliant 1:1 bob: asl Elm widget bundle'lari + KIVVI dagi Brilliant 1:1 practice chrome. */
export default function BrilliantChapterPage() {
  const navigate = useNavigate()
  const lang = useAppStore((s) => s.settings.language)
  const ru = lang === 'ru'

  const [manifest, setManifest] = useState<ChapterManifest | null>(null)
  const [lessons, setLessons] = useState<Record<string, ChapterLesson>>({})
  const [bundles, setBundles] = useState<Record<string, WidgetBundle>>({})
  const [lessonIdx, setLessonIdx] = useState(0)
  const [pageIdx, setPageIdx] = useState(0)
  const [widgetStatus, setWidgetStatus] = useState<'none' | 'canCheck' | 'correct' | 'wrong'>('none')
  const [feedbackText, setFeedbackText] = useState<string | null>(null)
  const [choiceResponse, setChoiceResponse] = useState<string | null>(null)
  const onPortRef = useRef<(msg: Record<string, unknown>) => void>(() => {})
  const [manager, setManager] = useState<BrilliantManagerExports | null>(null)
  const [managerReady, setManagerReady] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const slug = manifest?.lessons[lessonIdx]?.slug ?? ''
  const lesson = lessons[slug] ?? null
  const bundle = bundles[slug] ?? null

  useEffect(() => {
    let active = true
    void loadBrilliantManager()
      .then((m) => { if (active) { setManager(m); setManagerReady(true) } })
      .catch(() => { if (active) setError('Widget manager yuklanmadi') })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!manager || !bundle?.compiledJs || !bundle.interactivesManifest) return
    try {
      mountBrilliantWidgets(manager, bundle.compiledJs, bundle.interactivesManifest)
    } catch (e) {
      console.warn('[brilliant-chapter] mount failed', e)
    }
  }, [manager, bundle])

  // Asl widget shadow DOM ichidagi javob matnini och fon ustida qora qilish
  useEffect(() => {
    if (!managerReady) return
    const styleText = '._6370514a,._6370514a *{color:#141414 !important}'
    const inject = () => {
      document.querySelectorAll('custom-interactive').forEach((el) => {
        const sr = (el as HTMLElement & { shadowRoot?: ShadowRoot }).shadowRoot
        if (sr && !sr.querySelector('style[data-bch-fix]')) {
          const st = document.createElement('style')
          st.dataset.bchFix = '1'
          st.textContent = styleText
          sr.appendChild(st)
        }
      })
    }
    const timer = window.setInterval(inject, 300)
    return () => window.clearInterval(timer)
  }, [managerReady])

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ message?: Record<string, unknown> }>).detail
      if (detail?.message) onPortRef.current(detail.message)
    }
    window.addEventListener('bch-host-message', handler)
    return () => window.removeEventListener('bch-host-message', handler)
  }, [])

  useEffect(() => {
    let active = true
    void (async () => {
      try {
        const m = await fetch(`${BASE}/manifest.json`).then((r) => r.json()) as ChapterManifest
        const entries = await Promise.all(m.lessons.map(async (l) => {
          const [lesson, bundle] = await Promise.all([
            fetch(`${BASE}/lessons/${l.slug}.json`).then((r) => r.json()) as Promise<ChapterLesson>,
            fetch(`${BASE}/widget-bundles/${l.slug}.json`).then((r) => r.json()) as Promise<WidgetBundle>,
          ])
          return [l.slug, lesson, bundle] as const
        }))
        if (!active) return
        const lMap: Record<string, ChapterLesson> = {}
        const bMap: Record<string, WidgetBundle> = {}
        for (const [slug, lesson, bundle] of entries) { lMap[slug] = lesson; bMap[slug] = bundle }
        setManifest(m)
        setLessons(lMap)
        setBundles(bMap)
      } catch {
        if (active) setError(ru ? 'Bob ma\'lumotlari yuklanmadi' : 'Bob ma\'lumotlari yuklanmadi')
      }
    })()
    return () => { active = false }
  }, [ru])

  const pages = lesson?.lessonContent.pages ?? []
  const page = pages[pageIdx]
  const totalPages = useMemo(() => Object.values(lessons).reduce((n, l) => n + l.lessonContent.pages.length, 0), [lessons])
  const currentGlobal = useMemo(() => {
    if (!manifest) return 0
    let n = 0
    for (let i = 0; i < lessonIdx; i++) n += lessons[manifest.lessons[i].slug]?.lessonContent.pages.length ?? 0
    return n + pageIdx + 1
  }, [manifest, lessons, lessonIdx, pageIdx])

  const widgets = useMemo(() => {
    if (!page || !bundle) return []
    const out: Array<{ authoredName: string; moduleName: string; solvable: boolean }> = []
    for (const c of page.components ?? []) {
      const asset = c.__typename === 'LessonInteractive' ? c.asset?.name
        : c.__typename === 'LessonProblem' ? c.solvable?.name : undefined
      const entry = findWidgetEntry(bundle, asset)
      if (entry) out.push({ ...entry, solvable: c.__typename === 'LessonProblem' })
    }
    return out
  }, [page, bundle])

  const explanation = useMemo(() => {
    const prob = page?.components?.find((c) => c.__typename === 'LessonProblem')
    return compText((prob?.explanation?.content ?? []).flat())
  }, [page])

  const resetStage = useCallback(() => {
    setWidgetStatus('none')
    setFeedbackText(null)
    setChoiceResponse(null)
  }, [])

  const onPort = useCallback((msg: Record<string, unknown>) => {
    if (msg.tag === 'CanCheckCorrectnessChanged') {
      setWidgetStatus((prev) => (prev === 'correct' || prev === 'wrong') ? prev : (msg.canCheckCorrectness ? 'canCheck' : 'none'))
    } else if (msg.tag === 'MarkCorrect') {
      setWidgetStatus('correct')
      setFeedbackText(ru ? 'To‘g‘ri!' : 'To‘g‘ri!')
    } else if (msg.tag === 'MarkIncorrect') {
      setWidgetStatus('wrong')
      setFeedbackText(typeof msg.customMessage === 'string' && msg.customMessage
        ? msg.customMessage
        : (ru ? 'Biroz xato — qayta urining.' : 'Biroz xato — qayta urining.'))
    }
  }, [ru])
  onPortRef.current = onPort

  const next = () => {
    if (pageIdx + 1 < pages.length) setPageIdx((p) => p + 1)
    else if (lessonIdx + 1 < (manifest?.lessons.length ?? 0)) { setLessonIdx((i) => i + 1); setPageIdx(0) }
    resetStage()
  }
  const prev = () => {
    if (pageIdx > 0) setPageIdx((p) => p - 1)
    else if (lessonIdx > 0) {
      const i = lessonIdx - 1
      setLessonIdx(i)
      setPageIdx((lessons[manifest!.lessons[i].slug]?.lessonContent.pages.length ?? 1) - 1)
    }
    resetStage()
  }

  const answeredStatus = widgetStatus === 'correct' ? 'correct' : widgetStatus === 'wrong' ? 'wrong' : (widgetStatus === 'canCheck' ? 'pending' : null)
  const hasNext = Boolean(manifest && (pageIdx + 1 < pages.length || lessonIdx + 1 < manifest.lessons.length))

  return (
    <div className="bch-root flex min-h-dvh flex-col bg-pcanvas">
      <BrilliantPracticeHeader
        currentIndex={currentGlobal}
        total={Math.max(1, totalPages)}
        answeredCount={0}
        outcomes={{}}
        onClose={() => navigate('/kurslar')}
        closeLabel={ru ? 'Yopish' : 'Yopish'}
        language={lang}
        dots={[]}
        progressPct={Math.max(6, Math.round((currentGlobal / Math.max(1, totalPages)) * 100))}
        streakHot={widgetStatus === 'correct'}
      />

      <main className="mx-auto w-full max-w-[540px] flex-1 px-4 pt-5 pb-44">
        {error && <p className="rounded-2xl bg-rose-500/10 p-4 text-sm font-bold text-rose-600">{error}</p>}
        {!lesson && !error && <p className="text-sm font-bold text-pmuted">{ru ? 'Yuklanmoqda...' : 'Yuklanmoqda...'}</p>}
        {lesson && pageIdx === pages.length - 1 && lessonIdx === (manifest?.lessons.length ?? 1) - 1 && widgets.length === 0 && (
          <div className="rounded-3xl bg-pcard p-5 text-center">
            <h1 className="text-xl font-extrabold text-pfg">{ru ? 'Bob yakunlandi!' : 'Bob yakunlandi!'}</h1>
            <p className="mt-2 text-sm text-pmuted">{manifest?.chapterName} · {lesson.lesson.title}</p>
          </div>
        )}
        {page && (
          <div className="brilliant-practice-run space-y-4">
            {(pageIdx > 0 || lessonIdx > 0) && (
              <button type="button" onClick={prev} className="cursor-pointer text-xs font-bold text-pprimary">
                ← {ru ? 'Orqaga' : 'Orqaga'}
              </button>
            )}
            {(page.components ?? []).map((c, idx) => {
              if (c.__typename === 'LessonText') {
                return <div key={idx} className="bch-text" dangerouslySetInnerHTML={{ __html: md(c.text ?? '') }} />
              }
              if (c.__typename === 'LessonImage') {
                return <img key={idx} className="bch-img" src={c.url} alt={c.alt ?? ''} width={c.width ?? 540} />
              }
              if (c.__typename === 'LessonConceptBox') {
                return <div key={idx} className="bch-concept"><div className="bch-concept-title">Concept</div><div className="bch-text" dangerouslySetInnerHTML={{ __html: compText(c.content) }} /></div>
              }
              if (c.__typename === 'LessonChoice') {
                return (
                  <div key={idx} className="bch-choice">
                    {(c.choices ?? []).map((ch, ci) => (
                      <button key={ci} type="button" onClick={() => setChoiceResponse(ch.response)}>{ch.label}</button>
                    ))}
                    {choiceResponse && <div className="bch-concept">{choiceResponse}</div>}
                  </div>
                )
              }
              if (c.__typename === 'LessonInteractive' || c.__typename === 'LessonProblem') {
                const asset = c.__typename === 'LessonInteractive' ? c.asset?.name : c.solvable?.name
                const entry = findWidgetEntry(bundle, asset)
                const solvable = c.__typename === 'LessonProblem'
                return (
                  <div key={idx} className="space-y-3">
                    {solvable && c.prompt && (
                      <div className="bch-text" dangerouslySetInnerHTML={{ __html: compText(c.prompt) }} />
                    )}
                    {entry && managerReady ? (
                      <div className="bch-widget-card" data-theme="light">
                        <custom-interactive
                          key={`${slug}:${pageIdx}:${idx}:${entry.authoredName}`}
                          authored-name={entry.authoredName}
                          style={{ display: 'block', width: '100%', height: '100%' }}
                        />
                      </div>
                    ) : (
                      <div className="bch-concept">{managerReady ? `${ru ? 'Widget topilmadi' : 'Widget topilmadi'}: ${asset ?? '?'}` : (ru ? 'Widget yuklanmoqda...' : 'Widget yuklanmoqda...')}</div>
                    )}
                  </div>
                )
              }
              return null
            })}

            {(feedbackText || (explanation && (widgetStatus === 'correct' || widgetStatus === 'wrong'))) && (
              <div className="bch-concept">
                {feedbackText && <p className="mb-2 text-[14px] font-extrabold text-pfg">{feedbackText}</p>}
                {explanation && (widgetStatus === 'correct' || widgetStatus === 'wrong') && (
                  <>
                    <div className="bch-concept-title">{ru ? 'Nima uchun?' : 'Nima uchun?'}</div>
                    <div className="bch-text" dangerouslySetInnerHTML={{ __html: explanation }} />
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {widgetStatus === 'none' ? (
        <div className="fixed inset-x-0 bottom-0 z-40 bg-[#141414] px-4 pb-[calc(0.875rem+var(--safe-bottom,0px))] pt-2.5">
          <div className="mx-auto flex w-full max-w-[540px] items-center gap-3">
            <KojiMascot />
            <button
              type="button"
              onClick={next}
              className="h-[52px] flex-1 cursor-pointer rounded-full bg-[#242424] font-bold text-white/85 active:scale-[0.99]"
            >
              {hasNext ? (ru ? 'Продолжить' : 'Davom etish') : (ru ? 'Завершить' : 'Tugatish')}
            </button>
          </div>
        </div>
      ) : (
        <BrilliantPracticeFeedbackDock
          answeredStatus={answeredStatus}
          isPhase2={false}
          language={lang}
          canCheck={widgetStatus === 'canCheck'}
          onCheck={() => {
            const solvable = widgets.find((w) => w.solvable)
            if (solvable) checkBrilliantWidget(solvable.authoredName)
          }}
          onExplain={() => { if (explanation) setWidgetStatus((s) => s === 'correct' ? 'correct' : 'wrong') }}
          onContinue={next}
          continueLabel={hasNext ? (ru ? 'Далее' : 'Davom etish') : (ru ? 'Готово' : 'Tugatish')}
        />
      )}
    </div>
  )
}
