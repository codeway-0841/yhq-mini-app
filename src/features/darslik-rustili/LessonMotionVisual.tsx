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

/** 0) ЗВУКИ И БУКВЫ: Harf (ko'z bilan ko'ramiz) vs Tovush (quloq bilan eshitamiz) */
function SoundsVsLettersMotion({ isRu }: { isRu: boolean }) {
  const words = [
    { word: 'КОТ', letters: ['К', 'О', 'Т'], sounds: ['к', 'о', 'т'], noteUz: '3 harf = 3 tovush', noteRu: '3 буквы = 3 звука' },
    { word: 'ЁЖ', letters: ['Ё', 'Ж'], sounds: ['й’', 'о', 'ш'], noteUz: '2 harf → 3 tovush (Ё = й’+о)', noteRu: '2 буквы → 3 звука (Ё = й’+о)' },
    { word: 'СОЛНЦЕ', letters: ['С', 'О', 'Л', 'Н', 'Ц', 'Е'], sounds: ['с', 'о', 'н', 'ц', 'э'], noteUz: '6 harf → 5 tovush (Л o‘qilmaydi)', noteRu: '6 букв → 5 звуков (Л не звучит)' },
  ] as const
  const [idx, setIdx] = useState(1)
  const item = words[idx]

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-2">
      <div className="inline-flex rounded-full bg-psurface p-1">
        {words.map((w, i) => (
          <button
            key={w.word}
            type="button"
            onClick={() => { setIdx(i); speak(w.word, 'ru'); haptics.impact('light') }}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold transition-colors',
              idx === i ? 'bg-pprimary text-white' : 'text-pmuted',
            )}
          >
            {w.word}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-2.5">
        <div className="flex items-center gap-1.5">
          {item.letters.map((ch, i) => (
            <span
              key={`${item.word}-l-${i}`}
              className="grid size-10 place-items-center rounded-xl border-2 border-pline bg-pcard font-display text-[17px] font-extrabold text-pfg"
            >
              {ch}
            </span>
          ))}
        </div>
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-pmuted">↓ {isRu ? 'Звучит как' : 'Eshitiladi'}</span>
        <div className="flex items-center gap-1.5">
          {item.sounds.map((s, i) => (
            <span
              key={`${item.word}-s-${i}`}
              className="grid h-10 min-w-10 place-items-center rounded-xl border-2 border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.14)] px-2 font-display text-[16px] font-extrabold text-[#29cc57]"
            >
              [{s}]
            </span>
          ))}
        </div>
      </div>

      <p className="text-[13px] font-bold text-pmuted">{isRu ? item.noteRu : item.noteUz}</p>
    </div>
  )
}

