import { useCallback, useEffect, useRef, useState } from 'react'
import type { OnboardingStep } from './types'

export type KojiVoiceStyle = 'melodic' | 'deep'

export type KojiClipKey =
  | 'sample'
  | 'welcome'
  | 'parent_role'
  | 'subject'
  | 'motivation'
  | 'sub_goal'
  | 'interstitial_plan'
  | 'interstitial_tiles'
  | 'interstitial_area'
  | 'interstitial_ask'
  | 'age'
  | 'level_math'
  | 'level_cs'
  | 'goal'
  | 'diagnostic_intro'
  | 'diagnostic_1_math'
  | 'diagnostic_2_math'
  | 'diagnostic_3_math'
  | 'diagnostic_1_cs'
  | 'diagnostic_2_cs'
  | 'diagnostic_3_cs'
  | 'diagnostic_summary'
  | 'complete'
  | 'daily_goal'
  | 'daily_routine'
  | 'notifications'

/**
 * Base path for Koji voice MP3 clips.
 * Currently serves bundled studio-grade Neural English voices (`melodic` / `deep`).
 * To switch to custom Uzbek recordings later, simply replace the `.mp3` files under
 * `public/onboarding/audio/{melodic,deep}/` using the exact same clip filenames.
 */
export const KOJI_AUDIO_BASE = '/onboarding/audio'

export function getClipUrl(style: KojiVoiceStyle, key: KojiClipKey): string {
  return `${KOJI_AUDIO_BASE}/${style}/${key}.mp3`
}

export function getStepAudioKey(
  step: OnboardingStep,
  track: 'math' | 'cs',
): KojiClipKey | null {
  const isCs = track === 'cs'
  switch (step) {
    case 'welcome':
      return 'welcome'
    case 'parent_role':
      return 'parent_role'
    case 'subject':
      return 'subject'
    case 'motivation':
      return 'motivation'
    case 'sub_goal':
      return 'sub_goal'
    case 'interstitial_plan':
      return 'interstitial_plan'
    case 'interstitial_tiles':
      return 'interstitial_tiles'
    case 'interstitial_area':
      return 'interstitial_area'
    case 'interstitial_ask':
      return 'interstitial_ask'
    case 'age':
      return 'age'
    case 'level':
      return isCs ? 'level_cs' : 'level_math'
    case 'goal':
      return 'goal'
    case 'calculus_start':
      return 'level_math'
    case 'diagnostic_intro':
      return 'diagnostic_intro'
    case 'diagnostic_1':
      return isCs ? 'diagnostic_1_cs' : 'diagnostic_1_math'
    case 'diagnostic_2':
      return isCs ? 'diagnostic_2_cs' : 'diagnostic_2_math'
    case 'diagnostic_3':
      return isCs ? 'diagnostic_3_cs' : 'diagnostic_3_math'
    case 'diagnostic_summary':
      return 'diagnostic_summary'
    case 'complete':
      return 'complete'
    case 'daily_goal':
      return 'daily_goal'
    case 'daily_routine':
      return 'daily_routine'
    case 'notifications':
      return 'notifications'
    default:
      return null
  }
}

const isJsdom =
  typeof window !== 'undefined' && Boolean(window.navigator?.userAgent?.includes('jsdom'))

/**
 * Plays studio-grade bundled Neural MP3 Koji voice clips (`Melodic` & `Deep`),
 * synchronized 1:1 with Koji's live Rive `isTalking` state and voice gestures.
 * Works 100% offline inside Capacitor Android APK & desktop browsers with zero robotic Web TTS.
 */
export function useKojiSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const fallbackTimerRef = useRef<number>(0)
  const playSeqRef = useRef(0)

  const clearTimer = useCallback(() => {
    if (fallbackTimerRef.current) {
      window.clearTimeout(fallbackTimerRef.current)
      fallbackTimerRef.current = 0
    }
  }, [])

  const stop = useCallback(() => {
    playSeqRef.current += 1
    clearTimer()
    setIsSpeaking(false)
    const audio = audioRef.current
    if (audio) {
      try {
        audio.pause()
        audio.currentTime = 0
      } catch {
        // ignore
      }
    }
  }, [clearTimer])

  // Pre-warm audio element + preload both S10 voice samples once
  useEffect(() => {
    if (isJsdom || typeof window === 'undefined' || typeof Audio === 'undefined') return
    const preloadMelodic = new Audio(getClipUrl('melodic', 'sample'))
    preloadMelodic.preload = 'auto'
    const preloadDeep = new Audio(getClipUrl('deep', 'sample'))
    preloadDeep.preload = 'auto'
    return () => stop()
  }, [stop])

  const speakClip = useCallback(
    (key: KojiClipKey, opts: { style: KojiVoiceStyle; enabled: boolean }) => {
      clearTimer()
      if (!opts.enabled) {
        stop()
        return
      }

      const seq = ++playSeqRef.current

      if (isJsdom || typeof window === 'undefined' || typeof Audio === 'undefined') {
        setIsSpeaking(true)
        fallbackTimerRef.current = window.setTimeout(() => {
          if (playSeqRef.current === seq) setIsSpeaking(false)
        }, 1600)
        return
      }

      try {
        if (audioRef.current) {
          audioRef.current.pause()
          audioRef.current.onplaying = null
          audioRef.current.onended = null
          audioRef.current.onerror = null
        }

        const audio = new Audio(getClipUrl(opts.style, key))
        audio.preload = 'auto'
        audio.volume = 1
        audioRef.current = audio

        setIsSpeaking(true)
        // Safety cap in case WebView blocks autoplay before user gesture
        fallbackTimerRef.current = window.setTimeout(() => {
          if (playSeqRef.current === seq) {
            setIsSpeaking(false)
            fallbackTimerRef.current = 0
          }
        }, 6500)

        audio.onplaying = () => {
          if (playSeqRef.current === seq) setIsSpeaking(true)
        }
        audio.onended = () => {
          if (playSeqRef.current === seq) {
            clearTimer()
            setIsSpeaking(false)
          }
        }
        audio.onerror = () => {
          if (playSeqRef.current === seq) {
            clearTimer()
            setIsSpeaking(false)
          }
        }

        const p = audio.play()
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            if (playSeqRef.current === seq) {
              clearTimer()
              setIsSpeaking(false)
            }
          })
        }
      } catch {
        clearTimer()
        setIsSpeaking(false)
      }
    },
    [clearTimer, stop],
  )

  return { isSpeaking, speakClip, stop }
}
