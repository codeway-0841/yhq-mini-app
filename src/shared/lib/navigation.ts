import { useSyncExternalStore } from 'react'
import type { Location, NavigateFunction } from 'react-router-dom'
import { TAB_ROOT_PATHS } from '../config/route-chrome'

export const COURSE_HOME_BACK_STATE = { fromCourseHome: true } as const

const NON_HOME_TAB_ROOTS = new Set<string>(TAB_ROOT_PATHS.filter((p) => p !== '/'))

function normalizeRoutePath(pathname?: string | null): string | null {
  if (!pathname) return null
  const clean = pathname.split(/[?#]/)[0]
  if (!clean || clean === '/') return '/'
  return clean.replace(/\/+$/, '') || '/'
}

function getHashRoutePathname(): string | null {
  if (typeof window === 'undefined') return null
  const hash = window.location.hash
  if (!hash || !hash.startsWith('#/')) return null
  return normalizeRoutePath(hash.slice(1))
}

/**
 * Kurs xaritasidan kurs bosh sahifasiga xavfsiz qaytish:
 * - Bosh sahifadan PUSH bilan kirilgan bo'lsa `navigate(-1)` orqali history stack'ni toza pop qiladi (dublikat qoldirmaydi).
 * - To'g'ridan-to'g'ri deep-link/reload bilan kirilgan bo'lsa `replace: true` bilan kurs bosh sahifasiga o'tadi.
 */
export function leaveCourseMap(navigate: NavigateFunction, location: Pick<Location, 'pathname' | 'state'>): void {
  const fromCourseHome = Boolean((location.state as { fromCourseHome?: boolean } | null)?.fromCourseHome)
  if (fromCourseHome) {
    navigate(-1)
    return
  }
  navigate({ pathname: location.pathname }, { replace: true })
}

export interface ModalEntry {
  id: symbol
  onClose: () => void
}

const modalStack: ModalEntry[] = []
type ModalListener = (count: number) => void
const modalListeners = new Set<ModalListener>()

function notifyModalListeners(): void {
  const count = modalStack.length
  modalListeners.forEach((listener) => {
    try {
      listener(count)
    } catch {
      // no-op
    }
  })
}

/**
 * Hozirgi ochiq modallar sonini qaytaradi (synchronous snapshot).
 */
export function getModalCount(): number {
  return modalStack.length
}

/**
 * React 18 useSyncExternalStore orqali modallar sonini 0-lag kuzatish hook'i.
 */
export function useModalCount(): number {
  return useSyncExternalStore(
    (onStoreChange) => {
      const listener: ModalListener = () => onStoreChange()
      modalListeners.add(listener)
      return () => {
        modalListeners.delete(listener)
      }
    },
    getModalCount,
    () => 0
  )
}

/**
 * Modal stack sonini kuzatish (App.tsx BackButton boshqaruvi uchun).
 */
export function subscribeModalStack(listener: ModalListener): () => void {
  modalListeners.add(listener)
  listener(modalStack.length)
  return () => {
    modalListeners.delete(listener)
  }
}

/**
 * Modal/Dialog ro'yxatdan o'tkazish.
 * Android sensor/hardware gesture yoki BackButton bosilganda
 * botdan chiqib ketmasdan, eng oxirgi modalni yopish uchun.
 */
export function registerModal(id: symbol, onClose: () => void): () => void {
  modalStack.push({ id, onClose })
  notifyModalListeners()

  return () => {
    const idx = modalStack.findIndex((m) => m.id === id)
    if (idx >= 0) {
      modalStack.splice(idx, 1)
      notifyModalListeners()
    }
  }
}

/**
 * Hozir biror modal yoki sheet ochiqmi?
 */
export function hasOpenModal(): boolean {
  return modalStack.length > 0
}

/**
 * Eng yuqoridagi modalni yopadi.
 * @returns true agar modal yopilgan bo'lsa, false agar modal bo'lmasa.
 */
export function closeTopModal(): boolean {
  const top = modalStack.pop()
  if (top) {
    notifyModalListeners()
    try {
      top.onClose()
    } catch {
      // no-op
    }
    return true
  }
  return false
}

export interface GoBackOptions {
  /** Joriy marshrut (useLocation().pathname). Berilmasa HashRouter hash'dan olinadi. */
  pathname?: string
  /** History stack bo'sh (idx <= 0) bo'lganda qaytadigan xavfsiz manzil. Default: '/' */
  fallback?: string
}

/**
 * Xavfsiz "Orqaga" (Material 3 / Instagram / YouTube navigatsiya standarti):
 *  1) Ochiq modal/sheet bo'lsa — eng oxirgisini yopadi (sahifa o'zgarmaydi).
 *  2) Non-home tab root (/testlar, /octagon, /rejimlar) bo'lsa — eski tablar orasida
 *     aylanmasdan to'g'ridan-to'g'ri Bosh sahifaga (/) replace qilib qaytadi.
 *  3) Ichki sahifa bo'lsa — router tarixi bo'yicha bitta qadam orqaga (`navigate(-1)`),
 *     tarix bo'sh (deep-link/reload) bo'lsa `fallback` ('/') ga replace qiladi.
 */
export function goBack(navigate?: NavigateFunction, options?: GoBackOptions): void {
  if (closeTopModal()) {
    return
  }
  if (navigate) {
    const pathname = normalizeRoutePath(options?.pathname ?? getHashRoutePathname())
    if (pathname && NON_HOME_TAB_ROOTS.has(pathname)) {
      navigate('/', { replace: true })
      return
    }
    const stateIdx = typeof window !== 'undefined'
      ? (window.history.state as { idx?: number } | null)?.idx
      : undefined
    if (typeof stateIdx === 'number' && stateIdx <= 0) {
      navigate(options?.fallback ?? '/', { replace: true })
    } else {
      navigate(-1)
    }
  } else if (typeof window !== 'undefined' && window.history) {
    window.history.back()
  }
}