/** 1) ГЛАСНЫЕ И СОГЛАСНЫЕ ЗВУКИ: Havo yo'li — ochiq oqim (unli) vs to'siq (undosh) */
function VowelsVsConsonantsMotion({ isRu }: { isRu: boolean }) {
  const [kind, setKind] = useState<'vowel' | 'consonant'>('vowel')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => (t + 1) % 60), 45)
    return () => window.clearInterval(id)
  }, [])

  const isVowel = kind === 'vowel'
  const letters = isVowel ? ['А', 'О', 'У', 'И', 'Э', 'Ы'] : ['Б', 'Т', 'С', 'К', 'Р']

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-2">
      <div className="inline-flex rounded-full bg-psurface p-1">
        <button
          type="button"
          onClick={() => { setKind('vowel'); speak('а', 'ru'); haptics.impact('light') }}
          className={cn(
            'cursor-pointer rounded-full px-4 py-1.5 text-[12.5px] font-extrabold transition-colors',
            isVowel ? 'bg-[#e86ed0] text-white' : 'text-pmuted',
          )}
        >
          {isRu ? 'Гласные (свободно)' : 'Unlilar (erkin oqim)'}
        </button>
        <button
          type="button"
          onClick={() => { setKind('consonant'); speak('т', 'ru'); haptics.impact('light') }}
          className={cn(
            'cursor-pointer rounded-full px-4 py-1.5 text-[12.5px] font-extrabold transition-colors',
            !isVowel ? 'bg-pprimary text-white' : 'text-pmuted',
          )}
        >
          {isRu ? 'Согласные (преграда)' : 'Undoshlar (to‘siq)'}
        </button>
      </div>

      <svg viewBox="0 0 300 72" className="h-[68px] w-full max-w-[320px]" aria-hidden="true">
        <rect x="14" y="14" width="272" height="44" rx="22" fill="var(--p-card)" stroke="var(--p-line)" strokeWidth="2" />
        {!isVowel && (
          <>
            <rect x="142" y="16" width="16" height="16" rx="4" fill="#f6b31f" />
            <rect x="142" y="40" width="16" height="16" rx="4" fill="#f6b31f" />
          </>
        )}
        {[0, 1, 2, 3, 4].map((i) => {
          const rawX = ((tick * 4.5 + i * 56) % 256) + 22
          const y = isVowel ? 36 : rawX > 135 && rawX < 168 ? 36 + (i % 2 === 0 ? -4 : 4) : 36
          return (
            <circle
              key={i}
              cx={rawX}
              cy={y}
              r={isVowel ? 6 : 4.5}
              fill={isVowel ? '#e86ed0' : '#3557ff'}
            />
          )
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {letters.map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => { speak(ch, 'ru'); haptics.impact('light') }}
            className={cn(
              'grid size-11 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[18px] font-extrabold transition-transform active:scale-95',
              isVowel
                ? 'border-[#e86ed0] bg-[rgb(var(--p-primary-rgb)/0.12)] text-[#e86ed0]'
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

/** 2) ТВЁРДЫЕ И МЯГКИЕ СОГЛАСНЫЕ: Qattiq vs yumshoq juftlik morfingi */
function HardVsSoftMotion({ isRu }: { isRu: boolean }) {
  const pairs = [
    { hard: 'МАТ', soft: 'МЯТЬ', soundHard: '[м]', soundSoft: '[м’]' },
    { hard: 'ЛУК', soft: 'ЛЮК', soundHard: '[л]', soundSoft: '[л’]' },
    { hard: 'НОС', soft: 'НЁС', soundHard: '[н]', soundSoft: '[н’]' },
  ] as const
  const [pairIdx, setPairIdx] = useState(0)
  const [isSoft, setIsSoft] = useState(false)
  const pair = pairs[pairIdx]

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-2">
      <div className="flex items-center gap-2">
        {pairs.map((p, i) => (
          <button
            key={p.hard}
            type="button"
            onClick={() => {
              setPairIdx(i)
              setIsSoft(false)
              speak(p.hard, 'ru')
              haptics.impact('light')
            }}
            className={cn(
              'cursor-pointer rounded-full px-3 py-1 text-[12px] font-extrabold transition-colors',
              pairIdx === i ? 'bg-pprimary text-white' : 'bg-psurface text-pmuted',
            )}
          >
            {p.hard} / {p.soft}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => {
          const next = !isSoft
          setIsSoft(next)
          speak(next ? pair.soft : pair.hard, 'ru')
          haptics.impact('light')
        }}
        className={cn(
          'flex cursor-pointer items-center gap-4 rounded-3xl border-2 px-6 py-3.5 transition-[transform,border-color,background-color] duration-200 active:scale-95',
          isSoft
            ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.14)]'
            : 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.14)]',
        )}
      >
        <span className="font-display text-[28px] font-extrabold text-pfg">
          {isSoft ? pair.soft : pair.hard}
        </span>
        <span
          className={cn(
            'rounded-xl px-2.5 py-1 font-display text-[17px] font-extrabold text-white',
            isSoft ? 'bg-[#29cc57]' : 'bg-pprimary',
          )}
        >
          {isSoft ? pair.soundSoft : pair.soundHard}
        </span>
      </button>

      <p className="text-[13px] font-bold text-pmuted">
        {isSoft
          ? (isRu ? 'Мягкий согласный — нажмите для переключения' : 'Yumshoq undosh — almashtirish uchun bosing')
          : (isRu ? 'Твёрдый согласный — нажмите для переключения' : 'Qattiq undosh — almashtirish uchun bosing')}
      </p>
    </div>
  )
}

/** 3) ЗВОНКИЕ И ГЛУХИЕ СОГЛАСНЫЕ: 6 ta jarangli-jarangsiz juftlik + tomoq tebranishi */
function VoicedVsVoicelessMotion({ isRu }: { isRu: boolean }) {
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
  const [v, u] = pairs[idx]
  const isVoiced = side === 'voiced'

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-2">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => { setSide('voiced'); speak(v, 'ru'); haptics.impact('medium') }}
          className={cn(
            'grid size-16 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[26px] font-extrabold transition-[transform,border-color,background-color]',
            isVoiced
              ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.18)] text-[#29cc57] scale-105'
              : 'border-pline bg-pcard text-pmuted',
          )}
        >
          {v}
        </button>

        <div className="flex flex-col items-center gap-1">
          <span className={cn('text-[11px] font-extrabold uppercase', isVoiced ? 'text-[#29cc57]' : 'text-pmuted')}>
            {isVoiced ? (isRu ? 'Голос + шум' : 'Ovoz + shovqin') : (isRu ? 'Только шум' : 'Faqat shovqin')}
          </span>
          <div className="flex items-center gap-1">
            {[0, 1, 2, 3, 4].map((bar) => (
              <span
                key={bar}
                className={cn(
                  'w-1.5 rounded-full transition-all duration-200',
                  isVoiced ? 'animate-pulse bg-[#29cc57]' : 'bg-pline',
                )}
                style={{ height: isVoiced ? `${12 + ((bar % 3) * 8)}px` : '6px' }}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => { setSide('voiceless'); speak(u, 'ru'); haptics.impact('light') }}
          className={cn(
            'grid size-16 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[26px] font-extrabold transition-[transform,border-color,background-color]',
            !isVoiced
              ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary scale-105'
              : 'border-pline bg-pcard text-pmuted',
          )}
        >
          {u}
        </button>
      </div>

      <div className="grid w-full max-w-[320px] grid-cols-6 gap-1.5">
        {pairs.map(([a, b], i) => (
          <button
            key={a}
            type="button"
            onClick={() => { setIdx(i); setSide('voiced'); speak(a, 'ru'); haptics.impact('light') }}
            className={cn(
              'h-9 cursor-pointer rounded-xl border-2 text-[12px] font-extrabold transition-colors',
              idx === i
                ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.14)] text-[#29cc57]'
                : 'border-pline bg-pcard text-pmuted',
            )}
          >
            {a}–{b}
          </button>
        ))}
      </div>
    </div>
  )
}

/** 4) СОНОРНЫЕ СОГЛАСНЫЕ: Jonli akustik to'lqin (ovoz vs shovqin) */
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
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-extrabold tabular-nums transition-colors duration-200',
          current.sonor ? 'bg-[#29cc57] text-white' : 'bg-psurface text-pmuted',
        )}
      >
        <Volume2 size={13} strokeWidth={2.5} />
        {current.ch} · {current.sonor ? (isRu ? 'Голос' : 'Ovoz') : (isRu ? 'Шум' : 'Shovqin')} {current.voice}%
      </span>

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

