import type React from 'react'

/**
 * Brilliantning asl Interactives manager'ini yuklaydi (lokal nusxa, public/).
 * Faqat o'rganish/lokal replay uchun: tarmoq so'rovlari yuborilmaydi.
 */

interface ManagerExports {
  setupInteractivesManager: (config: Record<string, unknown>, host: Record<string, unknown>, manifest: unknown, logger: unknown) => unknown
  appendInteractives: (manifest: Record<string, unknown>) => void
  getCanCheckCorrectness: (authoredName: string) => boolean
}

export type BrilliantManagerExports = ManagerExports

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
const MANAGER_SCRIPT = '/_next/static/chunks/3p0aumbrjl_nt.js'
const MODULE_ID = 732318

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[data-bch-src="${src}"]`)) {
      resolve()
      return
    }
    const s = document.createElement('script')
    s.src = src
    s.async = false
    s.dataset.bchSrc = src
    s.onload = () => resolve()
    s.onerror = () => reject(new Error(`Failed to load ${src}`))
    document.head.appendChild(s)
  })
}

let readyPromise: Promise<ManagerExports> | null = null

export function loadBrilliantManager(): Promise<ManagerExports> {
  if (readyPromise) return readyPromise
  readyPromise = (async () => {
    // Runtime bootstrap first, then module chunks, then the manager chunk last.
    if (!document.getElementById('__NEXT_DATA__')) {
      const nextData = document.createElement('script')
      nextData.id = '__NEXT_DATA__'
      nextData.type = 'application/json'
      nextData.textContent = '{}'
      document.head.appendChild(nextData)
    }
    await loadScript(RUNTIME_SCRIPT)
    const chunkNames = await fetch('/brilliant/polygons/chunks.json').then((r) => r.json()) as string[]
    // Kichik partiyalarda yuklash: 87 ta so'rov bir vaqtda ketsa 429 chiqadi.
    for (let i = 0; i < chunkNames.length; i += 4) {
      await Promise.all(chunkNames.slice(i, i + 4).map((n) =>
        loadScript(`/_next/static/chunks/${n.endsWith('.js') ? n : `${n}.js`}`),
      ))
    }
    await loadScript(MANAGER_SCRIPT)
    const rt = window.__RAE_I
    if (!rt) throw new Error('Brilliant runtime not exposed')
    const exp = rt(MODULE_ID, 0, 0).exports
    const dispatch = (m: { message?: { tag?: string; [k: string]: unknown }; assetAuthoredName?: string }) => {
      window.dispatchEvent(new CustomEvent('bch-host-message', { detail: m }))
    }
    const host = {
      onMessageFromHost: dispatch,
      sendMessageToHost: dispatch,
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
  })()
  return readyPromise
}

export function mountBrilliantWidgets(
  exp: ManagerExports,
  compiledJs: string,
  manifest: Record<string, unknown>,
): void {
  window.Elm = {}
  // Indirect eval: Brilliant bundle o'zini global `window.Elm` ga ro'yxatdan o'tkazadi
  ;(0, eval)(compiledJs)
  exp.appendInteractives(manifest)
}

export function checkBrilliantWidget(authoredName: string): void {
  const mgr = window.__BCH_MANAGER__ as { sendMessageToInteractive?: (name: string, msg: unknown) => void } | undefined
  mgr?.sendMessageToInteractive?.(authoredName, { tag: 'CheckCorrectness' })
}
