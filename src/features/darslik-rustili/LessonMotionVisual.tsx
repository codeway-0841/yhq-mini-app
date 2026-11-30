import { useEffect, useState } from 'react'
import { Volume2 } from 'lucide-react'
import { cn } from '../../shared/lib/cn'
import { speak } from '../../shared/lib/speech'
import { haptics } from '../../platform/haptics'

interface LessonMotionVisualProps {
  blockId: number
  sectionIndex: number
  stepIndex?: number
  isRu: boolean
}

export function hasLessonMotionVisual(blockId: number, sectionIndex: number): boolean {
  return blockId === 1 && sectionIndex >= 0 && sectionIndex <= 11
}

/** 0) ЗВУКИ И БУКВЫ: Brilliant-style 3D 2-Pan Physical Balance Scale */
function SoundsVsLettersScale({ isRu }: { isRu: boolean }) {
  const words = [
    { word: 'ДОМ', letters: ['Д', 'О', 'М'], sounds: ['д', 'о', 'м'], noteUz: '3 harf = 3 tovush (muvozanat)', noteRu: '3 буквы = 3 звука (равновесие)' },
    { word: 'ЁЖ', letters: ['Ё', 'Ж'], sounds: ['й’', 'о', 'ш'], noteUz: '2 harf < 3 tovush (Ё = й’+о)', noteRu: '2 буквы < 3 звука (Ё = й’+о)' },
    { word: 'ДЕНЬ', letters: ['Д', 'Е', 'Н', 'Ь'], sounds: ['д’', 'э', 'н’'], noteUz: '4 harf > 3 tovush (Ь tovush bermaydi)', noteRu: '4 буквы > 3 звука (Ь без звука)' },
  ] as const
  const [idx, setIdx] = useState(1)
  const item = words[idx]
  const diff = item.sounds.length - item.letters.length
  const tiltDeg = diff > 0 ? 11 : diff < 0 ? -11 : 0

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-1">
      <svg viewBox="0 0 340 190" className="h-[188px] w-full max-w-[350px]" aria-hidden="true">
        <defs>
          <linearGradient id="scaleBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6584ff" />
            <stop offset="100%" stopColor="#2f49ec" />
          </linearGradient>
          <linearGradient id="scaleGreen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4be374" />
            <stop offset="100%" stopColor="#1fa645" />
          </linearGradient>
        </defs>

        {/* Base pedestal */}
        <path d="M116 172 Q170 158 224 172 L232 182 Q170 186 108 182 Z" fill="url(#scaleBlue)" />
        <rect x="163" y="76" width="14" height="94" rx="7" fill="url(#scaleBlue)" />
        <circle cx="170" cy="74" r="11" fill="#89a2ff" stroke="#2f49ec" strokeWidth="3" />

        {/* Tilting beam */}
        <g
          style={{
            transform: `rotate(${tiltDeg}deg)`,
            transformOrigin: '170px 74px',
            transition: 'transform 450ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <rect x="52" y="69" width="236" height="10" rx="5" fill="url(#scaleBlue)" />

          {/* Left Pan — Letters */}
          <line x1="78" y1="79" x2="78" y2="122" stroke="#6584ff" strokeWidth="3.5" />
          <path d="M26 122 Q78 140 130 122 Z" fill="url(#scaleBlue)" />
          {item.letters.map((ch, i) => {
            const n = item.letters.length
            const x = 78 - ((n - 1) * 23) / 2 + i * 23
            return (
              <g key={`${item.word}-l-${i}`}>
                <rect x={x - 10.5} y="95" width="21" height="25" rx="6" fill="#2c3760" stroke="#7c96ff" strokeWidth="2.2" />
                <text x={x} y="112" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="900">{ch}</text>
              </g>
            )
          })}

          {/* Right Pan — Sounds */}
          <line x1="262" y1="79" x2="262" y2="122" stroke="#4be374" strokeWidth="3.5" />
          <path d="M210 122 Q262 140 314 122 Z" fill="url(#scaleGreen)" />
          {item.sounds.map((s, i) => {
            const n = item.sounds.length
            const x = 262 - ((n - 1) * 27) / 2 + i * 27
            return (
              <g key={`${item.word}-s-${i}`}>
                <circle cx={x} cy="106" r="13" fill="#133d21" stroke="#4be374" strokeWidth="2.4" />
                <text x={x} y="111" textAnchor="middle" fill="#8dffad" fontSize="11.5" fontWeight="900">{s}</text>
              </g>
            )
          })}
        </g>

        <text x="78" y="182" textAnchor="middle" fill="#8fa3e8" fontSize="11.5" fontWeight="900">
          {isRu ? `БУКВЫ: ${item.letters.length}` : `HARF: ${item.letters.length}`}
        </text>
        <text x="262" y="182" textAnchor="middle" fill="#4be374" fontSize="11.5" fontWeight="900">
          {isRu ? `ЗВУКИ: ${item.sounds.length}` : `TOVUSH: ${item.sounds.length}`}
        </text>
      </svg>

      <div className="inline-flex rounded-full bg-psurface p-1">
        {words.map((w, i) => (
          <button
            key={w.word}
            type="button"
            onClick={() => { setIdx(i); speak(w.word, 'ru'); haptics.impact('light') }}
            className={cn(
              'cursor-pointer rounded-full px-4 py-1.5 text-[13.5px] font-extrabold transition-colors',
              idx === i ? 'bg-pprimary text-white' : 'text-pmuted',
            )}
          >
            {w.word}
          </button>
        ))}
      </div>

      <p className="text-center text-[13.5px] font-bold text-pmuted">{isRu ? item.noteRu : item.noteUz}</p>
    </div>
  )
}

/** 1) ГЛАСНЫЕ И СОГЛАСНЫЕ: 3D Cutaway Wind Tunnel & Animated Valve Gate */
function VocalWindTunnel({ isRu }: { isRu: boolean }) {
  const [kind, setKind] = useState<'vowel' | 'consonant'>('vowel')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => (t + 1) % 60), 40)
    return () => window.clearInterval(id)
  }, [])

  const isVowel = kind === 'vowel'
  const letters = isVowel ? ['А', 'О', 'У', 'И', 'Э', 'Ы'] : ['Б', 'Т', 'С', 'К', 'Р']

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-1">
      <svg viewBox="0 0 340 140" className="h-[144px] w-full max-w-[350px]" aria-hidden="true">
        <defs>
          <linearGradient id="tunnelBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e222b" />
            <stop offset="100%" stopColor="#14171d" />
          </linearGradient>
        </defs>

        <rect x="14" y="28" width="312" height="92" rx="44" fill="url(#tunnelBg)" stroke="var(--p-line)" strokeWidth="2.5" />

        {/* Status badge */}
        <rect x="210" y="8" width="104" height="26" rx="13" fill={isVowel ? '#e86ed0' : '#f6b31f'} />
        <text x="262" y="25" textAnchor="middle" fill="#141414" fontSize="11.5" fontWeight="900">
          {isVowel ? (isRu ? '0% преград' : '0% to‘siq') : (isRu ? 'Преграда!' : 'To‘siq!')}
        </text>

        {/* Mechanical Valve Gates */}
        <rect
          x="156"
          y={isVowel ? 20 : 30}
          width="28"
          height={isVowel ? 10 : 34}
          rx="8"
          fill="#f6b31f"
          style={{ transition: 'all 300ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        />
        <rect
          x="156"
          y={isVowel ? 118 : 84}
          width="28"
          height={isVowel ? 10 : 34}
          rx="8"
          fill="#f6b31f"
          style={{ transition: 'all 300ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        />

        {/* Animated Air Particles */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = ((tick * 4.8 + i * 50) % 284) + 28
          const squeezed = !isVowel && x > 140 && x < 198
          const offset = (i % 3 - 1) * (squeezed ? 4 : 18)
          const y = 74 + offset + (squeezed ? Math.sin(tick + i) * 3 : 0)
          return <circle key={i} cx={x} cy={y} r={isVowel ? 7.5 : 5.5} fill={isVowel ? '#e86ed0' : '#6584ff'} />
        })}
      </svg>

      <div className="inline-flex rounded-full bg-psurface p-1">
        <button
          type="button"
          onClick={() => { setKind('vowel'); speak('а', 'ru'); haptics.impact('light') }}
          className={cn('cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-extrabold transition-colors', isVowel ? 'bg-[#e86ed0] text-[#141414]' : 'text-pmuted')}
        >
          {isRu ? 'Гласные' : 'Unlilar'}
        </button>
        <button
          type="button"
          onClick={() => { setKind('consonant'); speak('т', 'ru'); haptics.impact('light') }}
          className={cn('cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-extrabold transition-colors', !isVowel ? 'bg-pprimary text-white' : 'text-pmuted')}
        >
          {isRu ? 'Согласные' : 'Undoshlar'}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {letters.map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => { speak(ch, 'ru'); haptics.impact('light') }}
            className={cn(
              'grid size-12 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[18px] font-extrabold transition-transform active:scale-95',
              isVowel ? 'border-[#e86ed0] bg-[rgb(var(--p-primary-rgb)/0.1)] text-[#e86ed0]' : 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.14)] text-pprimary',
            )}
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  )
}