/** 5) ШИПЯЩИЕ И СВИСТЯЩИЕ: Havo oqimi spektri */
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
          className={cn(
            'cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold transition-colors',
            isHiss ? 'bg-[#f6b31f] text-[#141414]' : 'text-pmuted',
          )}
        >
          {isRu ? 'Шипящие (4)' : 'Shipillovchi (4)'}
        </button>
        <button
          type="button"
          onClick={() => { setGroup('whistle'); speak('с', 'ru'); haptics.impact('light') }}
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

/** 6) Ь И Ъ: Yumshatish (МЕЛ ↔ МЕЛЬ) va ajratish (СЕЛ ↔ СЪЕЛ) */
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
          speak(mode === 'soft' ? (next ? 'мель' : 'мел') : (next ? 'съел' : 'сел'), 'ru')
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

/** 7) БУКВЫ Е, Ё, Ю, Я: 1 harf → 2 tovushga ajralish */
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
            onClick={() => { setPicked(idx); speak(it.example, 'ru'); haptics.impact('light') }}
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

/** 8) СЛОГ: Bo'g'inlarga bo'linish va unlilar soni */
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
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-extrabold transition-colors',
              idx === i ? 'bg-pprimary text-white' : 'text-pmuted',
            )}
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
              activePart === pIdx
                ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.16)] text-[#29cc57] -translate-y-1.5'
                : 'border-pline bg-pcard text-pfg',
            )}
          >
            {part}
          </button>
        ))}
      </div>

      <p className="text-[13px] font-bold text-pmuted">
        {isRu
          ? `${item.parts.length} гласных = ${item.parts.length} слога`
          : `${item.parts.length} ta unli = ${item.parts.length} ta bo‘g‘in`}
      </p>
    </div>
  )
}

