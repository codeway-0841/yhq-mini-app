import type React from 'react'

/**
 * Brilliantning asl Interactives manager'ini yuklaydi (lokal nusxa, public/).
 * Faqat o'rganish/lokal replay uchun: tashqi tarmoq so'rovlari yuborilmaydi.
 */

interface ManagerExports {
  setupInteractivesManager: (
    config: Record<string, unknown>,
    host: Record<string, unknown>,
    manifest: unknown,
    logger: unknown,
  ) => unknown
  appendInteractives: (manifest: Record<string, unknown>) => void
  getCanCheckCorrectness: (authoredName: string) => boolean
}

export type BrilliantManagerExports = ManagerExports

interface HostToManagerPayload {
  assetAuthoredName: string
  message: Record<string, unknown>
}

interface RuntimeWithI {
  i: (moduleId: number, sourceType: number, requester: number) => { exports: ManagerExports }
}

declare global {
  interface Window {
    __RAE_I?: RuntimeWithI['i']
    __BCH_MANAGER__?: unknown
    Elm?: Record<string, unknown>
  }
  // Custom element declaration required by React JSX typings
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'custom-interactive': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        'authored-name'?: string
      }
    }
  }
}

const RUNTIME_SCRIPT = '/brilliant/polygons/assets/turbopack-44vobrl133pfd.js'
const REQUIRED_CHUNKS = [
  '/brilliant/polygons/_next/static/chunks/01whd87s8fjy8.js',
  '/brilliant/polygons/_next/static/chunks/1dw1cdwcj7yqr.js',
  '/brilliant/polygons/_next/static/chunks/2qmo8bqop2_w4.js',
] as const
const MANAGER_SCRIPT = '/brilliant/polygons/assets/3p0aumbrjl_nt.js'
const FONT_STYLESHEETS = [
  '/brilliant/polygons/assets/25j833ur1vg3n.css',
  '/brilliant/polygons/assets/157prbu77y-tm.css',
] as const
const MODULE_ID = 732318

function ensureStylesheet(href: string): void {
  if (typeof document === 'undefined') return
  if (document.querySelector(`link[data-bch-css="${href}"]`)) return
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = href
  link.dataset.bchCss = href
  document.head.appendChild(link)
}

function preloadScript(href: string): void {
  if (typeof document === 'undefined') return
  if (
    document.querySelector(`link[data-bch-preload="${href}"]`) ||
    document.querySelector(`script[data-bch-src="${href}"]`)
  ) {
    return
  }
  const link = document.createElement('link')
  link.rel = 'preload'
  link.as = 'script'
  link.href = href
  link.dataset.bchPreload = href
  document.head.appendChild(link)
}

function loadScriptOnce(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-bch-src="${src}"]`) as HTMLScriptElement | null
    if (existing) {
      if (existing.dataset.bchLoaded === '1') {
        resolve()
        return
      }
      existing.remove()
    }
    const s = document.createElement('script')
    s.src = src
    s.async = true
    s.dataset.bchSrc = src
    s.onload = () => {
      s.dataset.bchLoaded = '1'
      resolve()
    }
    s.onerror = () => {
      s.remove()
      reject(new Error(`Failed to load ${src}`))
    }
    document.head.appendChild(s)
  })
}

async function loadScript(src: string): Promise<void> {
  try {
    await loadScriptOnce(src)
  } catch {
    await loadScriptOnce(src)
  }
}

let readyPromise: Promise<ManagerExports> | null = null
let sendHostMessageToManager: ((payload: HostToManagerPayload) => void) | null = null
const mountedBundleKeys = new Set<string>()

export function loadBrilliantManager(): Promise<ManagerExports> {
  if (readyPromise) return readyPromise
  readyPromise = (async () => {
    for (const href of FONT_STYLESHEETS) ensureStylesheet(href)
    for (const href of [RUNTIME_SCRIPT, ...REQUIRED_CHUNKS, MANAGER_SCRIPT]) preloadScript(href)

    if (!document.getElementById('__NEXT_DATA__')) {
      const nextData = document.createElement('script')
      nextData.id = '__NEXT_DATA__'
      nextData.type = 'application/json'
      nextData.textContent = '{}'
      document.head.appendChild(nextData)
    }

    await loadScript(RUNTIME_SCRIPT)
    await Promise.all(REQUIRED_CHUNKS.map((src) => loadScript(src)))
    await loadScript(MANAGER_SCRIPT)

    const rt = window.__RAE_I
    if (!rt) throw new Error('Brilliant runtime not exposed')
    const exp = rt(MODULE_ID, 0, 0).exports

    const dispatchToApp = (m: { message?: { tag?: string; [k: string]: unknown }; assetAuthoredName?: string }) => {
      window.dispatchEvent(new CustomEvent('bch-host-message', { detail: m }))
    }

    const host = {
      onMessageFromHost: (listener: (payload: HostToManagerPayload) => void) => {
        sendHostMessageToManager = listener
      },
      sendMessageToHost: dispatchToApp,
      report: () => {},
      debugMode: false,
      location: 'v3-lesson',
      solvableAttemptBehavior: 'AllowMultipleAttempts',
    }

    window.__BCH_MANAGER__ = exp.setupInteractivesManager(
      { experiments: {}, location: 'v3-lesson', solvableAttemptBehavior: 'AllowMultipleAttempts' },
      host,
      {},
      {},
    )
    return exp
  })().catch((err) => {
    readyPromise = null
    throw err
  })
  return readyPromise
}

/**
 * CSP-xavfsiz Elm bundle yuklash:
 * `eval()` ishlatilmaydi (Vercel CSP'da `unsafe-eval` yo'q, `unsafe-inline` ruxsat etilgan).
 * Har bir dars bundle'i faqat bir marta `window.Elm` ga birlashtiriladi.
 */
export function mountBrilliantWidgets(
  exp: ManagerExports,
  bundleKey: string,
  compiledJs: string,
  manifest: Record<string, unknown>,
): void {
  if (!mountedBundleKeys.has(bundleKey)) {
    const script = document.createElement('script')
    script.dataset.bchElmBundle = bundleKey
    script.text = compiledJs
    document.head.appendChild(script)
    script.remove()

    if (!window.Elm || Object.keys(window.Elm).length === 0) {
      throw new Error(`Elm modules did not initialize for ${bundleKey}`)
    }
    mountedBundleKeys.add(bundleKey)
  }
  exp.appendInteractives(manifest)
}

function postToInteractive(authoredName: string, message: Record<string, unknown>): void {
  if (sendHostMessageToManager) {
    sendHostMessageToManager({ assetAuthoredName: authoredName, message })
    return
  }
  const mgr = window.__BCH_MANAGER__ as { sendMessageToInteractive?: (name: string, msg: unknown) => void } | undefined
  mgr?.sendMessageToInteractive?.(authoredName, message)
}

export function checkBrilliantWidget(authoredName: string): void {
  postToInteractive(authoredName, { tag: 'CheckCorrectness' })
}

export function dismissBrilliantFeedback(authoredName: string): void {
  postToInteractive(authoredName, { tag: 'FeedbackWasDismissed' })
}

export function startOverBrilliantWidget(authoredName: string): void {
  postToInteractive(authoredName, { tag: 'StartOver' })
}
