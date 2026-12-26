import { useCallback, useEffect, useRef, useState } from 'react'

export type KojiVoiceStyle = 'melodic' | 'deep'

const FEMALE_HINTS = /female|woman|samantha|victoria|karen|zira|aria|jenny|sonia|natasha|irina|svetlana|dariya|milena|google русский|yelena|nigora|madina/i
const MALE_HINTS = /male|man|daniel|alex|david|mark|guy|ryan|dmitry|pavel|yuri|maxim|artem|sardor|otabek/i

function pickBestVoice(langPrefix: 'uz' | 'ru', style: KojiVoiceStyle): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
  const voices = window.speechSynthesis.getVoices()
  if (!voices || voices.length === 0) return null

  // Match requested language first; Uzbek falls back cleanly to Turkish/Russian/default Latin reader if uz-UZ isn't installed on OS
  const exact = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix))
  const pool =
    exact.length > 0
      ? exact
      : langPrefix === 'uz'
        ? voices.filter((v) => /^(tr|en)/i.test(v.lang))
        : voices

  if (pool.length === 0) return voices[0] ?? null

  const genderRegex = style === 'melodic' ? FEMALE_HINTS : MALE_HINTS
  const naturalPool = pool.filter((v) => /natural|online|neural|google|premium/i.test(v.name))
  const searchPool = naturalPool.length > 0 ? naturalPool : pool

  return searchPool.find((v) => genderRegex.test(v.name)) ?? searchPool[0] ?? pool[0] ?? null
}

/**
 * Synchronizes natural spoken TTS with Koji's live Rive `isTalking` property.
 * Never uses synthetic oscillator beeps; gracefully pulses `isTalking` even if OS lacks TTS voices.
 */
export function useKojiSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const fallbackTimerRef = useRef<number>(0)

  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current) {
      window.clearTimeout(fallbackTimerRef.current)
      fallbackTimerRef.current = 0
    }
  }, [])

  const stop = useCallback(() => {
    clearFallbackTimer()
    setIsSpeaking(false)
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel()
      } catch {
        // ignore
      }
    }
  }, [clearFallbackTimer])

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    // Pre-warm OS voice list
    try {
      window.speechSynthesis.getVoices()
    } catch {
      // ignore
    }
    return () => stop()
  }, [stop])

  const speak = useCallback(
    (text: string, opts: { ru: boolean; style: KojiVoiceStyle; enabled: boolean }) => {
      clearFallbackTimer()
      if (!opts.enabled || !text.trim()) {
        stop()
        return
      }

      const estimatedMs = Math.min(4200, Math.max(1300, text.length * 52))
      setIsSpeaking(true)
      fallbackTimerRef.current = window.setTimeout(() => {
        setIsSpeaking(false)
        fallbackTimerRef.current = 0
      }, estimatedMs)

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
      if (window.navigator?.userAgent?.includes('jsdom')) return

      try {
        window.speechSynthesis.cancel()
        const utter = new SpeechSynthesisUtterance(text)
        const voice = pickBestVoice(opts.ru ? 'ru' : 'uz', opts.style)
        if (voice) {
          utter.voice = voice
          utter.lang = voice.lang
        } else {
          utter.lang = opts.ru ? 'ru-RU' : 'uz-UZ'
        }
        utter.pitch = opts.style === 'melodic' ? 1.16 : 0.8
        utter.rate = opts.style === 'melodic' ? 1.02 : 0.94
        utter.volume = 0.95
        utter.onend = () => {
          clearFallbackTimer()
          setIsSpeaking(false)
        }
        utter.onerror = () => {
          clearFallbackTimer()
          setIsSpeaking(false)
        }
        window.speechSynthesis.speak(utter)
      } catch {
        // fallback timer handles `isSpeaking` reset
      }
    },
    [clearFallbackTimer, stop],
  )

  return { isSpeaking, speak, stop }
}
