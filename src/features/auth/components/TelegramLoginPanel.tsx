import { useCallback, useEffect, useRef, useState } from 'react'
import { QrCode } from 'lucide-react'
import { api } from '../../../shared/api'
import { useAppStore } from '../../../shared/store/useAppStore'
import { useT } from '../../../shared/i18n'
import { track } from '../../../shared/lib/analytics'
import { haptics } from '../../../platform/haptics'
import { bindAppReturnListener, isNativeApp } from '../../../platform/native'
import { applyAuthSession } from '../apply-auth-session'
import { applyDevGuestSession } from '../dev-guest'
import { authErrorKey } from '../validation'
import TelegramQrSheet from './TelegramQrSheet'

const PENDING_TG_LOGIN_KEY = 'kivvi-pending-tg-login'
const PENDING_TG_LOGIN_TTL_MS = 10 * 60 * 1000

function readPendingTelegramLogin(): { code: string; url: string } | null {
  try {
    const raw = localStorage.getItem(PENDING_TG_LOGIN_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { code?: unknown; url?: unknown; createdAt?: unknown }
    if (
      typeof parsed.code !== 'string' ||
      typeof parsed.url !== 'string' ||
      typeof parsed.createdAt !== 'number' ||
      Date.now() - parsed.createdAt > PENDING_TG_LOGIN_TTL_MS
    ) {
      localStorage.removeItem(PENDING_TG_LOGIN_KEY)
      return null
    }
    return { code: parsed.code, url: parsed.url }
  } catch {
    return null
  }
}

function savePendingTelegramLogin(code: string, url: string): void {
  try {
    localStorage.setItem(PENDING_TG_LOGIN_KEY, JSON.stringify({ code, url, createdAt: Date.now() }))
  } catch { /* ignore storage quota */ }
}

function clearPendingTelegramLogin(): void {
  try {
    localStorage.removeItem(PENDING_TG_LOGIN_KEY)
  } catch { /* ignore */ }
}

/** Mobil brauzer yoki Android APK = Telegram app o'rnatilgan bo'lishi ehtimoli yuqori → to'g'ridan-to'g'ri ochamiz. */
function isMobileOrNative() {
  if (isNativeApp()) return true
  if (typeof navigator === 'undefined') return false
  return /Android|iPhone|iPad|iPod|Mobile|webOS/i.test(navigator.userAgent)
}

/**
 * Telegram orqali kirish paneli — bot-login (createTelegramLogin) + polling + QR + Bekor qilish.
 *
 * LoginPage ham, onboarding'ning Sign In / Sign Up bosqichlari ham AYNAN shu komponentni ishlatadi:
 * sessiya `applyAuthSession` orqali yagona yo'l bilan o'rnatiladi, muvaffaqiyatda `onAuthed()` chaqiriladi.
 */
export function TelegramLoginPanel({
  onAuthed,
  variant = 'default',
  dark = true,
  label,
  showSocialRow = true,
}: {
  onAuthed: () => void
  variant?: 'default' | 'brilliant' | 'brilliant-outline'
  dark?: boolean
  label?: string
  showSocialRow?: boolean
}) {
  const language = useAppStore((s) => s.settings.language)
  const tt = useT(language)

  const initialPending = useRef(readPendingTelegramLogin()).current
  const [busy, setBusy] = useState(false)
  const [url, setUrl] = useState<string | null>(initialPending?.url ?? null)
  const [code, setCode] = useState<string | null>(initialPending?.code ?? null)
  const [qrOpen, setQrOpen] = useState(false)
  const [popupBlocked, setPopupBlocked] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const checkingRef = useRef(false)
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const onAuthedRef = useRef(onAuthed)
  onAuthedRef.current = onAuthed

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
    }
  }, [])

  const showProviderNotice = useCallback((msg: string) => {
    haptics.selection()
    setError(null)
    setNotice(msg)
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
    noticeTimerRef.current = setTimeout(() => setNotice(null), 4000)
  }, [])

  const cancel = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
    clearPendingTelegramLogin()
    setCode(null)
    setUrl(null)
    setQrOpen(false)
    setPopupBlocked(false)
    setError(null)
    setNotice(null)
    haptics.selection()
  }, [])

  // Bot sessiya yaratganda avtomatik kirish: 2s polling + ilovaga qaytgan zahoti darhol tekshirish
  useEffect(() => {
    if (!code) return
    let active = true

    const checkOnce = async () => {
      if (!active || checkingRef.current) return
      checkingRef.current = true
      try {
        const res = await api.checkTelegramLogin(code)
        if (!active) return
        if (res.status === 'completed' && res.sessionToken) {
          if (pollRef.current) clearInterval(pollRef.current)
          pollRef.current = null
          clearPendingTelegramLogin()
          track('login', { provider: 'telegram_bot' })
          applyAuthSession(res)
          onAuthedRef.current()
        } else if (res.status === 'expired') {
          if (pollRef.current) clearInterval(pollRef.current)
          pollRef.current = null
          clearPendingTelegramLogin()
          setCode(null)
          setUrl(null)
          setQrOpen(false)
          setPopupBlocked(false)
          setError(tt('authCodeExpired'))
        }
      } catch {
        /* polling xatosi — keyingi urinish */
      } finally {
        checkingRef.current = false
      }
    }

    if (initialPending?.code === code) {
      void checkOnce()
    }

    pollRef.current = setInterval(() => {
      void checkOnce()
    }, 2000)
    const unbindReturn = bindAppReturnListener(() => {
      void checkOnce()
    })

    return () => {
      active = false
      unbindReturn()
      if (pollRef.current) {
        clearInterval(pollRef.current)
        pollRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  const start = async () => {
    if (busy) return
    haptics.impact('light')
    setBusy(true)
    setError(null)
    setNotice(null)
    setPopupBlocked(false)
    try {
      const res = await api.createTelegramLogin()
      if (!res.url) {
        setError(tt('authTelegramNotConfigured'))
        return
      }
      savePendingTelegramLogin(res.code, res.url)
      setUrl(res.url)
      setCode(res.code)
      if (isMobileOrNative()) {
        const opened = window.open(res.url, '_blank', 'noopener,noreferrer')
        if (!opened) setPopupBlocked(true)
      } else {
        setQrOpen(true)
      }
    } catch (err) {
      if (import.meta.env.DEV && !import.meta.env.VITEST) {
        applyDevGuestSession(language)
        onAuthedRef.current()
        return
      }
      setError(tt(authErrorKey(err)))
    } finally {
      setBusy(false)
    }
  }

  const isBrilliantOutline = variant === 'brilliant-outline'
  const isThemed = variant === 'brilliant' || isBrilliantOutline

  const primaryBtnCls = isBrilliantOutline
    ? dark
      ? 'flex h-[52px] w-full cursor-pointer select-none items-center justify-center gap-2.5 rounded-full border-2 border-[#343438] bg-[#141414] px-5 text-[15.5px] font-bold text-white shadow-[0_4px_0_0_#343438] transition-[transform,background-color] duration-100 ease-out hover:bg-[#1D1D20] active:translate-y-[2px] active:shadow-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40'
      : 'flex h-[52px] w-full cursor-pointer select-none items-center justify-center gap-2.5 rounded-full border-2 border-[#D4D4D8] bg-white px-5 text-[15.5px] font-bold text-[#141414] shadow-[0_4px_0_0_#D4D4D8] transition-[transform,background-color] duration-100 ease-out hover:bg-[#F7F7F8] active:translate-y-[2px] active:shadow-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20'
    : 'flex h-[52px] w-full cursor-pointer select-none items-center justify-center gap-2.5 rounded-full bg-[#2AABEE] px-5 text-[16px] font-bold text-white shadow-[0_4px_0_0_#1982BA] transition-[transform,filter] duration-100 ease-out hover:brightness-[1.05] active:translate-y-[2px] active:shadow-none disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2AABEE]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-pcanvas'

  const secondaryBtnCls = isThemed
    ? dark
      ? 'flex h-[48px] w-full cursor-pointer select-none items-center justify-center gap-2 rounded-full border-2 border-[#343438] bg-[#141414] px-5 text-[14.5px] font-bold text-white shadow-[0_3px_0_0_#343438] transition-[transform,background-color] duration-100 hover:bg-[#1D1D20] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40'
      : 'flex h-[48px] w-full cursor-pointer select-none items-center justify-center gap-2 rounded-full border-2 border-[#D4D4D8] bg-white px-5 text-[14.5px] font-bold text-[#141414] shadow-[0_3px_0_0_#D4D4D8] transition-[transform,background-color] duration-100 hover:bg-[#F7F7F8] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20'
    : 'flex h-[48px] w-full cursor-pointer select-none items-center justify-center gap-2 rounded-full border-2 border-plineStrong bg-pcard px-5 text-[14.5px] font-bold text-pfg shadow-[0_3px_0_0_rgba(0,0,0,0.08)] transition-[transform,background-color] duration-100 hover:bg-psurface active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary'

  const statusTextCls = isThemed
    ? dark
      ? 'flex items-center justify-center gap-2 text-[13px] font-medium text-[#A1A1AA]'
      : 'flex items-center justify-center gap-2 text-[13px] font-medium text-[#52525B]'
    : 'flex items-center justify-center gap-2 text-[13px] font-medium text-pmuted'

  const cancelBtnCls = isThemed
    ? dark
      ? 'mx-auto min-h-[38px] cursor-pointer px-4 text-[13.5px] font-semibold text-[#A1A1AA] transition-colors hover:text-white'
      : 'mx-auto min-h-[38px] cursor-pointer px-4 text-[13.5px] font-semibold text-[#52525B] transition-colors hover:text-[#141414]'
    : 'mx-auto min-h-[38px] cursor-pointer px-4 text-[13.5px] font-semibold text-pmuted transition-colors hover:text-pfg'

  const tgGlyphFill = isBrilliantOutline ? 'fill-[#2AABEE]' : 'fill-white'
  const spinnerCls = isBrilliantOutline && !dark ? 'border-black/25 border-t-black' : 'border-white/30 border-t-white'

  if (code && url) {
    return (
      <div className="flex w-full flex-col gap-2.5" role="status" aria-live="polite">
        <div className={statusTextCls}>
          <span
            aria-hidden="true"
            className="size-4 shrink-0 rounded-full border-2 border-[#2AABEE]/30 border-t-[#2AABEE] motion-safe:animate-spin"
          />
          <span>{popupBlocked ? tt('authPopupBlockedHint') : tt('authTgSharePhone')}</span>
        </div>

        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={primaryBtnCls}
        >
          <TelegramGlyph className={`size-[20px] ${tgGlyphFill}`} />
          {tt('authQrOpenBot')}
        </a>

        {!isMobileOrNative() && (
          <button
            type="button"
            onClick={() => setQrOpen(true)}
            className={secondaryBtnCls}
          >
            <QrCode size={17} strokeWidth={2.3} />
            {tt('authQrTitle')}
          </button>
        )}

        <button type="button" onClick={cancel} className={cancelBtnCls}>
          {tt('authCancel')}
        </button>

        {qrOpen && url && <TelegramQrSheet url={url} onClose={() => setQrOpen(false)} />}
      </div>
    )
  }

  const socialPillCls = isThemed
    ? dark
      ? 'flex h-[52px] w-full cursor-pointer select-none items-center justify-center rounded-full border border-white/[0.08] bg-[#222226] text-white shadow-[0_4px_0_0_#101012] transition-[transform,background-color] duration-100 ease-out hover:bg-[#2B2B30] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40'
      : 'flex h-[52px] w-full cursor-pointer select-none items-center justify-center rounded-full border-2 border-[#E4E4E7] bg-white text-[#141414] shadow-[0_4px_0_0_#D4D4D8] transition-[transform,background-color] duration-100 ease-out hover:bg-[#F7F7F8] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20'
    : 'flex h-[52px] w-full cursor-pointer select-none items-center justify-center rounded-full border-2 border-plineStrong bg-pcard text-pfg shadow-[0_4px_0_0_rgba(0,0,0,0.16)] transition-[transform,background-color] duration-100 ease-out hover:bg-psurface active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary'

  const noticeCls = isThemed
    ? dark
      ? 'text-center text-[12.5px] font-medium text-[#A1A1AA] motion-safe:animate-fadeIn'
      : 'text-center text-[12.5px] font-medium text-[#52525B] motion-safe:animate-fadeIn'
    : 'text-center text-[12.5px] font-medium text-pmuted motion-safe:animate-fadeIn'

  return (
    <div className="flex w-full flex-col gap-3">
      {error && (
        <p role="alert" className="text-center text-[12.5px] font-semibold text-pdanger motion-safe:animate-fadeIn">
          {error}
        </p>
      )}
      {!error && notice && (
        <p role="status" aria-live="polite" className={noticeCls}>
          {notice}
        </p>
      )}
      <button
        type="button"
        onClick={start}
        disabled={busy}
        aria-busy={busy}
        className={primaryBtnCls}
      >
        {busy ? (
          <span
            aria-hidden="true"
            className={`size-5 rounded-full border-2 motion-safe:animate-spin ${spinnerCls}`}
          />
        ) : (
          <TelegramGlyph className={`size-[20px] ${tgGlyphFill}`} />
        )}
        {label ?? tt('authTelegramLogin')}
      </button>

      {showSocialRow && (
        <div className="grid w-full grid-cols-2 gap-3">
          <button
            type="button"
            aria-label="Google"
            onClick={() => showProviderNotice(tt('authGoogleSoon'))}
            className={socialPillCls}
          >
            <GoogleGlyph className="size-[22px]" />
          </button>
          <button
            type="button"
            aria-label="Apple"
            onClick={() => showProviderNotice(tt('authAppleSoon'))}
            className={socialPillCls}
          >
            <AppleGlyph className="size-[22px] fill-current" />
          </button>
        </div>
      )}
    </div>
  )
}

function TelegramGlyph({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  )
}

function GoogleGlyph({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z" />
      <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z" />
      <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  )
}

function AppleGlyph({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  )
}