/** 2) ТВЁРДЫЕ И МЯГКИЕ: 3D Iron Weight vs Emerald Cloud Cushion Morph */
function HardVsSoftCushion({ isRu }: { isRu: boolean }) {
  const pairs = [
    { hard: 'МАТ', soft: 'МЯТЬ', soundHard: '[м]', soundSoft: '[м’]' },
    { hard: 'ЛУК', soft: 'ЛЮК', soundHard: '[л]', soundSoft: '[л’]' },
    { hard: 'НОС', soft: 'НЁС', soundHard: '[н]', soundSoft: '[н’]' },
  ] as const
  const [pairIdx, setPairIdx] = useState(0)
  const [isSoft, setIsSoft] = useState(false)
  const pair = pairs[pairIdx]

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-1">
      <button
        type="button"
        onClick={() => {
          const next = !isSoft
          setIsSoft(next)
          speak(next ? pair.soft : pair.hard, 'ru')
          haptics.impact(next ? 'light' : 'medium')
        }}
        className="cursor-pointer"
      >
        <svg viewBox="0 0 320 148" className="h-[146px] w-[320px]" aria-hidden="true">
          {isSoft ? (
            <path
              d="M44 88 Q160 58 276 88 Q290 120 264 130 Q160 142 56 130 Q30 120 44 88 Z"
              fill="#123d22"
              stroke="#29cc57"
              strokeWidth="3.5"
            />
          ) : (
            <polygon
              points="56,82 264,82 284,132 36,132"
              fill="#2c3556"
              stroke="#6584ff"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          )}
          <text x="160" y={isSoft ? 66 : 62} textAnchor="middle" fill="#ffffff" fontSize="38" fontWeight="900">
            {isSoft ? pair.soft : pair.hard}
          </text>
          <text x="160" y="114" textAnchor="middle" fill={isSoft ? '#7dff9f' : '#9bb0ff'} fontSize="15.5" fontWeight="800">
            {isSoft ? `${pair.soundSoft} · ${isRu ? 'мягкий' : 'yumshoq'}` : `${pair.soundHard} · ${isRu ? 'твёрдый' : 'qattiq'}`}
          </text>
        </svg>
      </button>

      <div className="flex items-center gap-2">
        {pairs.map((p, i) => (
          <button
            key={p.hard}
            type="button"
            onClick={() => { setPairIdx(i); setIsSoft(false); speak(p.hard, 'ru'); haptics.impact('light') }}
            className={cn('cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold transition-colors', pairIdx === i ? 'bg-pprimary text-white' : 'bg-psurface text-pmuted')}
          >
            {p.hard} ↔ {p.soft}
          </button>
        ))}
      </div>
    </div>
  )
}

