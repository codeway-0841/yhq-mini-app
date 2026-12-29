import { useEffect, useRef, useState } from 'react'
import { openBrilliantWebViewOnboarding } from './BrilliantOnboardBridge'
import type { OnboardPersona } from './protocol'

interface Props {
  persona?: OnboardPersona
  onDone: () => void
  onFallback: () => void
}

/** Native Android WebView + `window.brilliantBridge` orqali Brilliant onboarding. */
export function BrilliantWebViewOnboarding({
  persona = 'learner',
  onDone,
  onFallback,
}: Props) {
  const [status, setStatus] = useState('Brilliant onboarding yuklanmoqda…')
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    let cancelled = false
    openBrilliantWebViewOnboarding(persona)
      .then(result => {
        if (cancelled) return
        if (result.completed) onDone()
        else {
          setStatus('Onboarding yakunlanmadi, standart rejimga o‘tilmoqda…')
          onFallback()
        }
      })
      .catch(err => {
        if (cancelled) return
        console.warn('[BrilliantOnboard] WebView fallback:', err)
        onFallback()
      })
    return () => {
      cancelled = true
    }
  }, [persona, onDone, onFallback])

  return (
    <main className="first-launch-screen flex min-h-dvh items-center justify-center bg-[#121212] px-6 text-center text-white">
      <div className="flex flex-col items-center gap-3">
        <div className="size-10 animate-spin rounded-full border-2 border-white/20 border-t-[#8FD5CE]" />
        <p className="text-[15px] font-semibold">{status}</p>
      </div>
    </main>
  )
}
