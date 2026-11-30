import { useEffect, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { cn } from '../../shared/lib/cn'
import { speak } from '../../shared/lib/speech'
import { haptics } from '../../platform/haptics'

interface LessonMotionVisualProps {
  blockId: number
  sectionIndex: number
  isRu: boolean
}

/**
 * 1) СОНОРНЫЕ СОГЛАСНЫЕ (Block 1, Section 4):
 * Jonli akustik to'lqin animatsiyasi — ovoz (silliq yashil sinusoida) vs shovqin (qirrali kulrang to'lqin).
 */
function SonornyeWaveMotion({ isRu }: { isRu: boolean }) {
  const pads = [
    { ch: 'М', sonor: true, voice: 86 },
    { ch: 'П', sonor: false, voice: 16 },
    { ch: 'Р', sonor: true, voice: 82 },
    { ch: 'К', sonor: false, voice: 14 },
    { ch: 'Л', sonor: true, voice: 88 },
  ] as const
  const [active, setActive] = useState<string>('М')
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setPhase((p) => (p + 1) % 360), 40)
    return () => window.clearInterval(id)
  }, [])

  const current = pads.find((p) => p.ch === active) ?? pads[0]
  const pts: string[] = []
  for (let i = 0; i <= 56; i++) {
    const x = 10 + (i / 56) * 280
    const t = (i / 56) * Math.PI * 4.5 + (phase * Math.PI) / 18
    const y = current.sonor
      ? 42 + Math.sin(t) * 21
      : 42 + (Math.sin(t * 2.9) * 10 + ((i % 2 === 0 ? 1 : -1) * 6))
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
  }

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-2">
      <div className="flex items-center gap-2">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-extrabold tabular-nums transition-colors duration-200',
            current.sonor
              ? 'bg-[#29cc57] text-white'
              : 'bg-psurface text-pmuted',
          )}
        >
          <Volume2 size={13} strokeWidth={2.5} />
          {current.ch} · {current.sonor ? (isRu ? 'Голос' : 'Ovoz') : (isRu ? 'Шум' : 'Shovqin')} {current.voice}%
        </span>
      </div>

      <svg viewBox="0 0 300 84" className="h-[78px] w-full max-w-[320px]" aria-hidden="true">
        <line x1="10" y1="42" x2="290" y2="42" stroke="var(--p-line)" strokeWidth="1.5" strokeDasharray="4 6" />
        <path
          d={pts.join(' ')}
          fill="none"
          stroke={current.sonor ? '#29cc57' : '#8a8a93'}
          strokeWidth={current.sonor ? 4 : 2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="grid w-full max-w-[320px] grid-cols-5 gap-2">
        {pads.map((pad) => {
          const picked = active === pad.ch
          return (
            <button
              key={pad.ch}
              type="button"
              onClick={() => {
                setActive(pad.ch)
                speak(pad.ch, 'ru')
                haptics.impact('light')
              }}
              className={cn(
                'h-12 cursor-pointer rounded-2xl border-2 font-display text-[19px] font-extrabold transition-[transform,background-color,border-color] duration-150',
                picked && pad.sonor
                  ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.16)] text-[#29cc57] -translate-y-0.5'
                  : picked
                    ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.14)] text-pprimary -translate-y-0.5'
                    : 'border-pline bg-pcard text-pfg shadow-[0_2px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
              )}
            >
              {pad.ch}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/**
 * 2) ШИПЯЩИЕ И СВИСТЯЩИЕ (Block 1, Section 5):
 * Havo oqimi spektri — shipillovchi (Ж, Ш, Ч, Щ) issiq sariq yumshoq to'lqin vs hushtakli (С, З, Ц) ko'k tezkor to'lqin.
 */
function ShipyashieAirflowMotion({ isRu }: { isRu: boolean }) {
  const [group, setGroup] = useState<'hiss' | 'whistle'>('hiss')
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setPhase((p) => (p + 1) % 360), 42)
    return () => window.clearInterval(id)
  }, [])

  const isHiss = group === 'hiss'
  const letters = isHiss ? ['Ж', 'Ш', 'Ч', 'Щ'] : ['С', 'З', 'Ц']
  const pts: string[] = []
  for (let i = 0; i <= 54; i++) {
    const x = 10 + (i / 54) * 280
    const freq = isHiss ? 3.2 : 8.5
    const amp = isHiss ? 18 : 13
    const t = (i / 54) * Math.PI * freq + (phase * Math.PI) / 14
    const y = 38 + Math.sin(t) * amp
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
  }

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-2">
      <div className="inline-flex rounded-full bg-psurface p-1">
        <button
          type="button"
          onClick={() => {
            setGroup('hiss')
            speak('ш', 'ru')
            haptics.impact('light')
          }}
          className={cn(
            'cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold transition-colors',
            isHiss ? 'bg-[#f6b31f] text-[#141414]' : 'text-pmuted',
          )}
        >
          {isRu ? 'Шипящие (4)' : 'Shipillovchi (4)'}
        </button>
        <button
          type="button"
          onClick={() => {
            setGroup('whistle')
            speak('с', 'ru')
            haptics.impact('light')
          }}
          className={cn(
            'cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold transition-colors',
            !isHiss ? 'bg-pprimary text-white' : 'text-pmuted',
          )}
        >
          {isRu ? 'Свистящие (3)' : 'Hushtakli (3)'}
        </button>
      </div>

      <svg viewBox="0 0 300 76" className="h-[70px] w-full max-w-[320px]" aria-hidden="true">
        <line x1="10" y1="38" x2="290" y2="38" stroke="var(--p-line)" strokeWidth="1.5" strokeDasharray="4 6" />
        <path
          d={pts.join(' ')}
          fill="none"
          stroke={isHiss ? '#f6b31f' : '#3557ff'}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex items-center justify-center gap-2.5">
        {letters.map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => {
              speak(ch, 'ru')
              haptics.impact('light')
            }}
            className={cn(
              'grid size-13 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[21px] font-extrabold transition-transform active:scale-95',
              isHiss
                ? 'border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.15)] text-[#f6b31f]'
                : 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.15)] text-pprimary',
            )}
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * 3) Ь И Ъ (Block 1, Section 6):
 * Yumshatish (МЕЛ → МЕЛЬ) va ajratish (СЕЛ → СЪЕЛ) jonli morfing animatsiyasi.
 */