/** 3) ЗВОНКИЕ И ГЛУХИЕ: 3D Acoustic Tuning Fork + Concentric Resonance Rings */
function TuningForkMotion({ isRu }: { isRu: boolean }) {
  const pairs = [
    ['Б', 'П'],
    ['В', 'Ф'],
    ['Г', 'К'],
    ['Д', 'Т'],
    ['Ж', 'Ш'],
    ['З', 'С'],
  ] as const
  const [idx, setIdx] = useState(0)
  const [side, setSide] = useState<'voiced' | 'voiceless'>('voiced')
  const [pulse, setPulse] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setPulse((p) => (p + 1) % 30), 65)
    return () => window.clearInterval(id)
  }, [])

  const [v, u] = pairs[idx]
  const isVoiced = side === 'voiced'
  const r1 = 26 + (pulse % 15) * 2.5
  const op1 = Math.max(0.1, 1 - (pulse % 15) / 15)

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-1">
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => { setSide('voiced'); speak(v, 'ru'); haptics.impact('medium') }}
          className={cn(
            'grid size-16 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[26px] font-extrabold transition-transform',
            isVoiced ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.16)] text-[#29cc57] scale-105' : 'border-pline bg-pcard text-pmuted',
          )}
        >
          {v}
        </button>

        <svg viewBox="0 0 130 130" className="size-[128px]" aria-hidden="true">
          {isVoiced && (
            <>
              <circle cx="65" cy="48" r={r1} fill="none" stroke="#29cc57" strokeWidth="3" opacity={op1} />
              <circle cx="65" cy="48" r={Math.max(14, r1 - 14)} fill="none" stroke="#29cc57" strokeWidth="2.2" opacity={op1 * 0.7} />
            </>
          )}
          <path
            d="M48 20 L48 62 Q48 80 65 80 Q82 80 82 62 L82 20 M65 80 L65 114"
            fill="none"
            stroke={isVoiced ? '#29cc57' : '#7b7d85'}
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="65" cy="114" r="6" fill={isVoiced ? '#29cc57' : '#7b7d85'} />
        </svg>

        <button
          type="button"
          onClick={() => { setSide('voiceless'); speak(u, 'ru'); haptics.impact('light') }}
          className={cn(
            'grid size-16 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[26px] font-extrabold transition-transform',
            !isVoiced ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary scale-105' : 'border-pline bg-pcard text-pmuted',
          )}
        >
          {u}
        </button>
      </div>

      <p className="text-[13px] font-extrabold text-pmuted">
        {isVoiced
          ? (isRu ? 'Звонкий: связки вибрируют (голос + шум)' : 'Jarangli: ovoz paychalari tebranadi')
          : (isRu ? 'Глухой: вибрации нет (только шум)' : 'Jarangsiz: tebranish yo‘q (faqat shovqin)')}
      </p>

      <div className="grid w-full max-w-[330px] grid-cols-6 gap-1.5">
        {pairs.map(([a, b], i) => (
          <button
            key={a}
            type="button"
            onClick={() => { setIdx(i); setSide('voiced'); speak(a, 'ru'); haptics.impact('light') }}
            className={cn(
              'h-10 cursor-pointer rounded-xl border-2 text-[12.5px] font-extrabold transition-colors',
              idx === i ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.14)] text-[#29cc57]' : 'border-pline bg-pcard text-pmuted',
            )}
          >
            {a}–{b}
          </button>
        ))}
      </div>
    </div>
  )
}