/** 9) УДАРЕНИЕ: Urg'u ko'chganda ma'no o'zgarishi */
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

/** 10) ФОНЕТИЧЕСКИЙ РАЗБОР: Harfni bosib tovush xossalarini ko'rish */
function PhoneticScannerMotion({ isRu }: { isRu: boolean }) {
  const slots = [
    { ch: 'Ё', sound: '[й’] + [о]', uz: 'Unli + sonor yumshoq', ru: 'Согласный мягкий + ударный гласный' },
    { ch: 'Ж', sound: '[ш]', uz: 'Jarangsizlashadi, doim qattiq', ru: 'Оглушается на конце, всегда твёрдый' },
  ] as const
  const [picked, setPicked] = useState(0)
  const cur = slots[picked]

  return (
    <div className="mb-5 flex flex-col items-center gap-3.5 py-2">
      <div className="flex items-center gap-3">
        {slots.map((s, i) => (
          <button
            key={s.ch}
            type="button"
            onClick={() => { setPicked(i); speak(s.ch, 'ru'); haptics.impact('light') }}
            className={cn(
              'grid size-15 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[24px] font-extrabold transition-transform',
              picked === i
                ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary -translate-y-1'
                : 'border-pline bg-pcard text-pfg',
            )}
          >
            {s.ch}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-1 rounded-2xl bg-psurface px-4 py-2.5 text-center">
        <span className="font-display text-[17px] font-extrabold text-[#29cc57]">{cur.sound}</span>
        <span className="text-[12.5px] font-bold text-pmuted">{isRu ? cur.ru : cur.uz}</span>
      </div>
    </div>
  )
}

/** 11) ОРФОЭПИЧЕСКИЕ НОРМЫ: To'g'ri urg'u spotlight */
function OrthoepySpotlightMotion({ isRu }: { isRu: boolean }) {
  const items = [
    { word: 'звони́т', parts: ['зво', 'ни́т'], stress: 1 },
    { word: 'то́рты', parts: ['то́р', 'ты'], stress: 0 },
    { word: 'краси́вее', parts: ['кра', 'си́', 'вее'], stress: 1 },
    { word: 'балова́ть', parts: ['ба', 'ло', 'ва́ть'], stress: 2 },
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
                isStressed
                  ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.16)] text-[#29cc57] -translate-y-1.5'
                  : 'border-pline bg-pcard text-pfg',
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
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-extrabold transition-colors',
              idx === i ? 'bg-[#29cc57] text-white' : 'bg-psurface text-pmuted',
            )}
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

/**
 * Rus tili 1-bob (12/12 mavzu) uchun Brilliant uslubidagi interaktiv motion animatsiyalar.
 * Faqat BlockReader nazariya bosqichi ichida ko'rsatiladi — TopicCheck, LessonRunner va Endstate'ga umuman tegmaydi.
 */
export function LessonMotionVisual({ blockId, sectionIndex, isRu }: LessonMotionVisualProps) {
  if (blockId !== 1) return null
  switch (sectionIndex) {
    case 0: return <SoundsVsLettersMotion isRu={isRu} />
    case 1: return <VowelsVsConsonantsMotion isRu={isRu} />
    case 2: return <HardVsSoftMotion isRu={isRu} />
    case 3: return <VoicedVsVoicelessMotion isRu={isRu} />
    case 4: return <SonornyeWaveMotion isRu={isRu} />
    case 5: return <ShipyashieAirflowMotion isRu={isRu} />
    case 6: return <SignsMorphMotion isRu={isRu} />
    case 7: return <IotatedSplitMotion isRu={isRu} />
    case 8: return <SyllableBeatMotion isRu={isRu} />
    case 9: return <StressJumpMotion isRu={isRu} />
    case 10: return <PhoneticScannerMotion isRu={isRu} />
    case 11: return <OrthoepySpotlightMotion isRu={isRu} />
    default: return null
  }
}
