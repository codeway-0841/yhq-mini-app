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

/** 0) ЗВУКИ И БУКВЫ: Brilliant-style 2-Pan Physical Balance Scale (Буквы vs Звуки) */
function SoundsVsLettersScale({ isRu }: { isRu: boolean }) {
  const words = [
    { word: 'ДОМ', letters: ['Д', 'О', 'М'], sounds: ['д', 'о', 'м'], noteUz: '3 harf = 3 tovush (muvozanat)', noteRu: '3 буквы = 3 звука (равновесие)' },
    { word: 'ЁЖ', letters: ['Ё', 'Ж'], sounds: ['й’', 'о', 'ш'], noteUz: '2 harf < 3 tovush (Ё = й’+о)', noteRu: '2 буквы < 3 звука (Ё = й’+о)' },
    { word: 'ДЕНЬ', letters: ['Д', 'Е', 'Н', 'Ь'], sounds: ['д’', 'э', 'н’'], noteUz: '4 harf > 3 tovush (Ь tovush bermaydi)', noteRu: '4 буквы > 3 звука (Ь без звука)' },
  ] as const
  const [idx, setIdx] = useState(1)
  const item = words[idx]
  const diff = item.sounds.length - item.letters.length
  const tiltDeg = diff > 0 ? 10 : diff < 0 ? -10 : 0

  return (
    <div className="mb-5 flex flex-col items-center gap-3 py-1">
      <svg viewBox="0 0 320 154" className="h-[146px] w-full max-w-[330px]" aria-hidden="true">
        {/* Stand & Fulcrum */}
        <rect x="122" y="136" width="76" height="10" rx="5" fill="#3557ff" />
        <rect x="155" y="72" width="10" height="66" rx="4" fill="#3557ff" />
        <circle cx="160" cy="70" r="8" fill="#5e7bff" />

        {/* Tilting Beam + Pans */}
        <g
          style={{
            transform: `rotate(${tiltDeg}deg)`,
            transformOrigin: '160px 70px',
            transition: 'transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <rect x="52" y="66" width="216" height="8" rx="4" fill="#5e7bff" />

          {/* Left pan: Letters (Blue square blocks) */}
          <line x1="74" y1="74" x2="74" y2="104" stroke="#5e7bff" strokeWidth="3" />
          <path d="M32 104 Q74 118 116 104 Z" fill="#3557ff" />
          {item.letters.map((ch, i) => {
            const count = item.letters.length
            const x = 74 - ((count - 1) * 19) / 2 + i * 19
            return (
              <g key={`${item.word}-l-${i}`}>
                <rect x={x - 9} y="82" width="18" height="20" rx="4" fill="#2c3556" stroke="#5e7bff" strokeWidth="2" />
                <text x={x} y="96" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">{ch}</text>
              </g>
            )
          })}

          {/* Right pan: Sounds (Emerald glowing orbs) */}
          <line x1="246" y1="74" x2="246" y2="104" stroke="#29cc57" strokeWidth="3" />
          <path d="M204 104 Q246 118 288 104 Z" fill="#29cc57" />
          {item.sounds.map((s, i) => {
            const count = item.sounds.length
            const x = 246 - ((count - 1) * 22) / 2 + i * 22
            return (
              <g key={`${item.word}-s-${i}`}>
                <circle cx={x} cy="90" r="10.5" fill="#123d22" stroke="#29cc57" strokeWidth="2" />
                <text x={x} y="94" textAnchor="middle" fill="#7dff9f" fontSize="9.5" fontWeight="800">{s}</text>
              </g>
            )
          })}
        </g>

        <text x="74" y="148" textAnchor="middle" fill="#8b95b5" fontSize="10.5" fontWeight="800">
          {isRu ? `БУКВЫ: ${item.letters.length}` : `HARF: ${item.letters.length}`}
        </text>
        <text x="246" y="148" textAnchor="middle" fill="#29cc57" fontSize="10.5" fontWeight="800">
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
              'cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-extrabold transition-colors',
              idx === i ? 'bg-pprimary text-white' : 'text-pmuted',
            )}
          >
            {w.word}
          </button>
        ))}
      </div>

      <p className="text-[13px] font-bold text-pmuted">{isRu ? item.noteRu : item.noteUz}</p>
    </div>
  )
}