/** 4) СОНОРНЫЕ СОГЛАСНЫЕ: Dark-Glass Oscilloscope (Step 0) + Word Magnetic Scanner (Step 1+) */
function SonornyeOscilloscope({ stepIndex, isRu }: { stepIndex: number; isRu: boolean }) {
  const pads = [
    { ch: 'М', sonor: true, voice: 86 },
    { ch: 'П', sonor: false, voice: 16 },
    { ch: 'Р', sonor: true, voice: 82 },
    { ch: 'К', sonor: false, voice: 14 },
    { ch: 'Л', sonor: true, voice: 88 },
  ] as const
  const [active, setActive] = useState<string>('М')
  const [phase, setPhase] = useState(0)
  const [pickedLetters, setPickedLetters] = useState<number[]>([0, 2])

  useEffect(() => {
    const id = window.setInterval(() => setPhase((p) => (p + 1) % 360), 38)
    return () => window.clearInterval(id)
  }, [])

  if (stepIndex >= 1) {
    const word = [
      { ch: 'Л', sonor: true },
      { ch: 'И', sonor: false },
      { ch: 'М', sonor: true },
      { ch: 'О', sonor: false },
      { ch: 'Н', sonor: true },
    ] as const
    return (
      <div className="mb-5 flex flex-col items-center gap-3.5 py-2">
        <p className="text-[13px] font-extrabold uppercase tracking-wider text-pmuted">
          {isRu ? 'Найдите сонорные в слове' : 'So‘zdagi sonor harflarni bosing'}
        </p>
        <div className="flex items-center justify-center gap-2.5">
          {word.map((w, i) => {
            const on = pickedLetters.includes(i)
            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  speak(w.ch, 'ru')
                  haptics.impact('light')
                  setPickedLetters((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]))
                }}
                className={cn(
                  'grid size-14 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[22px] font-extrabold transition-transform',
                  on && w.sonor
                    ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.18)] text-[#29cc57] -translate-y-1'
                    : on
                      ? 'border-pdanger bg-[rgb(var(--p-danger-rgb)/0.14)] text-pdanger'
                      : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                )}
              >
                {w.ch}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  const current = pads.find((p) => p.ch === active) ?? pads[0]
  const pts: string[] = []
  for (let i = 0; i <= 58; i++) {
    const x = 14 + (i / 58) * 292
    const t = (i / 58) * Math.PI * 4.5 + (phase * Math.PI) / 16
    const y = current.sonor
      ? 60 + Math.sin(t) * 28
      : 60 + (Math.sin(t * 3.1) * 12 + ((i % 2 === 0 ? 1 : -1) * 8))
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
  }

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-1">
      <div className="w-full max-w-[340px] overflow-hidden rounded-3xl border-2 border-pline bg-[#111317] p-3.5">
        <div className="mb-1.5 flex items-center justify-between text-[12px] font-extrabold">
          <span className={cn('inline-flex items-center gap-1.5', current.sonor ? 'text-[#29cc57]' : 'text-pmuted')}>
            <Volume2 size={14} /> {current.ch} · {current.sonor ? (isRu ? 'Сонорный' : 'Sonor') : (isRu ? 'Глухой' : 'Jarangsiz')}
          </span>
          <span className="tabular-nums text-pmuted">
            {isRu ? 'Голос' : 'Ovoz'} {current.voice}%
          </span>
        </div>

        <svg viewBox="0 0 320 120" className="h-[116px] w-full" aria-hidden="true">
          {[30, 60, 90].map((y) => (
            <line key={y} x1="10" y1={y} x2="310" y2={y} stroke="#262932" strokeWidth="1" />
          ))}
          {[80, 160, 240].map((x) => (
            <line key={x} x1={x} y1="10" x2={x} y2="110" stroke="#262932" strokeWidth="1" />
          ))}
          <path
            d={pts.join(' ')}
            fill="none"
            stroke={current.sonor ? '#29cc57' : '#8a8a93'}
            strokeWidth={current.sonor ? 4 : 2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#23262e]">
          <div
            className={cn('h-full rounded-full transition-all duration-300', current.sonor ? 'bg-[#29cc57]' : 'bg-[#8a8a93]')}
            style={{ width: `${current.voice}%` }}
          />
        </div>
      </div>

      <div className="grid w-full max-w-[340px] grid-cols-5 gap-2">
        {pads.map((pad) => {
          const picked = active === pad.ch
          return (
            <button
              key={pad.ch}
              type="button"
              onClick={() => { setActive(pad.ch); speak(pad.ch, 'ru'); haptics.impact('light') }}
              className={cn(
                'h-14 cursor-pointer rounded-2xl border-2 font-display text-[21px] font-extrabold transition-[transform,background-color,border-color]',
                picked && pad.sonor
                  ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.16)] text-[#29cc57] -translate-y-0.5'
                  : picked
                    ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.14)] text-pprimary -translate-y-0.5'
                    : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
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
 * 5) ШИПЯЩИЕ И СВИСТЯЩИЕ:
 * Step 0: Dual-Chamber 3D Magnetic Sorter (NO sine wave! Tap any of the 7 letters to dock them into Amber Шипящие or Blue Свистящие chamber!)
 * Step 1+: Interactive О vs Ё Lock Visualizer (шёпот/жёлтый vs шорох/шов)
 */
function ShipyashieChamberSorter({ stepIndex, isRu }: { stepIndex: number; isRu: boolean }) {
  const deck = [
    { ch: 'Ж', group: 'hiss' },
    { ch: 'С', group: 'whistle' },
    { ch: 'Ш', group: 'hiss' },
    { ch: 'З', group: 'whistle' },
    { ch: 'Ч', group: 'hiss' },
    { ch: 'Ц', group: 'whistle' },
    { ch: 'Щ', group: 'hiss' },
  ] as const
  const [sorted, setSorted] = useState<string[]>(['Ж', 'С'])
  const [wordIdx, setWordIdx] = useState(0)

  if (stepIndex >= 1) {
    const pairs = [
      { word: 'ШЁПОТ', letter: 'Ё', root: 'шептать', kind: 'yo' },
      { word: 'ЖЁЛТЫЙ', letter: 'Ё', root: 'желтеть', kind: 'yo' },
      { word: 'ШОРОХ', letter: 'О', root: isRu ? 'исключение' : 'istisno', kind: 'o' },
      { word: 'ШОВ', letter: 'О', root: isRu ? 'исключение' : 'istisno', kind: 'o' },
    ] as const
    const cur = pairs[wordIdx]
    return (
      <div className="mb-5 flex flex-col items-center gap-3.5 py-2">
        <div className="flex w-full max-w-[330px] items-center justify-between rounded-3xl border-2 border-pline bg-pcard px-5 py-4">
          <div>
            <p className="font-display text-[26px] font-extrabold text-pfg">{cur.word}</p>
            <p className="text-[12.5px] font-bold text-pmuted">→ {cur.root}</p>
          </div>
          <span
            className={cn(
              'grid size-14 place-items-center rounded-2xl border-2 font-display text-[26px] font-extrabold',
              cur.kind === 'yo'
                ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.16)] text-[#29cc57]'
                : 'border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.16)] text-[#f6b31f]',
            )}
          >
            {cur.letter}
          </span>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {pairs.map((p, i) => (
            <button
              key={p.word}
              type="button"
              onClick={() => { setWordIdx(i); speak(p.word, 'ru'); haptics.impact('light') }}
              className={cn('cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold transition-colors', wordIdx === i ? 'bg-pprimary text-white' : 'bg-psurface text-pmuted')}
            >
              {p.word}
            </button>
          ))}
        </div>
      </div>
    )
  }

  const hissDocked = deck.filter((d) => d.group === 'hiss' && sorted.includes(d.ch))
  const whistleDocked = deck.filter((d) => d.group === 'whistle' && sorted.includes(d.ch))

  return (
    <div className="mb-5 flex flex-col items-center gap-4 py-1">
      {/* Two 3D Illustrated Chambers */}
      <div className="grid w-full max-w-[350px] grid-cols-2 gap-3">
        {/* Amber Hissing Chamber */}
        <div className="flex min-h-[142px] flex-col items-center justify-between rounded-3xl border-2 border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.1)] p-3">
          <div className="flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-wide text-[#f6b31f]">
            <span>{isRu ? 'Шипящие' : 'Shipillovchi'}</span>
            <span className="tabular-nums">({hissDocked.length}/4)</span>
          </div>
          <div className="grid grid-cols-2 gap-2 py-1">
            {hissDocked.map((d) => (
              <span
                key={d.ch}
                className="grid size-11 place-items-center rounded-xl bg-[#f6b31f] font-display text-[19px] font-black text-[#141414] shadow-[0_3px_0_#b9810c]"
              >
                {d.ch}
              </span>
            ))}
          </div>
          <span className="text-[11px] font-bold text-pmuted">ш-ш-ш</span>
        </div>

        {/* Blue Whistling Chamber */}
        <div className="flex min-h-[142px] flex-col items-center justify-between rounded-3xl border-2 border-pprimary bg-[rgb(var(--p-primary-rgb)/0.1)] p-3">
          <div className="flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-wide text-pprimary">
            <span>{isRu ? 'Свистящие' : 'Hushtakli'}</span>
            <span className="tabular-nums">({whistleDocked.length}/3)</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 py-1">
            {whistleDocked.map((d) => (
              <span
                key={d.ch}
                className="grid size-11 place-items-center rounded-xl bg-pprimary font-display text-[19px] font-black text-white shadow-[0_3px_0_#1f37b8]"
              >
                {d.ch}
              </span>
            ))}
          </div>
          <span className="text-[11px] font-bold text-pmuted">с-с-с</span>
        </div>
      </div>

      {/* Tap-to-Sort 3D Letter Deck */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {deck.map((d) => {
          const isDocked = sorted.includes(d.ch)
          return (
            <button
              key={d.ch}
              type="button"
              onClick={() => {
                speak(d.ch, 'ru')
                haptics.impact('light')
                setSorted((prev) => (prev.includes(d.ch) ? prev.filter((c) => c !== d.ch) : [...prev, d.ch]))
              }}
              className={cn(
                'grid size-12 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[20px] font-extrabold transition-[transform,opacity,border-color,background-color]',
                isDocked
                  ? d.group === 'hiss'
                    ? 'border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.16)] text-[#f6b31f] opacity-50'
                    : 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary opacity-50'
                  : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
              )}
            >
              {d.ch}
            </button>
          )
        })}
      </div>

      <p className="text-center text-[12.5px] font-bold text-pmuted">
        {isRu ? 'Нажимайте буквы, чтобы распределить их по камерам' : 'Harflarni bosib mos kameralarga joylashtiring'}
      </p>
    </div>
  )
}

/** 6) Ь И Ъ: 3D Steel Barrier Wall (Ъ) vs Soft Emerald Cushion (Ь) */
function SignsBarrierMotion({ isRu }: { isRu: boolean }) {
  const [mode, setMode] = useState<'soft' | 'hard'>('hard')
  const [applied, setApplied] = useState(true)

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-1">
      <div className="inline-flex rounded-full bg-psurface p-1">
        <button
          type="button"
          onClick={() => { setMode('soft'); setApplied(true); speak('мель', 'ru'); haptics.impact('light') }}
          className={cn('cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-extrabold transition-colors', mode === 'soft' ? 'bg-[#29cc57] text-white' : 'text-pmuted')}
        >
          Ь · {isRu ? 'Мягкость' : 'Yumshatish'}
        </button>
        <button
          type="button"
          onClick={() => { setMode('hard'); setApplied(true); speak('съел', 'ru'); haptics.impact('light') }}
          className={cn('cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-extrabold transition-colors', mode === 'hard' ? 'bg-pprimary text-white' : 'text-pmuted')}
        >
          Ъ · {isRu ? 'Барьер' : 'To‘siq'}
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          const next = !applied
          setApplied(next)
          speak(mode === 'soft' ? (next ? 'мель' : 'мел') : (next ? 'съел' : 'сел'), 'ru')
          haptics.impact('light')
        }}
        className="cursor-pointer"
      >
        <svg viewBox="0 0 320 120" className="h-[118px] w-[320px]" aria-hidden="true">
          {mode === 'hard' ? (
            <>
              <rect x="38" y="30" width="64" height="58" rx="16" fill="#23262e" stroke="var(--p-line)" strokeWidth="2.5" />
              <text x="70" y="69" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="900">С</text>

              <g style={{ transform: `translateY(${applied ? 0 : -52}px)`, opacity: applied ? 1 : 0.15, transition: 'all 320ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
                <rect x="122" y="16" width="46" height="86" rx="12" fill="#3557ff" />
                <text x="145" y="70" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="900">Ъ</text>
              </g>

              <rect x={applied ? 188 : 118} y="30" width="96" height="58" rx="16" fill="#23262e" stroke="var(--p-line)" strokeWidth="2.5" style={{ transition: 'all 300ms ease' }} />
              <text x={applied ? 236 : 166} y="69" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="900" style={{ transition: 'all 300ms ease' }}>ЕЛ</text>
            </>
          ) : (
            <>
              <rect x="44" y="28" width="136" height="60" rx="16" fill="#23262e" stroke="var(--p-line)" strokeWidth="2.5" />
              <text x="112" y="68" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="900">МЕЛ</text>
              <g style={{ transform: `scale(${applied ? 1 : 0.4})`, transformOrigin: '226px 58px', opacity: applied ? 1 : 0.15, transition: 'all 280ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
                <rect x="196" y="28" width="62" height="60" rx="22" fill="#123d22" stroke="#29cc57" strokeWidth="3.5" />
                <text x="227" y="68" textAnchor="middle" fill="#7dff9f" fontSize="30" fontWeight="900">Ь</text>
              </g>
            </>
          )}
        </svg>
      </button>

      <p className="text-center text-[13px] font-bold text-pmuted">
        {mode === 'hard'
          ? (applied ? (isRu ? 'СЪЕЛ → [с | й’эл] (нажмите, чтобы убрать Ъ)' : 'СЪЕЛ → [с | й’эл] (Ъ ni olish uchun bosing)') : (isRu ? 'СЕЛ → [с’эл] (слитно)' : 'СЕЛ → [с’эл] (qo‘shilib o‘qiladi)'))
          : (applied ? (isRu ? 'МЕЛЬ → [м’эл’] (мягко)' : 'МЕЛЬ → [м’эл’] (yumshoq)') : (isRu ? 'МЕЛ → [м’эл] (твёрдо)' : 'МЕЛ → [м’эл] (qattiq)'))}
      </p>
    </div>
  )
}

/** 7) БУКВЫ Е, Ё, Ю, Я: Optical Crystal Prism Light Splitter */
function IotatedPrismMotion({ isRu }: { isRu: boolean }) {
  const items = [
    { letter: 'Е', vowel: 'Э', example: 'ель' },
    { letter: 'Ё', vowel: 'О', example: 'ёж' },
    { letter: 'Ю', vowel: 'У', example: 'юг' },
    { letter: 'Я', vowel: 'А', example: 'яблоко' },
  ] as const
  const [picked, setPicked] = useState(0)
  const item = items[picked]

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-1">
      <svg viewBox="0 0 340 136" className="h-[134px] w-full max-w-[350px]" aria-hidden="true">
        <line x1="68" y1="68" x2="142" y2="68" stroke="#6584ff" strokeWidth="6" strokeLinecap="round" />
        <line x1="190" y1="58" x2="262" y2="34" stroke="#29cc57" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="190" y1="78" x2="262" y2="102" stroke="#f6b31f" strokeWidth="5.5" strokeLinecap="round" />

        <polygon points="166,22 214,112 118,112" fill="#1e2438" stroke="#6584ff" strokeWidth="3.5" strokeLinejoin="round" />

        <rect x="16" y="42" width="52" height="52" rx="16" fill="#3557ff" />
        <text x="42" y="77" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="900">{item.letter}</text>

        <rect x="260" y="14" width="64" height="40" rx="14" fill="#123d22" stroke="#29cc57" strokeWidth="2.8" />
        <text x="292" y="40" textAnchor="middle" fill="#7dff9f" fontSize="18" fontWeight="900">[Й’]</text>

        <rect x="260" y="82" width="64" height="40" rx="14" fill="#3d2c0e" stroke="#f6b31f" strokeWidth="2.8" />
        <text x="292" y="108" textAnchor="middle" fill="#ffd166" fontSize="18" fontWeight="900">[{item.vowel}]</text>
      </svg>

      <div className="grid w-full max-w-[300px] grid-cols-4 gap-2.5">
        {items.map((it, idx) => (
          <button
            key={it.letter}
            type="button"
            onClick={() => { setPicked(idx); speak(it.example, 'ru'); haptics.impact('light') }}
            className={cn(
              'h-12 cursor-pointer rounded-2xl border-2 font-display text-[20px] font-extrabold transition-[transform,border-color,background-color]',
              picked === idx ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary -translate-y-0.5' : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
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

/** 8) СЛОГ: Syllable Beat Divider */
function SyllableBeatMotion({ isRu }: { isRu: boolean }) {
  const words = [
    { full: 'ШКОЛА', parts: ['ШКО', 'ЛА'] },
    { full: 'МАШИНА', parts: ['МА', 'ШИ', 'НА'] },
    { full: 'ТЕЛЕФОН', parts: ['ТЕ', 'ЛЕ', 'ФОН'] },
  ] as const
  const [idx, setIdx] = useState(1)
  const [activePart, setActivePart] = useState<number | null>(null)
  const item = words[idx]

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-2">
      <div className="inline-flex rounded-full bg-psurface p-1">
        {words.map((w, i) => (
          <button
            key={w.full}
            type="button"
            onClick={() => { setIdx(i); setActivePart(null); speak(w.full, 'ru'); haptics.impact('light') }}
            className={cn('cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold transition-colors', idx === i ? 'bg-pprimary text-white' : 'text-pmuted')}
          >
            {w.full}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3 py-2">
        {item.parts.map((part, pIdx) => (
          <button
            key={`${item.full}-${pIdx}`}
            type="button"
            onClick={() => { setActivePart(pIdx); speak(part, 'ru'); haptics.impact('light') }}
            className={cn(
              'cursor-pointer rounded-2xl border-2 px-4 py-3 font-display text-[22px] font-extrabold transition-[transform,border-color,background-color]',
              activePart === pIdx ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.16)] text-[#29cc57] -translate-y-1.5' : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
            )}
          >
            {part}
          </button>
        ))}
      </div>

      <p className="text-[13px] font-bold text-pmuted">
        {isRu ? `${item.parts.length} гласных = ${item.parts.length} слога` : `${item.parts.length} ta unli = ${item.parts.length} ta bo‘g‘in`}
      </p>
    </div>
  )
}

/** 9) УДАРЕНИЕ: Pitch-Mountain Curve & Rolling Golden Orb */
function StressMountainMotion({ isRu }: { isRu: boolean }) {
  const [stressIdx, setStressIdx] = useState<0 | 1>(0)
  const curve = stressIdx === 0
    ? 'M20 104 Q96 14 160 80 Q228 112 300 104'
    : 'M20 104 Q92 112 160 80 Q224 14 300 104'
  const orbX = stressIdx === 0 ? 96 : 224

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-1">
      <svg viewBox="0 0 320 132" className="h-[130px] w-full max-w-[330px]" aria-hidden="true">
        <path d={curve} fill="none" stroke="#f6b31f" strokeWidth="5" strokeLinecap="round" />
        <circle
          cx={orbX}
          cy="40"
          r="14"
          fill="#f6b31f"
          style={{ transition: 'all 360ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        />
        <text x="96" y="124" textAnchor="middle" fill={stressIdx === 0 ? '#f6b31f' : '#8a8a93'} fontSize="20" fontWeight="900">ЗА</text>
        <text x="224" y="124" textAnchor="middle" fill={stressIdx === 1 ? '#f6b31f' : '#8a8a93'} fontSize="20" fontWeight="900">МОК</text>
      </svg>

      <div className="inline-flex rounded-full bg-psurface p-1">
        <button
          type="button"
          onClick={() => { setStressIdx(0); speak('замок, крепость', 'ru'); haptics.impact('light') }}
          className={cn('cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-extrabold transition-colors', stressIdx === 0 ? 'bg-[#f6b31f] text-[#141414]' : 'text-pmuted')}
        >
          ЗА́МОК · {isRu ? 'крепость' : 'qasr'}
        </button>
        <button
          type="button"
          onClick={() => { setStressIdx(1); speak('замок, дверной', 'ru'); haptics.impact('light') }}
          className={cn('cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-extrabold transition-colors', stressIdx === 1 ? 'bg-[#f6b31f] text-[#141414]' : 'text-pmuted')}
        >
          ЗАМО́К · {isRu ? 'дверной' : 'qulf'}
        </button>
      </div>
    </div>
  )
}

/** 10) ФОНЕТИЧЕСКИЙ РАЗБОР: X-Ray Word Scanner («ёлка») */
function PhoneticScannerMotion({ isRu }: { isRu: boolean }) {
  const slots = [
    { ch: 'Ё', sound: '[й’] + [о]', uz: '2 ta tovush: yumshoq sonor + urg‘uli unli', ru: '2 звука: мягкий сонорный + ударный гласный' },
    { ch: 'Л', sound: '[л]', uz: 'Sonor, doim jarangli, qattiq', ru: 'Сонорный, звонкий непарный, твёрдый' },
    { ch: 'К', sound: '[к]', uz: 'Jarangsiz juftli, qattiq', ru: 'Глухой парный, твёрдый' },
    { ch: 'А', sound: '[а]', uz: 'Urg‘usiz unli tovush', ru: 'Гласный, безударный' },
  ] as const
  const [picked, setPicked] = useState(0)
  const cur = slots[picked]

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-1">
      <div className="flex items-center gap-2.5">
        {slots.map((s, i) => (
          <button
            key={s.ch}
            type="button"
            onClick={() => { setPicked(i); speak(s.ch, 'ru'); haptics.impact('light') }}
            className={cn(
              'grid size-14 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[23px] font-extrabold transition-transform',
              picked === i ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary -translate-y-1' : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
            )}
          >
            {s.ch}
          </button>
        ))}
      </div>

      <div className="flex w-full max-w-[330px] flex-col items-center gap-1 rounded-2xl border-2 border-pline bg-psurface px-4 py-3 text-center">
        <span className="font-display text-[18px] font-extrabold text-[#29cc57]">{cur.sound}</span>
        <span className="text-[13px] font-bold text-pmuted">{isRu ? cur.ru : cur.uz}</span>
      </div>
    </div>
  )
}

/** 11) ОРФОЭПИЧЕСКИЕ НОРМЫ: Correct Stress Spotlight */
function OrthoepySpotlightMotion({ isRu }: { isRu: boolean }) {
  const items = [
    { word: 'звони́т', parts: ['зво', 'ни́т'], stress: 1 },
    { word: 'то́рты', parts: ['то́р', 'ты'], stress: 0 },
    { word: 'катало́г', parts: ['ка', 'та', 'ло́г'], stress: 2 },
    { word: 'краси́вее', parts: ['кра', 'си́', 'вее'], stress: 1 },
  ] as const
  const [idx, setIdx] = useState(0)
  const item = items[idx]

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-2">
      <div className="flex items-center gap-2.5 py-1">
        {item.parts.map((part, pIdx) => {
          const isStressed = pIdx === item.stress
          return (
            <span
              key={`${item.word}-${pIdx}`}
              className={cn(
                'rounded-2xl border-2 px-4 py-2.5 font-display text-[22px] font-extrabold transition-transform',
                isStressed ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.16)] text-[#29cc57] -translate-y-1.5' : 'border-pline bg-pcard text-pfg',
              )}
            >
              {part}
            </span>
          )
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {items.map((it, i) => (
          <button
            key={it.word}
            type="button"
            onClick={() => { setIdx(i); speak(it.word, 'ru'); haptics.impact('light') }}
            className={cn('cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold transition-colors', idx === i ? 'bg-[#29cc57] text-white' : 'bg-psurface text-pmuted')}
          >
            {it.word}
          </button>
        ))}
      </div>

      <p className="text-[13px] font-bold text-pmuted">
        {isRu ? 'Нажмите слово, чтобы услышать норму' : 'To‘g‘ri talaffuzni eshitish uchun so‘zni bosing'}
      </p>
    </div>
  )
}

export function LessonMotionVisual({ blockId, sectionIndex, stepIndex = 0, isRu }: LessonMotionVisualProps) {
  if (blockId !== 1) return null
  switch (sectionIndex) {
    case 0: return <SoundsVsLettersScale isRu={isRu} />
    case 1: return <VocalWindTunnel isRu={isRu} />
    case 2: return <HardVsSoftCushion isRu={isRu} />
    case 3: return <TuningForkMotion isRu={isRu} />
    case 4: return <SonornyeOscilloscope stepIndex={stepIndex} isRu={isRu} />
    case 5: return <ShipyashieChamberSorter stepIndex={stepIndex} isRu={isRu} />
    case 6: return <SignsBarrierMotion isRu={isRu} />
    case 7: return <IotatedPrismMotion isRu={isRu} />
    case 8: return <SyllableBeatMotion isRu={isRu} />
    case 9: return <StressMountainMotion isRu={isRu} />
    case 10: return <PhoneticScannerMotion isRu={isRu} />
    case 11: return <OrthoepySpotlightMotion isRu={isRu} />
    default: return null
  }
}