function SignsMorphMotion({ isRu }: { isRu: boolean }) {
  const [mode, setMode] = useState<'soft' | 'hard'>('soft')
  const [applied, setApplied] = useState(true)

  const word = mode === 'soft' ? (applied ? 'МЕЛЬ' : 'МЕЛ') : (applied ? 'СЪЕЛ' : 'СЕЛ')
  const hint = mode === 'soft'
    ? (applied ? (isRu ? 'Л звучит мягко [л’]' : 'Л yumshoq eshitiladi [л’]') : (isRu ? 'Л звучит твёрдо [л]' : 'Л qattiq eshitiladi [л]'))
    : (applied ? (isRu ? 'Ъ разделяет: [с | йэл]' : 'Ъ ajratadi: [с | йэл]') : (isRu ? 'Слитно: [с’эл]' : 'Qo‘shilib o‘qiladi: [с’эл]'))

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-2">
      <div className="inline-flex rounded-full bg-psurface p-1">
        <button
          type="button"
          onClick={() => { setMode('soft'); setApplied(true); speak('мель', 'ru'); haptics.impact('light') }}
          className={cn(
            'cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-extrabold transition-colors',
            mode === 'soft' ? 'bg-[#29cc57] text-white' : 'text-pmuted',
          )}
        >
          Ь · {isRu ? 'Мягкость' : 'Yumshatish'}
        </button>
        <button
          type="button"
          onClick={() => { setMode('hard'); setApplied(true); speak('съел', 'ru'); haptics.impact('light') }}
          className={cn(
            'cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-extrabold transition-colors',
            mode === 'hard' ? 'bg-pprimary text-white' : 'text-pmuted',
          )}
        >
          Ъ · {isRu ? 'Разделение' : 'Ajratish'}
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          const next = !applied
          setApplied(next)
          const nextWord = mode === 'soft' ? (next ? 'мель' : 'мел') : (next ? 'съел' : 'сел')
          speak(nextWord, 'ru')
          haptics.impact('light')
        }}
        className="flex cursor-pointer items-center gap-2 py-2"
      >
        {word.split('').map((ch, idx) => {
          const isSign = ch === 'Ь' || ch === 'Ъ'
          return (
            <span
              key={`${word}-${idx}`}
              className={cn(
                'grid h-14 w-12 place-items-center rounded-2xl border-2 font-display text-[22px] font-extrabold transition-[transform,background-color,border-color] duration-200',
                isSign
                  ? mode === 'soft'
                    ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.18)] text-[#29cc57] scale-105'
                    : 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.18)] text-pprimary scale-105'
                  : 'border-pline bg-pcard text-pfg',
              )}
            >
              {ch}
            </span>
          )
        })}
      </button>

      <p className="text-[13px] font-bold text-pmuted">
        {hint} · {isRu ? 'Нажмите на слово' : 'So‘zni bosing'}
      </p>
    </div>
  )
}

/**
 * 4) БУКВЫ Е, Ё, Ю, Я (Block 1, Section 7):
 * 1 harf → 2 tovushga ajralish animatsiyasi.
 */