/** 1) ГЛАСНЫЕ И СОГЛАСНЫЕ: Cutaway Wind Tunnel & Animated Valve Gate */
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
    <div className="mb-5 flex flex-col items-center gap-3 py-1">
      <svg viewBox="0 0 320 112" className="h-[106px] w-full max-w-[330px]" aria-hidden="true">
        {/* Chamber body */}
        <rect x="16" y="20" width="288" height="72" rx="34" fill="#1b1c20" stroke="var(--p-line)" strokeWidth="2.5" />
        {/* Pressure meter badge */}
        <rect x="218" y="4" width="74" height="22" rx="11" fill={isVowel ? '#e86ed0' : '#f6b31f'} />
        <text x="255" y="19" textAnchor="middle" fill="#141414" fontSize="10.5" fontWeight="900">
          {isVowel ? (isRu ? '0% преград' : '0% to‘siq') : (isRu ? 'Преграда!' : 'To‘siq!')}
        </text>

        {/* Animated Valve Gates (Slide shut for Consonants) */}
        <rect
          x="148"
          y={isVowel ? 14 : 22}
          width="22"
          height={isVowel ? 8 : 26}
          rx="6"
          fill="#f6b31f"
          style={{ transition: 'all 280ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        />
        <rect
          x="148"
          y={isVowel ? 90 : 64}
          width="22"
          height={isVowel ? 8 : 26}
          rx="6"
          fill="#f6b31f"
          style={{ transition: 'all 280ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        />

        {/* Animated Air Particles */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = ((tick * 4.6 + i * 48) % 264) + 28
          const squeezed = !isVowel && x > 134 && x < 186
          const baseOffset = (i % 3 - 1) * (squeezed ? 4 : 14)
          const y = 56 + baseOffset + (squeezed ? Math.sin(tick + i) * 3 : 0)
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={isVowel ? 6 : 4.5}
              fill={isVowel ? '#e86ed0' : '#5e7bff'}
            />
          )
        })}
      </svg>

      <div className="inline-flex rounded-full bg-psurface p-1">
        <button
          type="button"
          onClick={() => { setKind('vowel'); speak('а', 'ru'); haptics.impact('light') }}
          className={cn(
            'cursor-pointer rounded-full px-4 py-1.5 text-[12.5px] font-extrabold transition-colors',
            isVowel ? 'bg-[#e86ed0] text-[#141414]' : 'text-pmuted',
          )}
        >
          {isRu ? 'Гласные' : 'Unlilar'}
        </button>
        <button
          type="button"
          onClick={() => { setKind('consonant'); speak('т', 'ru'); haptics.impact('light') }}
          className={cn(
            'cursor-pointer rounded-full px-4 py-1.5 text-[12.5px] font-extrabold transition-colors',
            !isVowel ? 'bg-pprimary text-white' : 'text-pmuted',
          )}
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
              'grid size-10 cursor-pointer place-items-center rounded-xl border-2 font-display text-[17px] font-extrabold transition-transform active:scale-95',
              isVowel
                ? 'border-[#e86ed0] bg-[rgb(var(--p-primary-rgb)/0.1)] text-[#e86ed0]'
                : 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.14)] text-pprimary',
            )}
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  )
}

