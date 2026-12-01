import { useEffect, useState } from 'react'
import { RotateCcw, Volume2 } from 'lucide-react'
import { useAppStore } from '../../shared/store/useAppStore'
import { cn } from '../../shared/lib/cn'
import { speak, stopSpeaking } from '../../shared/lib/speech'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import {
  BrilliantClueRow,
  BrilliantPhase1Shell,
  BrilliantZeroJumpTray,
  type Phase1WhyInfo,
} from './BrilliantPhase1Shell'

interface Phase1LessonProps {
  onClose: () => void
  onStartPractice: () => void
}

/**
 * SECTION 1 — ГЛАСНЫЕ И СОГЛАСНЫЕ ЗВУКИ
 * 3D Vocal Wind Tunnel → 10 letters vs 6 sounds → 1-sentence reveal → Zero-Jump Chamber Sorter → Synthesis
 */
export function GlasnyeInteractivePhase1({ onClose, onStartPractice }: Phase1LessonProps) {
  const isRu = useAppStore((s) => s.settings.language) === 'ru'
  const [stepIdx, setStepIdx] = useState(0)
  const [picked, setPicked] = useState<string[]>([])
  const [lastSound, setLastSound] = useState<'vowel' | 'consonant'>('vowel')
  const [tick, setTick] = useState(0)
  const [checked, setChecked] = useState<'correct' | 'wrong' | null>(null)
  const [showExit, setShowExit] = useState(false)
  const [showWhy, setShowWhy] = useState(false)

  const steps = ['tunnel', 'prism', 'reveal', 'sort', 'summary'] as const
  const step = steps[stepIdx]

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => (t + 1) % 60), 42)
    return () => window.clearInterval(id)
  }, [])
  useEffect(() => () => stopSpeaking(), [])

  const tunnelPads = [
    { ch: 'А', vowel: true },
    { ch: 'Т', vowel: false },
    { ch: 'О', vowel: true },
    { ch: 'К', vowel: false },
    { ch: 'У', vowel: true },
    { ch: 'С', vowel: false },
  ] as const

  const sortDeck = [
    { ch: 'А', vowel: true },
    { ch: 'Б', vowel: false },
    { ch: 'И', vowel: true },
    { ch: 'Р', vowel: false },
    { ch: 'О', vowel: true },
    { ch: 'П', vowel: false },
  ] as const

  const toggle = (ch: string, isVowel: boolean) => {
    if (checked) return
    setLastSound(isVowel ? 'vowel' : 'consonant')
    speak(ch, 'ru')
    playSound('assessment-click-option-1')
    haptics.impact('light')
    setPicked((prev) => (prev.includes(ch) ? prev.filter((x) => x !== ch) : [...prev, ch]))
  }

  const checkAnswer = () => {
    let ok = false
    if (step === 'tunnel') {
      ok = picked.length === 3 && ['А', 'О', 'У'].every((c) => picked.includes(c))
    } else if (step === 'prism') {
      ok = picked[0] === '6'
    } else if (step === 'sort') {
      ok = picked.length === 3 && ['А', 'И', 'О'].every((c) => picked.includes(c))
    }
    setChecked(ok ? 'correct' : 'wrong')
    playSound(ok ? 'correct' : 'incorrect')
    if (ok) haptics.success()
    else haptics.error()
  }

  const advance = () => {
    stopSpeaking()
    if (step === 'summary') { onStartPractice(); return }
    setChecked(null)
    setPicked([])
    setShowWhy(false)
    setStepIdx((i) => Math.min(steps.length - 1, i + 1))
  }

  const whyInfo: Phase1WhyInfo = step === 'prism'
    ? {
        prompt: isRu ? 'Сколько гласных звуков?' : 'Nechta unli tovush bor?',
        answer: isRu ? '6 гласных звуков: [а, о, у, ы, э, и]' : '6 ta unli tovush: [а, о, у, ы, э, и]',
        explanation: isRu
          ? 'Гласных букв 10, но звуков ровно 6 — буквы Е, Ё, Ю, Я не дают новых гласных звуков.'
          : 'Unli harflar 10 ta, lekin unli tovushlar atigi 6 ta — Е, Ё, Ю, Я alohida yangi unli tovush emas.',
      }
    : {
        prompt: isRu ? 'Гласные vs согласные' : 'Unli va undoshlar',
        answer: 'А, О, У, И',
        explanation: isRu
          ? 'При произнесении гласных воздух проходит свободно, без преграды.'
          : 'Unli tovushlar talaffuzida havo og‘iz bo‘shlig‘idan hech qanday to‘siqsiz erkin o‘tadi.',
      }

  const isVowelVis = lastSound === 'vowel'
  const sortedVowels = sortDeck.filter((d) => d.vowel && picked.includes(d.ch))

  return (
    <BrilliantPhase1Shell
      stepIndex={stepIdx}
      totalSteps={steps.length}
      isInfoStep={step === 'reveal' || step === 'summary'}
      isFinalStep={step === 'summary'}
      canCheck={picked.length > 0}
      checked={checked}
      showExit={showExit}
      setShowExit={setShowExit}
      showWhy={showWhy}
      setShowWhy={setShowWhy}
      whyInfo={whyInfo}
      onCheck={checkAnswer}
      onRetry={() => { setChecked(null); setPicked([]) }}
      onAdvance={advance}
      onClose={onClose}
    >
      {step === 'tunnel' && (
        <div className="flex flex-col gap-5">
          <p className="text-[19px] font-extrabold leading-snug text-pfg">
            {isRu ? 'Нажмите 3 звука, где воздух проходит свободно (без преграды).' : 'Havo to‘siqsiz, erkin o‘tadigan 3 ta unli tovushni bosing.'}
          </p>

          <svg viewBox="0 0 340 132" className="mx-auto h-[132px] w-full max-w-[340px]" aria-hidden="true">
            <rect x="14" y="24" width="312" height="86" rx="42" fill="var(--p-surface)" stroke="var(--p-line)" strokeWidth="2.5" />
            <rect x="206" y="6" width="108" height="24" rx="12" fill={isVowelVis ? '#e86ed0' : '#f6b31f'} />
            <text x="260" y="22" textAnchor="middle" fill="#141414" fontSize="11.5" fontWeight="900">
              {isVowelVis ? (isRu ? '0% преград' : '0% to‘siq') : (isRu ? 'Преграда!' : 'To‘siq!')}
            </text>
            <rect x="156" y={isVowelVis ? 18 : 26} width="28" height={isVowelVis ? 8 : 32} rx="8" fill="#f6b31f" style={{ transition: 'all 260ms cubic-bezier(0.34,1.56,0.64,1)' }} />
            <rect x="156" y={isVowelVis ? 108 : 76} width="28" height={isVowelVis ? 8 : 32} rx="8" fill="#f6b31f" style={{ transition: 'all 260ms cubic-bezier(0.34,1.56,0.64,1)' }} />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const x = ((tick * 4.8 + i * 50) % 284) + 28
              const squeezed = !isVowelVis && x > 140 && x < 198
              const y = 67 + (i % 3 - 1) * (squeezed ? 4 : 16)
              return <circle key={i} cx={x} cy={y} r={isVowelVis ? 7 : 5} fill={isVowelVis ? '#e86ed0' : '#6584ff'} />
            })}
          </svg>

          <div className="grid grid-cols-3 gap-3">
            {tunnelPads.map((p) => {
              const on = picked.includes(p.ch)
              return (
                <button
                  key={p.ch}
                  type="button"
                  onClick={() => toggle(p.ch, p.vowel)}
                  className={cn(
                    'h-16 cursor-pointer rounded-2xl border-2 font-display text-[23px] font-extrabold transition-transform',
                    checked === 'correct' && p.vowel
                      ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess'
                      : on
                        ? 'border-[#e86ed0] bg-[rgb(var(--p-primary-rgb)/0.16)] text-[#e86ed0] -translate-y-1'
                        : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                  )}
                >
                  {p.ch}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {step === 'prism' && (
        <div className="flex flex-col gap-6">
          <div className="rounded-3xl border-2 border-pline bg-pcard p-4 text-center">
            <p className="text-[12px] font-extrabold uppercase tracking-wider text-pmuted">
              {isRu ? '10 гласных букв' : '10 ta unli harf'}
            </p>
            <p className="mt-2 font-display text-[20px] font-black tracking-widest text-pfg">
              А · О · У · Ы · Э · И · Е · Ё · Ю · Я
            </p>
          </div>
          <p className="text-[19px] font-extrabold leading-snug text-pfg">
            {isRu ? 'Сколько гласных ЗВУКОВ в русском языке?' : 'Rus tilida nechta unli TOVUSH bor?'}
          </p>
          <div className="grid grid-cols-2 gap-3">
            {(['6', '10', '8', '5'] as const).map((val) => {
              const on = picked[0] === val
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => { if (!checked) { playSound('assessment-click-option-1'); haptics.impact('light'); setPicked([val]) } }}
                  className={cn(
                    'h-16 cursor-pointer rounded-2xl border-2 font-display text-[24px] font-black transition-transform',
                    checked === 'correct' && val === '6'
                      ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess'
                      : on
                        ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary -translate-y-0.5'
                        : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                  )}
                >
                  {val}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {step === 'reveal' && (
        <div className="flex flex-col gap-5">
          <p className="text-[20px] font-medium leading-[1.55] text-pfg">
            {isRu
              ? 'Гласных букв 10, а звуков 6: [а, о, у, ы, э, и]. При их произнесении воздух проходит свободно.'
              : 'Unli harflar 10 ta, lekin unli tovushlar 6 ta: [а, о, у, ы, э, и]. Ular talaffuzda havo to‘siqsiz o‘tadi.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 py-2">
            {['[а]', '[о]', '[у]', '[ы]', '[э]', '[и]'].map((s) => (
              <span key={s} className="grid h-12 min-w-12 place-items-center rounded-2xl border-2 border-[#e86ed0] bg-[rgb(var(--p-primary-rgb)/0.12)] px-3 font-display text-[18px] font-extrabold text-[#e86ed0]">
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {step === 'sort' && (
        <div className="flex flex-col gap-4">
          <p className="text-[19px] font-extrabold leading-snug text-pfg">
            {isRu ? 'Соберите все гласные в верхнюю камеру.' : 'Barcha unli harflarni yuqori kameraga yig‘ing.'}
          </p>

          <div className="flex flex-col gap-1.5">
            <BrilliantClueRow satisfied={sortedVowels.length === 3 && picked.length === 3} text={isRu ? 'В камере ровно 3 гласных (А, И, О).' : 'Kamerada aniq 3 ta unli (А, И, О) bor.'} />
          </div>

          <div className="flex min-h-[82px] flex-wrap items-center justify-center gap-2.5 rounded-3xl border-2 border-[#e86ed0] bg-[rgb(var(--p-primary-rgb)/0.08)] px-3 py-3">
            {picked.length === 0 ? (
              <span className="text-[13.5px] font-bold text-pmuted">{isRu ? 'Нажимайте гласные ниже' : 'Pastdan unlilarni bosing'}</span>
            ) : (
              picked.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => toggle(ch, true)}
                  className="grid size-12 cursor-pointer place-items-center rounded-2xl border-2 border-[#e86ed0] bg-pcard font-display text-[20px] font-black text-[#e86ed0]"
                >
                  {ch}
                </button>
              ))
            )}
          </div>

          <BrilliantZeroJumpTray
            empty={checked === 'correct'}
            doneLabel={isRu ? 'Все гласные найдены' : 'Barcha unlilar topildi'}
          >
            <div className="grid w-full grid-cols-6 gap-2">
              {sortDeck.map((d) => {
                const used = picked.includes(d.ch)
                return (
                  <button
                    key={d.ch}
                    type="button"
                    disabled={used}
                    onClick={() => toggle(d.ch, d.vowel)}
                    className={cn(
                      'h-12 cursor-pointer rounded-xl border-2 font-display text-[19px] font-extrabold transition-opacity',
                      used ? 'border-transparent bg-transparent text-transparent' : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                    )}
                  >
                    {d.ch}
                  </button>
                )
              })}
            </div>
          </BrilliantZeroJumpTray>
        </div>
      )}

      {step === 'summary' && (
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-[26px] font-extrabold text-pfg">
            {isRu ? 'Гласные и согласные' : 'Unli va undoshlar'}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border-2 border-[#e86ed0] bg-pcard p-4">
              <p className="text-[12px] font-extrabold uppercase text-[#e86ed0]">{isRu ? 'Гласные' : 'Unlilar'}</p>
              <p className="mt-1 font-display text-[22px] font-black text-pfg">10 / 6</p>
              <p className="mt-1 text-[12.5px] font-bold text-pmuted">{isRu ? 'Без преграды' : 'To‘siqsiz oqim'}</p>
            </div>
            <div className="rounded-2xl border-2 border-pprimary bg-pcard p-4">
              <p className="text-[12px] font-extrabold uppercase text-pprimary">{isRu ? 'Согласные' : 'Undoshlar'}</p>
              <p className="mt-1 font-display text-[22px] font-black text-pfg">21 / 36</p>
              <p className="mt-1 text-[12.5px] font-bold text-pmuted">{isRu ? 'С преградой' : 'To‘siq bilan'}</p>
            </div>
          </div>
        </div>
      )}
    </BrilliantPhase1Shell>
  )
}

/**
 * SECTION 2 — ТВЁРДЫЕ И МЯГКИЕ СОГЛАСНЫЕ
 * Iron Anvil vs Emerald Cushion → Softening vowels → Always Hard (Ж,Ш,Ц) vs Always Soft (Й,Ч,Щ)
 */
export function TvyordyeMyagkieInteractivePhase1({ onClose, onStartPractice }: Phase1LessonProps) {
  const isRu = useAppStore((s) => s.settings.language) === 'ru'
  const [stepIdx, setStepIdx] = useState(0)
  const [picked, setPicked] = useState<string[]>([])
  const [softDemo, setSoftDemo] = useState(false)
  const [checked, setChecked] = useState<'correct' | 'wrong' | null>(null)
  const [showExit, setShowExit] = useState(false)
  const [showWhy, setShowWhy] = useState(false)

  const steps = ['intro', 'soft_vowels', 'always_hard', 'summary'] as const
  const step = steps[stepIdx]

  useEffect(() => () => stopSpeaking(), [])

  const toggle = (ch: string) => {
    if (checked) return
    speak(ch, 'ru')
    playSound('assessment-click-option-1')
    haptics.impact('light')
    setPicked((prev) => (prev.includes(ch) ? prev.filter((x) => x !== ch) : [...prev, ch]))
  }

  const checkAnswer = () => {
    let ok = false
    if (step === 'soft_vowels') ok = picked.length === 3 && ['Е', 'Ё', 'Я'].every((c) => picked.includes(c))
    else if (step === 'always_hard') ok = picked.length === 3 && ['Ж', 'Ш', 'Ц'].every((c) => picked.includes(c))
    setChecked(ok ? 'correct' : 'wrong')
    playSound(ok ? 'correct' : 'incorrect')
    if (ok) haptics.success()
    else haptics.error()
  }

  const advance = () => {
    stopSpeaking()
    if (step === 'summary') { onStartPractice(); return }
    setChecked(null)
    setPicked([])
    setShowWhy(false)
    setStepIdx((i) => Math.min(steps.length - 1, i + 1))
  }

  const whyInfo: Phase1WhyInfo = step === 'soft_vowels'
    ? {
        prompt: isRu ? 'Гласные, смягчающие согласный' : 'Undoshni yumshatuvchi unlilar',
        answer: 'Е, Ё, И, Ю, Я',
        explanation: isRu
          ? 'Буквы Е, Ё, И, Ю, Я (и Ь) делают предыдущий согласный мягким (мел, мёд, мяч).'
          : 'Е, Ё, И, Ю, Я (va Ь) o‘zidan oldingi undoshni yumshatadi (мел, мёд, мяч).',
      }
    : {
        prompt: isRu ? 'Всегда твёрдые согласные' : 'Doim qattiq undoshlar',
        answer: 'Ж, Ш, Ц',
        explanation: isRu
          ? 'Ж, Ш, Ц всегда твёрдые (даже перед И и Ь). А Й, Ч, Щ — всегда мягкие.'
          : 'Ж, Ш, Ц har doim qattiq (hatto И va Ь oldida ham). Й, Ч, Щ esa doim yumshoq.',
      }

  return (
    <BrilliantPhase1Shell
      stepIndex={stepIdx}
      totalSteps={steps.length}
      isInfoStep={step === 'intro' || step === 'summary'}
      isFinalStep={step === 'summary'}
      canCheck={picked.length > 0}
      checked={checked}
      showExit={showExit}
      setShowExit={setShowExit}
      showWhy={showWhy}
      setShowWhy={setShowWhy}
      whyInfo={whyInfo}
      onCheck={checkAnswer}
      onRetry={() => { setChecked(null); setPicked([]) }}
      onAdvance={advance}
      onClose={onClose}
    >
      {step === 'intro' && (
        <div className="flex flex-col items-center gap-5">
          <button
            type="button"
            onClick={() => {
              const next = !softDemo
              setSoftDemo(next)
              speak(next ? 'мять' : 'мат', 'ru')
              playSound('assessment-click-option-1')
              haptics.impact(next ? 'light' : 'medium')
            }}
            className="cursor-pointer"
          >
            <svg viewBox="0 0 320 160" className="h-[158px] w-full max-w-[320px] text-pfg" aria-hidden="true">
              {softDemo ? (
                <path d="M40 94 Q160 62 280 94 Q292 130 264 140 Q160 154 56 140 Q28 130 40 94 Z" fill="#123d22" stroke="#29cc57" strokeWidth="3.5" />
              ) : (
                <polygon points="54,88 266,88 286,142 34,142" fill="#2c3556" stroke="#6584ff" strokeWidth="3.5" strokeLinejoin="round" />
              )}
              <text x="160" y={softDemo ? 70 : 66} textAnchor="middle" fill="currentColor" fontSize="40" fontWeight="900">
                {softDemo ? 'МЯТЬ' : 'МАТ'}
              </text>
              <text x="160" y="122" textAnchor="middle" fill={softDemo ? '#7dff9f' : '#9bb0ff'} fontSize="16" fontWeight="800">
                {softDemo ? `[м’] · ${isRu ? 'мягкий' : 'yumshoq'}` : `[м] · ${isRu ? 'твёрдый' : 'qattiq'}`}
              </text>
            </svg>
          </button>
          <div className="w-full">
            <h1 className="font-display text-[28px] font-extrabold leading-tight text-pfg">
              {isRu ? 'Твёрдые и мягкие' : 'Qattiq va yumshoq undoshlar'}
            </h1>
            <p className="mt-2.5 text-[17px] leading-[1.5] text-pmuted">
              {isRu ? 'Нажмите на слово выше, чтобы сравнить твёрдый [м] и мягкий [м’].' : 'Qattiq [м] va yumshoq [м’] farqini eshitish uchun yuqoridagi so‘zni bosing.'}
            </p>
          </div>
        </div>
      )}

      {step === 'soft_vowels' && (
        <div className="flex flex-col gap-5">
          <p className="text-[19px] font-extrabold leading-snug text-pfg">
            {isRu ? 'Выберите 3 гласные, которые делают согласный МЯГКИМ.' : 'Undoshni YUMSHOQ qiladigan 3 ta unlini tanlang.'}
          </p>
          <div className="grid grid-cols-3 gap-3">
            {['Е', 'А', 'Ё', 'О', 'Я', 'Ы'].map((ch) => {
              const on = picked.includes(ch)
              const isSoftV = ch === 'Е' || ch === 'Ё' || ch === 'Я'
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => toggle(ch)}
                  className={cn(
                    'h-16 cursor-pointer rounded-2xl border-2 font-display text-[24px] font-black transition-transform',
                    checked === 'correct' && isSoftV
                      ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess'
                      : on
                        ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.16)] text-[#29cc57] -translate-y-1'
                        : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                  )}
                >
                  {ch}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {step === 'always_hard' && (
        <div className="flex flex-col gap-5">
          <p className="text-[19px] font-extrabold leading-snug text-pfg">
            {isRu ? 'Какие 3 согласных ВСЕГДА твёрдые?' : 'Qaysi 3 ta undosh DOIM qattiq bo‘ladi?'}
          </p>
          <div className="grid grid-cols-3 gap-3">
            {['Ж', 'Й', 'Ш', 'Ч', 'Ц', 'Щ'].map((ch) => {
              const on = picked.includes(ch)
              const isHard = ch === 'Ж' || ch === 'Ш' || ch === 'Ц'
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => toggle(ch)}
                  className={cn(
                    'h-16 cursor-pointer rounded-2xl border-2 font-display text-[24px] font-black transition-transform',
                    checked === 'correct' && isHard
                      ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess'
                      : on
                        ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary -translate-y-1'
                        : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                  )}
                >
                  {ch}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {step === 'summary' && (
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-[26px] font-extrabold text-pfg">
            {isRu ? 'Запомните 6 непарных' : '6 ta juftsiz undosh'}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border-2 border-pprimary bg-pcard p-4 text-center">
              <p className="text-[12px] font-extrabold uppercase text-pprimary">{isRu ? 'Всегда твёрдые' : 'Doim qattiq'}</p>
              <p className="mt-1.5 font-display text-[24px] font-black tracking-widest text-pfg">Ж Ш Ц</p>
            </div>
            <div className="rounded-2xl border-2 border-[#29cc57] bg-pcard p-4 text-center">
              <p className="text-[12px] font-extrabold uppercase text-[#29cc57]">{isRu ? 'Всегда мягкие' : 'Doim yumshoq'}</p>
              <p className="mt-1.5 font-display text-[24px] font-black tracking-widest text-pfg">Й Ч Щ</p>
            </div>
          </div>
        </div>
      )}
    </BrilliantPhase1Shell>
  )
}

/**
 * SECTION 3 — ЗВОНКИЕ И ГЛУХИЕ СОГЛАСНЫЕ
 * 3D Tuning Fork resonance → Devoicing transformer (лодка → [лотка], дуб → [дуп]) → Synthesis
 */
export function ZvonkieGlukhieInteractivePhase1({ onClose, onStartPractice }: Phase1LessonProps) {
  const isRu = useAppStore((s) => s.settings.language) === 'ru'
  const [stepIdx, setStepIdx] = useState(0)
  const [picked, setPicked] = useState<string[]>([])
  const [pulse, setPulse] = useState(0)
  const [checked, setChecked] = useState<'correct' | 'wrong' | null>(null)
  const [showExit, setShowExit] = useState(false)
  const [showWhy, setShowWhy] = useState(false)

  const steps = ['fork', 'devoice', 'voice_up', 'summary'] as const
  const step = steps[stepIdx]

  useEffect(() => {
    const id = window.setInterval(() => setPulse((p) => (p + 1) % 30), 65)
    return () => window.clearInterval(id)
  }, [])
  useEffect(() => () => stopSpeaking(), [])

  const checkAnswer = () => {
    let ok = false
    if (step === 'fork') ok = picked.length === 3 && ['Б', 'Д', 'З'].every((c) => picked.includes(c))
    else if (step === 'devoice') ok = picked[0] === 'т'
    else if (step === 'voice_up') ok = picked[0] === 'п'
    setChecked(ok ? 'correct' : 'wrong')
    playSound(ok ? 'correct' : 'incorrect')
    if (ok) haptics.success()
    else haptics.error()
  }

  const advance = () => {
    stopSpeaking()
    if (step === 'summary') { onStartPractice(); return }
    setChecked(null)
    setPicked([])
    setShowWhy(false)
    setStepIdx((i) => Math.min(steps.length - 1, i + 1))
  }

  const whyInfo: Phase1WhyInfo = step === 'devoice'
    ? {
        prompt: 'ЛОДКА → [ЛО ? КА]',
        answer: '[лотка]',
        explanation: isRu
          ? 'Звонкий [д] перед глухим [к] оглушается и произносится как [т].'
          : 'Jarangli [д] jarangsiz [к] oldida jarangsizlanib [т] kabi talaffuz qilinadi.',
      }
    : step === 'voice_up'
      ? {
          prompt: 'ДУБ → [ДУ ?]',
          answer: '[дуп]',
          explanation: isRu
            ? 'На конце слова парный звонкий [б] всегда оглушается в [п].'
            : 'So‘z oxirida juftli jarangli [б] doim jarangsiz [п] ga aylanadi.',
        }
      : {
          prompt: isRu ? 'Звонкие парные' : 'Jarangli juftli undoshlar',
          answer: 'Б, Д, З (6 пар: Б-П, В-Ф, Г-К, Д-Т, Ж-Ш, З-С)',
          explanation: isRu
            ? 'При звонких голосовые связки вибрируют; при глухих — только шум.'
            : 'Jaranglilarda ovoz paychalari tebranadi, jarangsizlarda esa faqat shovqin chiqadi.',
        }

  const r1 = 24 + (pulse % 15) * 2.4
  const op1 = Math.max(0.1, 1 - (pulse % 15) / 15)

  return (
    <BrilliantPhase1Shell
      stepIndex={stepIdx}
      totalSteps={steps.length}
      isInfoStep={step === 'summary'}
      isFinalStep={step === 'summary'}
      canCheck={picked.length > 0}
      checked={checked}
      showExit={showExit}
      setShowExit={setShowExit}
      showWhy={showWhy}
      setShowWhy={setShowWhy}
      whyInfo={whyInfo}
      onCheck={checkAnswer}
      onRetry={() => { setChecked(null); setPicked([]) }}
      onAdvance={advance}
      onClose={onClose}
    >
      {step === 'fork' && (
        <div className="flex flex-col items-center gap-5">
          <p className="w-full text-[19px] font-extrabold leading-snug text-pfg">
            {isRu ? 'Выберите 3 звонких согласных (связки вибрируют).' : 'Ovoz paychalari tebranadigan 3 ta jarangli harfni bosing.'}
          </p>

          <svg viewBox="0 0 130 120" className="size-[118px]" aria-hidden="true">
            <circle cx="65" cy="44" r={r1} fill="none" stroke="#29cc57" strokeWidth="3" opacity={op1} />
            <path d="M48 18 L48 58 Q48 76 65 76 Q82 76 82 58 L82 18 M65 76 L65 108" fill="none" stroke="#29cc57" strokeWidth="7" strokeLinecap="round" />
            <circle cx="65" cy="108" r="5.5" fill="#29cc57" />
          </svg>

          <div className="grid w-full grid-cols-3 gap-3">
            {['Б', 'П', 'Д', 'Т', 'З', 'С'].map((ch) => {
              const on = picked.includes(ch)
              const voiced = ch === 'Б' || ch === 'Д' || ch === 'З'
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => {
                    if (checked) return
                    speak(ch, 'ru')
                    playSound('assessment-click-option-1')
                    haptics.impact(voiced ? 'medium' : 'light')
                    setPicked((p) => (p.includes(ch) ? p.filter((x) => x !== ch) : [...p, ch]))
                  }}
                  className={cn(
                    'h-16 cursor-pointer rounded-2xl border-2 font-display text-[23px] font-black transition-transform',
                    checked === 'correct' && voiced
                      ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess'
                      : on
                        ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.16)] text-[#29cc57] -translate-y-1'
                        : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                  )}
                >
                  {ch}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {(step === 'devoice' || step === 'voice_up') && (
        <div className="flex flex-col items-center gap-6">
          <p className="w-full text-[19px] font-extrabold leading-snug text-pfg">
            {step === 'devoice'
              ? (isRu ? 'Как звучит буква Д в слове «ЛОДКА» перед глухим К?' : '«ЛОДКА» so‘zida Д harfi jarangsiz К oldida qanday eshitiladi?')
              : (isRu ? 'Как звучит буква Б на конце слова «ДУБ»?' : '«ДУБ» so‘zining oxirida Б harfi qanday eshitiladi?')}
          </p>

          <button
            type="button"
            onClick={() => speak(step === 'devoice' ? 'лодка' : 'дуб', 'ru')}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-psurface px-5 py-2 font-display text-[26px] font-black text-pfg"
          >
            <span>{step === 'devoice' ? `ЛО [${picked[0] ?? '?'}] КА` : `ДУ [${picked[0] ?? '?'}]`}</span>
            <Volume2 size={20} className="text-pprimary" />
          </button>

          <div className="grid w-full max-w-[260px] grid-cols-2 gap-4">
            {(step === 'devoice' ? (['д', 'т'] as const) : (['б', 'п'] as const)).map((s) => {
              const on = picked[0] === s
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => { if (!checked) { speak(s, 'ru'); playSound('assessment-click-option-1'); haptics.impact('light'); setPicked([s]) } }}
                  className={cn(
                    'h-16 cursor-pointer rounded-2xl border-2 font-display text-[25px] font-black transition-transform',
                    on ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary -translate-y-1' : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                  )}
                >
                  [{s}]
                </button>
              )
            })}
          </div>
        </div>
      )}

      {step === 'summary' && (
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-[26px] font-extrabold text-pfg">
            {isRu ? '6 пар + оглушение' : '6 juftlik va jarangsizlanish'}
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {['Б–П', 'В–Ф', 'Г–К', 'Д–Т', 'Ж–Ш', 'З–С'].map((pair) => (
              <span key={pair} className="grid h-12 place-items-center rounded-2xl border-2 border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.1)] font-display text-[17px] font-black text-pfg">
                {pair}
              </span>
            ))}
          </div>
          <p className="text-[15px] font-medium text-pmuted">
            {isRu ? 'Перед глухим и на конце слова звонкий оглушается: лодка → [лотка], дуб → [дуп].' : 'Jarangsiz oldida va so‘z oxirida jarangli jarangsizlanadi: лодка → [лотка], дуб → [дуп].'}
          </p>
        </div>
      )}
    </BrilliantPhase1Shell>
  )
}

/**
 * SECTION 4 — СОНОРНЫЕ СОГЛАСНЫЕ
 * Dark-Glass Oscilloscope → 5 glowing sonor orbs → Direct-Tap ЛИМОН word scanner → Synthesis → Real TopicCheck!
 */
export function SonornyeInteractivePhase1({ onClose, onStartPractice }: Phase1LessonProps) {
  const isRu = useAppStore((s) => s.settings.language) === 'ru'
  const [stepIdx, setStepIdx] = useState(0)
  const [picked, setPicked] = useState<string[]>([])
  const [lastPad, setLastPad] = useState('М')
  const [phase, setPhase] = useState(0)
  const [checked, setChecked] = useState<'correct' | 'wrong' | null>(null)
  const [showExit, setShowExit] = useState(false)
  const [showWhy, setShowWhy] = useState(false)

  const steps = ['wave', 'orbs', 'limon', 'summary'] as const
  const step = steps[stepIdx]

  useEffect(() => {
    const id = window.setInterval(() => setPhase((p) => (p + 1) % 360), 38)
    return () => window.clearInterval(id)
  }, [])
  useEffect(() => () => stopSpeaking(), [])

  const pads = [
    { ch: 'М', sonor: true, voice: 86 },
    { ch: 'П', sonor: false, voice: 16 },
    { ch: 'Р', sonor: true, voice: 82 },
    { ch: 'К', sonor: false, voice: 14 },
  ] as const

  const limon = [
    { id: '0', ch: 'Л', sonor: true },
    { id: '1', ch: 'И', sonor: false },
    { id: '2', ch: 'М', sonor: true },
    { id: '3', ch: 'О', sonor: false },
    { id: '4', ch: 'Н', sonor: true },
  ] as const

  const activePad = pads.find((p) => p.ch === lastPad) ?? pads[0]
  const pts: string[] = []
  for (let i = 0; i <= 54; i++) {
    const x = 14 + (i / 54) * 292
    const t = (i / 54) * Math.PI * 4.5 + (phase * Math.PI) / 16
    const y = activePad.sonor
      ? 56 + Math.sin(t) * 26
      : 56 + (Math.sin(t * 3.1) * 11 + ((i % 2 === 0 ? 1 : -1) * 7))
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`)
  }

  const checkAnswer = () => {
    let ok = false
    if (step === 'wave') ok = picked.length === 2 && picked.includes('М') && picked.includes('Р')
    else if (step === 'limon') ok = picked.length === 3 && ['0', '2', '4'].every((id) => picked.includes(id))
    setChecked(ok ? 'correct' : 'wrong')
    playSound(ok ? 'correct' : 'incorrect')
    if (ok) haptics.success()
    else haptics.error()
  }

  const advance = () => {
    stopSpeaking()
    if (step === 'summary') { onStartPractice(); return }
    setChecked(null)
    setPicked([])
    setShowWhy(false)
    setStepIdx((i) => Math.min(steps.length - 1, i + 1))
  }

  const whyInfo: Phase1WhyInfo = step === 'wave'
    ? {
        prompt: isRu ? 'Где голос сильнее шума?' : 'Qaysilarida ovoz shovqindan ustun?',
        answer: 'М, Р',
        explanation: isRu
          ? 'В сонорных (Й, Л, М, Н, Р) голос преобладает над шумом. П и К — глухие.'
          : 'Sonor undoshlarda (Й, Л, М, Н, Р) ovoz shovqindan kuchli. П va К — jarangsiz.',
      }
    : {
        prompt: 'Л И М О Н',
        answer: 'Л, М, Н',
        explanation: isRu
          ? 'И и О — гласные; а Л, М, Н входят в пятёрку сонорных (Й, Л, М, Н, Р).'
          : 'И va О — unlilar; Л, М, Н esa 5 ta sonor undosh (Й, Л, М, Н, Р) tarkibiga kiradi.',
      }

  return (
    <BrilliantPhase1Shell
      stepIndex={stepIdx}
      totalSteps={steps.length}
      isInfoStep={step === 'orbs' || step === 'summary'}
      isFinalStep={step === 'summary'}
      canCheck={picked.length > 0}
      checked={checked}
      showExit={showExit}
      setShowExit={setShowExit}
      showWhy={showWhy}
      setShowWhy={setShowWhy}
      whyInfo={whyInfo}
      onCheck={checkAnswer}
      onRetry={() => { setChecked(null); setPicked([]) }}
      onAdvance={advance}
      onClose={onClose}
    >
      {step === 'wave' && (
        <div className="flex flex-col gap-5">
          <div>
            <h1 className="font-display text-[28px] font-extrabold leading-tight text-pfg">
              {isRu ? 'Сонорные согласные' : 'Sonor undoshlar'}
            </h1>
            <p className="mt-2 text-[17px] leading-[1.5] text-pmuted">
              {isRu ? 'Нажмите 2 буквы, где голос преобладает над шумом.' : 'Ovoz shovqindan kuchli chiqadigan 2 ta harfni bosing.'}
            </p>
          </div>

          <div className="overflow-hidden rounded-3xl border-2 border-pline bg-psurface p-3.5">
            <div className="mb-1 flex items-center justify-between text-[12px] font-extrabold">
              <span className={activePad.sonor ? 'text-[#29cc57]' : 'text-pmuted'}>{activePad.ch} · {activePad.voice}%</span>
              <span className="text-pmuted">{activePad.sonor ? (isRu ? 'Голос' : 'Ovoz') : (isRu ? 'Шум' : 'Shovqin')}</span>
            </div>
            <svg viewBox="0 0 320 112" className="h-[104px] w-full" aria-hidden="true">
              <line x1="10" y1="56" x2="310" y2="56" stroke="#262932" strokeWidth="1.5" strokeDasharray="4 6" />
              <path d={pts.join(' ')} fill="none" stroke={activePad.sonor ? '#29cc57' : '#8a8a93'} strokeWidth={activePad.sonor ? 4 : 2.5} strokeLinecap="round" />
            </svg>
          </div>

          <div className="grid grid-cols-4 gap-3">
            {pads.map((p) => {
              const on = picked.includes(p.ch)
              return (
                <button
                  key={p.ch}
                  type="button"
                  onClick={() => {
                    if (checked) return
                    setLastPad(p.ch)
                    speak(p.ch, 'ru')
                    playSound('assessment-click-option-1')
                    haptics.impact('light')
                    setPicked((prev) => (prev.includes(p.ch) ? prev.filter((x) => x !== p.ch) : [...prev, p.ch]))
                  }}
                  className={cn(
                    'h-16 cursor-pointer rounded-2xl border-2 font-display text-[24px] font-black transition-transform',
                    checked === 'correct' && p.sonor
                      ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess'
                      : on
                        ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.16)] text-[#29cc57] -translate-y-1'
                        : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                  )}
                >
                  {p.ch}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {step === 'orbs' && (
        <div className="flex flex-col gap-6">
          <p className="text-[19px] font-medium leading-[1.55] text-pfg">
            {isRu ? 'В русском языке ровно 5 сонорных согласных — они всегда звонкие и не имеют глухой пары:' : 'Rus tilida atigi 5 ta sonor undosh bor — ular doim jarangli va jarangsiz juftiga ega emas:'}
          </p>
          <div className="grid w-full grid-cols-5 gap-2 py-3">
            {['Й', 'Л', 'М', 'Н', 'Р'].map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => { speak(ch, 'ru'); playSound('assessment-click-option-1'); haptics.impact('light') }}
                className="grid h-14 w-full cursor-pointer place-items-center rounded-full border-2 border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.16)] font-display text-[20px] font-black text-[#29cc57] active:scale-95"
              >
                {ch}
              </button>
            ))}
          </div>
          <p className="text-center text-[14.5px] font-bold text-pmuted">
            {isRu ? 'Фраза для памяти: «Минеральный»' : 'Eslab qolish so‘zi: «Минеральный»'}
          </p>
        </div>
      )}

      {step === 'limon' && (
        <div className="flex flex-col gap-6">
          <p className="text-[20px] font-extrabold leading-snug text-pfg">
            {isRu ? 'Нажмите все сонорные буквы в слове «ЛИМОН».' : '«ЛИМОН» so‘zidagi barcha sonor harflarni bosing.'}
          </p>
          <div className="grid w-full grid-cols-5 gap-2 py-2">
            {limon.map((item) => {
              const on = picked.includes(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (checked) return
                    speak(item.ch, 'ru')
                    playSound('assessment-click-option-1')
                    haptics.impact('light')
                    setPicked((prev) => (prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]))
                  }}
                  className={cn(
                    'grid h-16 w-full cursor-pointer place-items-center rounded-2xl border-2 font-display text-[22px] font-black transition-transform',
                    checked === 'correct' && item.sonor
                      ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess'
                      : on
                        ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary -translate-y-1'
                        : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                  )}
                >
                  {item.ch}
                </button>
              )
            })}
          </div>
          {picked.length > 0 && !checked && (
            <div className="flex justify-end">
              <button type="button" onClick={() => setPicked([])} className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-bold text-pmuted">
                <RotateCcw size={14} /> {isRu ? 'Сначала' : 'Qaytadan'}
              </button>
            </div>
          )}
        </div>
      )}

      {step === 'summary' && (
        <div className="flex flex-col gap-5">
          <h2 className="font-display text-[26px] font-extrabold text-pfg">
            {isRu ? 'Пятёрка сонорных готова!' : '5 ta sonor o‘zlashtirildi!'}
          </h2>
          <div className="flex justify-center gap-2.5">
            {['Й', 'Л', 'М', 'Н', 'Р'].map((ch) => (
              <span key={ch} className="grid size-12 place-items-center rounded-2xl border-2 border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.14)] font-display text-[20px] font-black text-[#29cc57]">
                {ch}
              </span>
            ))}
          </div>
          <p className="text-[15.5px] leading-relaxed text-pmuted">
            {isRu ? 'Всегда звонкие и не имеют глухой пары: Й, Л, М, Н, Р.' : 'Doim jarangli va jarangsiz juftiga ega emas: Й, Л, М, Н, Р.'}
          </p>
        </div>
      )}
    </BrilliantPhase1Shell>
  )
}