function IotatedSplitMotion({ isRu }: { isRu: boolean }) {
  const items = [
    { letter: 'Е', vowel: 'Э', example: 'ель' },
    { letter: 'Ё', vowel: 'О', example: 'ёж' },
    { letter: 'Ю', vowel: 'У', example: 'юг' },
    { letter: 'Я', vowel: 'А', example: 'яблоко' },
  ] as const
  const [picked, setPicked] = useState(0)
  const item = items[picked]

  return (
    <div className="mb-5 flex flex-col items-center gap-4 py-2">
      <div className="flex items-center gap-3">
        <span className="grid size-14 place-items-center rounded-2xl border-2 border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] font-display text-[24px] font-extrabold text-pprimary">
          {item.letter}
        </span>
        <span className="text-[20px] font-black text-pmuted">→</span>
        <span className="grid h-14 min-w-14 place-items-center rounded-2xl border-2 border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.14)] px-3 font-display text-[20px] font-extrabold text-[#29cc57]">
          [Й’]
        </span>
        <span className="text-[18px] font-black text-pmuted">+</span>
        <span className="grid h-14 min-w-14 place-items-center rounded-2xl border-2 border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.14)] px-3 font-display text-[20px] font-extrabold text-[#f6b31f]">
          [{item.vowel}]
        </span>
      </div>

      <div className="grid w-full max-w-[280px] grid-cols-4 gap-2">
        {items.map((it, idx) => (
          <button
            key={it.letter}
            type="button"
            onClick={() => {
              setPicked(idx)
              speak(it.example, 'ru')
              haptics.impact('light')
            }}
            className={cn(
              'h-12 cursor-pointer rounded-2xl border-2 font-display text-[19px] font-extrabold transition-[transform,border-color,background-color]',
              picked === idx
                ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary -translate-y-0.5'
                : 'border-pline bg-pcard text-pfg shadow-[0_2px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
            )}
          >
            {it.letter}
          </button>
        ))}
      </div>

      <p className="text-[13px] font-bold text-pmuted">
        {isRu ? `Пример: «${item.example}»` : `Misol: «${item.example}»`}
      </p>
    </div>
  )
}

/**
 * 5) УДАРЕНИЕ (Block 1, Section 9):
 * Urg'u ko'chganda ma'no o'zgarishi animatsiyasi (ЗА́МОК ↔ ЗАМО́К).
 */
function StressJumpMotion({ isRu }: { isRu: boolean }) {
  const [stressIdx, setStressIdx] = useState<0 | 1>(0)
  const syllables = ['ЗА', 'МОК'] as const
  const meaning = stressIdx === 0
    ? (isRu ? 'ЗА́МОК — крепость (qasr)' : 'ЗА́МОК — qasr / saroy')
    : (isRu ? 'ЗАМО́К — дверной замок (qulf)' : 'ЗАМО́К — eshik qulfi')

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-2">
      <div className="flex items-end gap-3 pt-2">
        {syllables.map((syl, idx) => {
          const active = stressIdx === idx
          return (
            <button
              key={syl}
              type="button"
              onClick={() => {
                setStressIdx(idx as 0 | 1)
                speak(idx === 0 ? 'замок, крепость' : 'замок, дверной', 'ru')
                haptics.impact('light')
              }}
              className={cn(
                'relative cursor-pointer rounded-2xl border-2 px-5 py-3 font-display text-[22px] font-extrabold transition-[transform,border-color,background-color] duration-200',
                active
                  ? 'border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.16)] text-[#f6b31f] -translate-y-2 shadow-[0_6px_0_rgb(var(--p-warning-rgb)/0.35)]'
                  : 'border-pline bg-pcard text-pfg',
              )}
            >
              {active && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[14px] font-black text-[#f6b31f]">
                  ´
                </span>
              )}
              {syl}
            </button>
          )
        })}
      </div>

      <p className="text-[13.5px] font-extrabold text-pfg">{meaning}</p>
    </div>
  )
}

/**
 * Mavzuga aniq mos keladigan Brilliant uslubidagi interaktiv motion blok.
 * Faqat BlockReader nazariya bosqichi ichida ko'rsatiladi — TopicCheck, LessonRunner va Endstate'ga umuman tegmaydi.
 */
export function LessonMotionVisual({ blockId, sectionIndex, isRu }: LessonMotionVisualProps) {
  if (blockId === 1 && sectionIndex === 4) return <SonornyeWaveMotion isRu={isRu} />
  if (blockId === 1 && sectionIndex === 5) return <ShipyashieAirflowMotion isRu={isRu} />
  if (blockId === 1 && sectionIndex === 6) return <SignsMorphMotion isRu={isRu} />
  if (blockId === 1 && sectionIndex === 7) return <IotatedSplitMotion isRu={isRu} />
  if (blockId === 1 && sectionIndex === 9) return <StressJumpMotion isRu={isRu} />
  return null
}