/** 2) ТВЁРДЫЕ И МЯГКИЕ: Iron Block vs Soft Emerald Cushion Morph */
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
    <div className="mb-5 flex flex-col items-center gap-3 py-1">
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
        <svg viewBox="0 0 280 116" className="h-[110px] w-[280px]" aria-hidden="true">
          {/* Base surface: rigid iron block vs soft emerald pillow */}
          {isSoft ? (
            <path
              d="M44 74 Q140 52 236 74 Q246 96 226 102 Q140 110 54 102 Q34 96 44 74 Z"
              fill="#123d22"
              stroke="#29cc57"
              strokeWidth="3"
            />
          ) : (
            <polygon
              points="54,70 226,70 240,104 40,104"
              fill="#2c3556"
              stroke="#5e7bff"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          )}
          {/* Word floating above */}
          <text
            x="140"
            y={isSoft ? 56 : 52}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="32"
            fontWeight="900"
          >
            {isSoft ? pair.soft : pair.hard}
          </text>
          <text
            x="140"
            y="93"
            textAnchor="middle"
            fill={isSoft ? '#7dff9f' : '#9bb0ff'}
            fontSize="14"
            fontWeight="800"
          >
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
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-extrabold transition-colors',
              pairIdx === i ? 'bg-pprimary text-white' : 'bg-psurface text-pmuted',
            )}
          >
            {p.hard} ↔ {p.soft}
          </button>
        ))}
      </div>
    </div>
  )
}

/** 3) ЗВОНКИЕ И ГЛУХИЕ: Acoustic Tuning Fork + Live Resonance Rings */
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
  const r1 = 22 + (pulse % 15) * 2.2
  const op1 = Math.max(0.1, 1 - (pulse % 15) / 15)

  return (
    <div className="mb-5 flex flex-col items-center gap-3 py-1">
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => { setSide('voiced'); speak(v, 'ru'); haptics.impact('medium') }}
          className={cn(
            'grid size-15 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[25px] font-extrabold transition-transform',
            isVoiced ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.16)] text-[#29cc57] scale-105' : 'border-pline bg-pcard text-pmuted',
          )}
        >
          {v}
        </button>

        <svg viewBox="0 0 110 110" className="size-[104px]" aria-hidden="true">
          {isVoiced && (
            <>
              <circle cx="55" cy="40" r={r1} fill="none" stroke="#29cc57" strokeWidth="2.5" opacity={op1} />
              <circle cx="55" cy="40" r={Math.max(12, r1 - 12)} fill="none" stroke="#29cc57" strokeWidth="2" opacity={op1 * 0.7} />
            </>
          )}
          {/* Tuning fork */}
          <path
            d="M42 18 L42 52 Q42 68 55 68 Q68 68 68 52 L68 18 M55 68 L55 96"
            fill="none"
            stroke={isVoiced ? '#29cc57' : '#7b7d85'}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="55" cy="96" r="5" fill={isVoiced ? '#29cc57' : '#7b7d85'} />
        </svg>

        <button
          type="button"
          onClick={() => { setSide('voiceless'); speak(u, 'ru'); haptics.impact('light') }}
          className={cn(
            'grid size-15 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[25px] font-extrabold transition-transform',
            !isVoiced ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary scale-105' : 'border-pline bg-pcard text-pmuted',
          )}
        >
          {u}
        </button>
      </div>

      <p className="text-[12.5px] font-extrabold text-pmuted">
        {isVoiced
          ? (isRu ? 'Звонкий: связки вибрируют (голос + шум)' : 'Jarangli: ovoz paychalari tebranadi')
          : (isRu ? 'Глухой: вибрации нет (только шум)' : 'Jarangsiz: tebranish yo‘q (faqat shovqin)')}
      </p>

      <div className="grid w-full max-w-[320px] grid-cols-6 gap-1.5">
        {pairs.map(([a, b], i) => (
          <button
            key={a}
            type="button"
            onClick={() => { setIdx(i); setSide('voiced'); speak(a, 'ru'); haptics.impact('light') }}
            className={cn(
              'h-9 cursor-pointer rounded-xl border-2 text-[12px] font-extrabold transition-colors',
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

/** 4) СОНОРНЫЕ СОГЛАСНЫЕ: Dark-Glass Dual-Channel Oscilloscope + Voice Meter */
function SonornyeOscilloscope({ isRu }: { isRu: boolean }) {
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
    const id = window.setInterval(() => setPhase((p) => (p + 1) % 360), 38)
    return () => window.clearInterval(id)
  }, [])

  const current = pads.find((p) => p.ch === active) ?? pads[0]
  const pts: string[] = []
  for (let i = 0; i <= 58; i++) {
    const x = 14 + (i / 58) * 292
    const t = (i / 58) * Math.PI * 4.5 + (phase * Math.PI) / 16
    const y = current.sonor
      ? 52 + Math.sin(t) * 24
      : 52 + (Math.sin(t * 3.1) * 11 + ((i % 2 === 0 ? 1 : -1) * 7))
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
  }

  return (
    <div className="mb-5 flex flex-col items-center gap-3 py-1">
      <div className="w-full max-w-[330px] overflow-hidden rounded-3xl border-2 border-pline bg-[#111317] p-3">
        <div className="mb-1.5 flex items-center justify-between text-[11.5px] font-extrabold">
          <span className={cn('inline-flex items-center gap-1', current.sonor ? 'text-[#29cc57]' : 'text-pmuted')}>
            <Volume2 size={13} /> {current.ch} · {current.sonor ? (isRu ? 'Сонорный' : 'Sonor') : (isRu ? 'Глухой' : 'Jarangsiz')}
          </span>
          <span className="tabular-nums text-pmuted">
            {isRu ? 'Голос' : 'Ovoz'} {current.voice}%
          </span>
        </div>

        <svg viewBox="0 0 320 104" className="h-[88px] w-full" aria-hidden="true">
          {[26, 52, 78].map((y) => (
            <line key={y} x1="10" y1={y} x2="310" y2={y} stroke="#262932" strokeWidth="1" />
          ))}
          {[80, 160, 240].map((x) => (
            <line key={x} x1={x} y1="10" x2={x} y2="94" stroke="#262932" strokeWidth="1" />
          ))}
          <path
            d={pts.join(' ')}
            fill="none"
            stroke={current.sonor ? '#29cc57' : '#8a8a93'}
            strokeWidth={current.sonor ? 3.8 : 2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#23262e]">
          <div
            className={cn('h-full rounded-full transition-all duration-300', current.sonor ? 'bg-[#29cc57]' : 'bg-[#8a8a93]')}
            style={{ width: `${current.voice}%` }}
          />
        </div>
      </div>

      <div className="grid w-full max-w-[330px] grid-cols-5 gap-2">
        {pads.map((pad) => {
          const picked = active === pad.ch
          return (
            <button
              key={pad.ch}
              type="button"
              onClick={() => { setActive(pad.ch); speak(pad.ch, 'ru'); haptics.impact('light') }}
              className={cn(
                'h-12 cursor-pointer rounded-2xl border-2 font-display text-[19px] font-extrabold transition-[transform,background-color,border-color]',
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

/** 5) ШИПЯЩИЕ И СВИСТЯЩИЕ: Airflow Spectrum */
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
          onClick={() => { setGroup('hiss'); speak('ш', 'ru'); haptics.impact('light') }}
          className={cn('cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold transition-colors', isHiss ? 'bg-[#f6b31f] text-[#141414]' : 'text-pmuted')}
        >
          {isRu ? 'Шипящие (4)' : 'Shipillovchi (4)'}
        </button>
        <button
          type="button"
          onClick={() => { setGroup('whistle'); speak('с', 'ru'); haptics.impact('light') }}
          className={cn('cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold transition-colors', !isHiss ? 'bg-pprimary text-white' : 'text-pmuted')}
        >
          {isRu ? 'Свистящие (3)' : 'Hushtakli (3)'}
        </button>
      </div>

      <svg viewBox="0 0 300 76" className="h-[70px] w-full max-w-[320px]" aria-hidden="true">
        <line x1="10" y1="38" x2="290" y2="38" stroke="var(--p-line)" strokeWidth="1.5" strokeDasharray="4 6" />
        <path d={pts.join(' ')} fill="none" stroke={isHiss ? '#f6b31f' : '#3557ff'} strokeWidth="3.5" strokeLinecap="round" />
      </svg>

      <div className="flex items-center justify-center gap-2.5">
        {letters.map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => { speak(ch, 'ru'); haptics.impact('light') }}
            className={cn(
              'grid size-13 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[21px] font-extrabold transition-transform active:scale-95',
              isHiss ? 'border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.15)] text-[#f6b31f]' : 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.15)] text-pprimary',
            )}
          >
            {ch}
          </button>
        ))}
      </div>
    </div>
  )
}

/** 6) Ь И Ъ: Steel Barrier Wall (Ъ) vs Soft Emerald Cushion (Ь) */
function SignsBarrierMotion({ isRu }: { isRu: boolean }) {
  const [mode, setMode] = useState<'soft' | 'hard'>('hard')
  const [applied, setApplied] = useState(true)

  return (
    <div className="mb-5 flex flex-col items-center gap-3 py-1">
      <div className="inline-flex rounded-full bg-psurface p-1">
        <button
          type="button"
          onClick={() => { setMode('soft'); setApplied(true); speak('мель', 'ru'); haptics.impact('light') }}
          className={cn('cursor-pointer rounded-full px-4 py-1.5 text-[12.5px] font-extrabold transition-colors', mode === 'soft' ? 'bg-[#29cc57] text-white' : 'text-pmuted')}
        >
          Ь · {isRu ? 'Мягкость' : 'Yumshatish'}
        </button>
        <button
          type="button"
          onClick={() => { setMode('hard'); setApplied(true); speak('съел', 'ru'); haptics.impact('light') }}
          className={cn('cursor-pointer rounded-full px-4 py-1.5 text-[12.5px] font-extrabold transition-colors', mode === 'hard' ? 'bg-pprimary text-white' : 'text-pmuted')}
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
        <svg viewBox="0 0 300 96" className="h-[92px] w-[300px]" aria-hidden="true">
          {mode === 'hard' ? (
            <>
              <rect x="44" y="24" width="56" height="48" rx="14" fill="#23262e" stroke="var(--p-line)" strokeWidth="2" />
              <text x="72" y="56" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="900">С</text>

              {/* Dropping Steel Barrier for Ъ */}
              <g style={{ transform: `translateY(${applied ? 0 : -46}px)`, opacity: applied ? 1 : 0.15, transition: 'all 300ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
                <rect x="118" y="14" width="40" height="68" rx="10" fill="#3557ff" />
                <text x="138" y="57" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="900">Ъ</text>
              </g>

              <rect x={applied ? 176 : 112} y="24" width="84" height="48" rx="14" fill="#23262e" stroke="var(--p-line)" strokeWidth="2" style={{ transition: 'all 300ms ease' }} />
              <text x={applied ? 218 : 154} y="56" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="900" style={{ transition: 'all 300ms ease' }}>ЕЛ</text>
            </>
          ) : (
            <>
              <rect x="46" y="22" width="120" height="50" rx="14" fill="#23262e" stroke="var(--p-line)" strokeWidth="2" />
              <text x="106" y="56" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="900">МЕЛ</text>
              <g style={{ transform: `scale(${applied ? 1 : 0.4})`, transformOrigin: '210px 47px', opacity: applied ? 1 : 0.15, transition: 'all 280ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}>
                <rect x="182" y="22" width="56" height="50" rx="18" fill="#123d22" stroke="#29cc57" strokeWidth="3" />
                <text x="210" y="56" textAnchor="middle" fill="#7dff9f" fontSize="26" fontWeight="900">Ь</text>
              </g>
            </>
          )}
        </svg>
      </button>

      <p className="text-[12.5px] font-bold text-pmuted">
        {mode === 'hard'
          ? (applied ? (isRu ? 'СЪЕЛ → [с | й’эл] (нажмите, чтобы убрать Ъ)' : 'СЪЕЛ → [с | й’эл] (Ъ ni olish uchun bosing)') : (isRu ? 'СЕЛ → [с’эл] (слитно)' : 'СЕЛ → [с’эл] (qo‘shilib o‘qiladi)'))
          : (applied ? (isRu ? 'МЕЛЬ → [м’эл’] (мягко)' : 'МЕЛЬ → [м’эл’] (yumshoq)') : (isRu ? 'МЕЛ → [м’эл] (твёрдо)' : 'МЕЛ → [м’эл] (qattiq)'))}
      </p>
    </div>
  )
}

/** 7) БУКВЫ Е, Ё, Ю, Я: Optical Prism Light Splitter (1 letter → 2 sound beams) */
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
    <div className="mb-5 flex flex-col items-center gap-3 py-1">
      <svg viewBox="0 0 320 112" className="h-[104px] w-full max-w-[330px]" aria-hidden="true">
        {/* Incoming beam */}
        <line x1="62" y1="56" x2="132" y2="56" stroke="#5e7bff" strokeWidth="5" strokeLinecap="round" />
        {/* Two refracted rays */}
        <line x1="176" y1="48" x2="246" y2="28" stroke="#29cc57" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="176" y1="64" x2="246" y2="84" stroke="#f6b31f" strokeWidth="4.5" strokeLinecap="round" />

        {/* Optical Prism Triangle */}
        <polygon points="154,18 196,92 112,92" fill="#1e2438" stroke="#5e7bff" strokeWidth="3" strokeLinejoin="round" />

        {/* Input letter badge */}
        <rect x="16" y="34" width="44" height="44" rx="14" fill="#3557ff" />
        <text x="38" y="64" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="900">{item.letter}</text>

        {/* Output 2 sound orbs */}
        <rect x="246" y="10" width="58" height="34" rx="12" fill="#123d22" stroke="#29cc57" strokeWidth="2.5" />
        <text x="275" y="32" textAnchor="middle" fill="#7dff9f" fontSize="16" fontWeight="900">[Й’]</text>

        <rect x="246" y="68" width="58" height="34" rx="12" fill="#3d2c0e" stroke="#f6b31f" strokeWidth="2.5" />
        <text x="275" y="90" textAnchor="middle" fill="#ffd166" fontSize="16" fontWeight="900">[{item.vowel}]</text>
      </svg>

      <div className="grid w-full max-w-[280px] grid-cols-4 gap-2">
        {items.map((it, idx) => (
          <button
            key={it.letter}
            type="button"
            onClick={() => { setPicked(idx); speak(it.example, 'ru'); haptics.impact('light') }}
            className={cn(
              'h-11 cursor-pointer rounded-2xl border-2 font-display text-[18px] font-extrabold transition-[transform,border-color,background-color]',
              picked === idx ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary -translate-y-0.5' : 'border-pline bg-pcard text-pfg',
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
            className={cn('cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-extrabold transition-colors', idx === i ? 'bg-pprimary text-white' : 'text-pmuted')}
          >
            {w.full}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2.5 py-1">
        {item.parts.map((part, pIdx) => (
          <button
            key={`${item.full}-${pIdx}`}
            type="button"
            onClick={() => { setActivePart(pIdx); speak(part, 'ru'); haptics.impact('light') }}
            className={cn(
              'cursor-pointer rounded-2xl border-2 px-4 py-2.5 font-display text-[20px] font-extrabold transition-[transform,border-color,background-color]',
              activePart === pIdx ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.16)] text-[#29cc57] -translate-y-1.5' : 'border-pline bg-pcard text-pfg',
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

/** 9) УДАРЕНИЕ: Pitch-Mountain Curve & Rolling Golden Orb (ЗА́МОК vs ЗАМО́К) */
function StressMountainMotion({ isRu }: { isRu: boolean }) {
  const [stressIdx, setStressIdx] = useState<0 | 1>(0)
  const curve = stressIdx === 0
    ? 'M20 88 Q90 12 150 68 Q215 96 280 88'
    : 'M20 88 Q85 96 150 68 Q210 12 280 88'
  const orbX = stressIdx === 0 ? 92 : 208

  return (
    <div className="mb-5 flex flex-col items-center gap-3 py-1">
      <svg viewBox="0 0 300 108" className="h-[100px] w-full max-w-[310px]" aria-hidden="true">
        <path d={curve} fill="none" stroke="#f6b31f" strokeWidth="4" strokeLinecap="round" />
        <circle
          cx={orbX}
          cy="34"
          r="11"
          fill="#f6b31f"
          style={{ transition: 'all 340ms cubic-bezier(0.34, 1.56, 0.64, 1)' }}
        />
        <text x="92" y="102" textAnchor="middle" fill={stressIdx === 0 ? '#f6b31f' : '#8a8a93'} fontSize="18" fontWeight="900">ЗА</text>
        <text x="208" y="102" textAnchor="middle" fill={stressIdx === 1 ? '#f6b31f' : '#8a8a93'} fontSize="18" fontWeight="900">МОК</text>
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
    <div className="mb-5 flex flex-col items-center gap-3 py-1">
      <div className="flex items-center gap-2.5">
        {slots.map((s, i) => (
          <button
            key={s.ch}
            type="button"
            onClick={() => { setPicked(i); speak(s.ch, 'ru'); haptics.impact('light') }}
            className={cn(
              'grid size-13 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[22px] font-extrabold transition-transform',
              picked === i ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary -translate-y-1' : 'border-pline bg-pcard text-pfg',
            )}
          >
            {s.ch}
          </button>
        ))}
      </div>

      <div className="flex w-full max-w-[320px] flex-col items-center gap-1 rounded-2xl border-2 border-pline bg-psurface px-4 py-2.5 text-center">
        <span className="font-display text-[17px] font-extrabold text-[#29cc57]">{cur.sound}</span>
        <span className="text-[12.5px] font-bold text-pmuted">{isRu ? cur.ru : cur.uz}</span>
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
      <div className="flex items-center gap-2 py-1">
        {item.parts.map((part, pIdx) => {
          const isStressed = pIdx === item.stress
          return (
            <span
              key={`${item.word}-${pIdx}`}
              className={cn(
                'rounded-2xl border-2 px-3.5 py-2 font-display text-[21px] font-extrabold transition-transform',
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

      <p className="text-[12.5px] font-bold text-pmuted">
        {isRu ? 'Нажмите слово, чтобы услышать норму' : 'To‘g‘ri talaffuzni eshitish uchun so‘zni bosing'}
      </p>
    </div>
  )
}

export function LessonMotionVisual({ blockId, sectionIndex, isRu }: LessonMotionVisualProps) {
  if (blockId !== 1) return null
  switch (sectionIndex) {
    case 0: return <SoundsVsLettersScale isRu={isRu} />
    case 1: return <VocalWindTunnel isRu={isRu} />
    case 2: return <HardVsSoftCushion isRu={isRu} />
    case 3: return <TuningForkMotion isRu={isRu} />
    case 4: return <SonornyeOscilloscope isRu={isRu} />
    case 5: return <ShipyashieAirflowMotion isRu={isRu} />
    case 6: return <SignsBarrierMotion isRu={isRu} />
    case 7: return <IotatedPrismMotion isRu={isRu} />
    case 8: return <SyllableBeatMotion isRu={isRu} />
    case 9: return <StressMountainMotion isRu={isRu} />
    case 10: return <PhoneticScannerMotion isRu={isRu} />
    case 11: return <OrthoepySpotlightMotion isRu={isRu} />
    default: return null
  }
}
