import { useEffect, useState } from 'react'
import { RotateCcw, Volume2 } from 'lucide-react'
import { useAppStore } from '../../shared/store/useAppStore'
import { cn } from '../../shared/lib/cn'
import { speak, stopSpeaking } from '../../shared/lib/speech'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import { BrilliantPhase1Shell, type Phase1WhyInfo } from './BrilliantPhase1Shell'

interface ZvukiBukvyInteractivePhase1Props {
  onClose: () => void
  onStartPractice: () => void
}

type StepId = 'intro' | 'dom' | 'yozh' | 'reveal' | 'den' | 'solnce' | 'summary'
const STEPS: readonly StepId[] = ['intro', 'dom', 'yozh', 'reveal', 'den', 'solnce', 'summary']
const NUMBER_BANK = [2, 3, 4, 5] as const

function LiveWordScale({
  word,
  lettersCount,
  soundsCount,
  status,
  isRu,
}: {
  word: string
  lettersCount: number
  soundsCount: number
  status: 'idle' | 'correct' | 'wrong'
  isRu: boolean
}) {
  const diff = soundsCount - lettersCount
  const tiltDeg = diff > 0 ? 11 : diff < 0 ? -11 : 0

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={() => { speak(word, 'ru'); haptics.impact('light') }}
        className="mb-2 inline-flex cursor-pointer items-center gap-2 rounded-full bg-psurface px-4 py-1.5 font-display text-[22px] font-black tracking-wide text-pfg active:scale-95"
      >
        <span>{word}</span>
        <Volume2 size={18} className="text-pprimary" />
      </button>

      <svg viewBox="0 0 340 184" className="h-[178px] w-full max-w-[340px]" aria-hidden="true">
        <defs>
          <linearGradient id="zbBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6584ff" />
            <stop offset="100%" stopColor="#2f49ec" />
          </linearGradient>
          <linearGradient id="zbGreen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4be374" />
            <stop offset="100%" stopColor="#1fa645" />
          </linearGradient>
        </defs>

        <path d="M116 168 Q170 154 224 168 L232 178 Q170 182 108 178 Z" fill="url(#zbBlue)" />
        <rect x="163" y="72" width="14" height="94" rx="7" fill="url(#zbBlue)" />
        <circle cx="170" cy="70" r="11" fill="#89a2ff" stroke="#2f49ec" strokeWidth="3" />

        <g
          style={{
            transform: `rotate(${tiltDeg}deg)`,
            transformOrigin: '170px 70px',
            transition: 'transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <rect x="52" y="65" width="236" height="10" rx="5" fill="url(#zbBlue)" />

          <line x1="78" y1="75" x2="78" y2="118" stroke="#6584ff" strokeWidth="3.5" />
          <path d="M26 118 Q78 136 130 118 Z" fill="url(#zbBlue)" />
          {Array.from({ length: lettersCount }).map((_, i) => {
            const x = 78 - ((lettersCount - 1) * 20) / 2 + i * 20
            return (
              <rect
                key={`l-${i}`}
                x={x - 8.5}
                y="94"
                width="17"
                height="22"
                rx="5"
                fill="#2c3760"
                stroke={status === 'correct' ? '#4be374' : status === 'wrong' ? '#f6b31f' : '#7c96ff'}
                strokeWidth="2.2"
              />
            )
          })}

          <line x1="262" y1="75" x2="262" y2="118" stroke="#4be374" strokeWidth="3.5" />
          <path d="M210 118 Q262 136 314 118 Z" fill="url(#zbGreen)" />
          {Array.from({ length: soundsCount }).map((_, i) => {
            const x = 262 - ((soundsCount - 1) * 22) / 2 + i * 22
            return (
              <circle
                key={`s-${i}`}
                cx={x}
                cy="104"
                r="10.5"
                fill="#133d21"
                stroke={status === 'wrong' ? '#f6b31f' : '#4be374'}
                strokeWidth="2.4"
              />
            )
          })}
        </g>

        <text x="78" y="176" textAnchor="middle" fill="#8fa3e8" fontSize="11.5" fontWeight="900">
          {isRu ? `БУКВЫ: ${lettersCount || '?'}` : `HARF: ${lettersCount || '?'}`}
        </text>
        <text x="262" y="176" textAnchor="middle" fill="#4be374" fontSize="11.5" fontWeight="900">
          {isRu ? `ЗВУКИ: ${soundsCount || '?'}` : `TOVUSH: ${soundsCount || '?'}`}
        </text>
      </svg>
    </div>
  )
}

export function ZvukiBukvyInteractivePhase1({
  onClose,
  onStartPractice,
}: ZvukiBukvyInteractivePhase1Props) {
  const lang = useAppStore((s) => s.settings.language)
  const isRu = lang === 'ru'

  const [stepIdx, setStepIdx] = useState(0)
  const [introAlt, setIntroAlt] = useState(false)
  const [slotA, setSlotA] = useState<number | null>(null)
  const [slotB, setSlotB] = useState<number | null>(null)
  const [silentIdx, setSilentIdx] = useState<number | null>(null)
  const [checked, setChecked] = useState<'correct' | 'wrong' | null>(null)
  const [showExit, setShowExit] = useState(false)
  const [showWhy, setShowWhy] = useState(false)

  const step = STEPS[stepIdx]

  useEffect(() => {
    if (step !== 'intro') return
    const id = window.setInterval(() => setIntroAlt((v) => !v), 1700)
    return () => window.clearInterval(id)
  }, [step])

  useEffect(() => {
    if (step === 'dom') speak('дом', 'ru')
    else if (step === 'yozh') speak('ёж', 'ru')
    else if (step === 'den') speak('день', 'ru')
    else if (step === 'solnce') speak('солнце', 'ru')
    return () => stopSpeaking()
  }, [step])

  const pickNumber = (n: number) => {
    if (checked) return
    haptics.impact('light')
    playSound('assessment-click-option-1')
    if (slotA === null) setSlotA(n)
    else if (slotB === null) setSlotB(n)
    else {
      setSlotA(n)
      setSlotB(null)
    }
  }

  const resetInputs = () => {
    setSlotA(null)
    setSlotB(null)
    setSilentIdx(null)
    setChecked(null)
  }

  const canCheck = step === 'solnce' ? silentIdx !== null : slotA !== null && slotB !== null

  const checkAnswer = () => {
    if (!canCheck || checked) return
    let ok = false
    if (step === 'dom') ok = slotA === 3 && slotB === 3
    else if (step === 'yozh') ok = slotA === 2 && slotB === 3
    else if (step === 'den') ok = slotA === 4 && slotB === 3
    else if (step === 'solnce') ok = silentIdx === 2
    setChecked(ok ? 'correct' : 'wrong')
    playSound(ok ? 'correct' : 'incorrect')
    if (ok) haptics.success()
    else haptics.error()
  }

  const advance = () => {
    stopSpeaking()
    if (step === 'summary') {
      onStartPractice()
      return
    }
    resetInputs()
    setShowWhy(false)
    setStepIdx((i) => Math.min(STEPS.length - 1, i + 1))
  }

  const isScaleStep = step === 'dom' || step === 'yozh' || step === 'den'
  const scaleWord = step === 'dom' ? 'ДОМ' : step === 'yozh' ? 'ЁЖ' : 'ДЕНЬ'

  const whyInfo: Phase1WhyInfo = (() => {
    if (step === 'dom') {
      return {
        prompt: 'ДОМ',
        answer: isRu ? '3 буквы, 3 звука [д о м]' : '3 ta harf, 3 ta tovush [д о м]',
        explanation: isRu
          ? 'В слове «дом» каждая буква обозначает ровно один звук: Д-[д], О-[о], М-[м].'
          : '«Дом» so‘zida har bir harf bitta tovushni bildiradi: Д-[д], О-[о], М-[м].',
      }
    }
    if (step === 'yozh') {
      return {
        prompt: 'ЁЖ',
        answer: isRu ? '2 буквы, 3 звука [й’ о ш]' : '2 ta harf, 3 ta tovush [й’ о ш]',
        explanation: isRu
          ? 'В начале слова буква Ё даёт два звука [й’] + [о], поэтому звуков больше, чем букв.'
          : 'So‘z boshida Ё harfi ikkita tovush ([й’] + [о]) beradi, shuning uchun tovushlar harflardan ko‘p.',
      }
    }
    if (step === 'den') {
      return {
        prompt: 'ДЕНЬ',
        answer: isRu ? '4 буквы, 3 звука [д’ э н’]' : '4 ta harf, 3 ta tovush [д’ э н’]',
        explanation: isRu
          ? 'Мягкий знак (Ь) звука не обозначает — он только смягчает предыдущий согласный.'
          : 'Yumshatish belgisi (Ь) tovush bermaydi — u faqat oldingi undoshni yumshatadi.',
      }
    }
    return {
      prompt: 'СОЛНЦЕ',
      answer: isRu ? 'Буква Л не произносится [сонцэ]' : 'Л harfi talaffuz qilinmaydi [сонцэ]',
      explanation: isRu
        ? 'В слове «солнце» 6 букв, но 5 звуков — согласная Л является непроизносимой.'
        : '«Солнце» so‘zida 6 ta harf, lekin 5 ta tovush bor — Л harfi o‘qilmaydi.',
    }
  })()

  return (
    <BrilliantPhase1Shell
      stepIndex={stepIdx}
      totalSteps={STEPS.length}
      isInfoStep={step === 'intro' || step === 'reveal' || step === 'summary'}
      isFinalStep={step === 'summary'}
      canCheck={canCheck}
      checked={checked}
      showExit={showExit}
      setShowExit={setShowExit}
      showWhy={showWhy}
      setShowWhy={setShowWhy}
      whyInfo={whyInfo}
      onCheck={checkAnswer}
      onRetry={resetInputs}
      onAdvance={advance}
      onClose={onClose}
    >
      {step === 'intro' && (
        <div className="flex flex-col gap-5">
          <LiveWordScale
            word={introAlt ? 'ЁЖ' : 'ДОМ'}
            lettersCount={introAlt ? 2 : 3}
            soundsCount={3}
            status="idle"
            isRu={isRu}
          />
          <h1 className="font-display text-[30px] font-extrabold leading-tight tracking-tight text-pfg">
            {isRu ? 'Звуки и буквы' : 'Tovushlar va harflar'}
          </h1>
          <p className="text-[18px] leading-[1.55] text-pmuted">
            {isRu
              ? 'Почему в слове «ЁЖ» всего 2 буквы, но целых 3 звука? Сейчас проверим на весах.'
              : 'Nega «ЁЖ» so‘zida atigi 2 ta harf, lekin 3 ta tovush bor? Hozir tarozida sinab ko‘ramiz.'}
          </p>
        </div>
      )}

      {isScaleStep && (
        <div className="flex flex-col gap-4">
          <p className="text-[19px] font-extrabold leading-snug text-pfg">
            {step === 'dom' && (isRu ? 'Сколько букв и сколько звуков в слове «ДОМ»?' : '«ДОМ» so‘zida nechta harf va nechta tovush bor?')}
            {step === 'yozh' && (isRu ? 'А теперь слово «ЁЖ» — послушайте начало [й’о]!' : 'Endi «ЁЖ» so‘zini sinab ko‘ring — boshida [й’о] eshitiladi!')}
            {step === 'den' && (isRu ? 'В слове «ДЕНЬ» есть Ь. Сколько букв и звуков?' : '«ДЕНЬ» so‘zida Ь bor. Nechta harf va nechta tovush?')}
          </p>

          <LiveWordScale
            word={scaleWord}
            lettersCount={slotA ?? 0}
            soundsCount={slotB ?? 0}
            status={checked ?? 'idle'}
            isRu={isRu}
          />

          <div className="relative rounded-2xl border-2 border-pline bg-pcanvas p-4">
            {checked === 'correct' && (
              <span
                aria-hidden="true"
                className=" absolute -top-2.5 -right-2.5 grid size-6 place-items-center rounded-md bg-[#21c65b] text-[#141414]"
              >
                <span className="text-[13px] font-black">✓</span>
              </span>
            )}
            {checked === 'wrong' && (
              <button
                type="button"
                onClick={resetInputs}
                aria-label={isRu ? 'Сбросить' : 'Tozalash'}
                className="absolute -top-2.5 -right-2.5 grid size-6 cursor-pointer place-items-center rounded-md bg-[#eab308] text-[#141414]"
              >
                <span className="text-[13px] font-black">✕</span>
              </button>
            )}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => { if (!checked) setSlotA(null) }}
                className={cn(
                  'flex h-14 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 font-bold transition-colors',
                  checked === 'correct'
                    ? 'border-[#21c65b] bg-[rgb(var(--p-success-rgb)/0.14)] text-psuccess'
                    : checked === 'wrong'
                      ? 'border-plineStrong bg-psurface text-pfg'
                      : slotA !== null
                        ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.12)] text-pfg'
                        : 'border-pline bg-psurface text-pmuted',
                )}
              >
                <span className="text-[13px]">{isRu ? 'Букв:' : 'Harf:'}</span>
                <span className="font-display text-[22px] font-black tabular-nums">{slotA ?? '?'}</span>
              </button>

              <button
                type="button"
                onClick={() => { if (!checked) setSlotB(null) }}
                className={cn(
                  'flex h-14 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 font-bold transition-colors',
                  checked === 'correct'
                    ? 'border-[#21c65b] bg-[rgb(var(--p-success-rgb)/0.14)] text-psuccess'
                    : checked === 'wrong'
                      ? 'border-plineStrong bg-psurface text-pfg'
                      : slotB !== null
                        ? 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.12)] text-pfg'
                        : 'border-pline bg-psurface text-pmuted',
                )}
              >
                <span className="text-[13px]">{isRu ? 'Звуков:' : 'Tovush:'}</span>
                <span className="font-display text-[22px] font-black tabular-nums">{slotB ?? '?'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-psurface p-3.5">
            <div className="grid grid-cols-4 gap-2.5">
              {NUMBER_BANK.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => pickNumber(n)}
                  className="h-14 cursor-pointer rounded-xl border-2 border-plineStrong bg-pcard font-display text-[21px] font-extrabold text-pfg shadow-[0_4px_0_var(--p-line)] transition-transform active:translate-y-[2px] active:shadow-none"
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {(slotA !== null || slotB !== null) && !checked && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={resetInputs}
                className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-bold text-pmuted hover:text-pfg"
              >
                <RotateCcw size={14} />
                {isRu ? 'Сначала' : 'Qaytadan'}
              </button>
            </div>
          )}
        </div>
      )}

      {step === 'reveal' && (
        <div className="flex flex-col gap-6">
          <LiveWordScale word="ЁЖ" lettersCount={2} soundsCount={3} status="correct" isRu={isRu} />
          <p className="text-[20px] font-medium leading-[1.55] text-pfg">
            {isRu
              ? 'Буквы мы видим и пишем, а звуки — слышим и произносим. Их количество не всегда совпадает!'
              : 'Harflarni ko‘ramiz va yozamiz, tovushlarni esa eshitamiz va talaffuz qilamiz. Ularning soni har doim ham teng bo‘lavermaydi!'}
          </p>
        </div>
      )}

      {step === 'solnce' && (
        <div className="flex flex-col items-center gap-6">
          <p className="w-full text-[20px] font-extrabold leading-snug text-pfg">
            {isRu
              ? 'В слове «СОЛНЦЕ» 6 букв, но 5 звуков. Нажмите на букву, которая НЕ звучит.'
              : '«СОЛНЦЕ» so‘zida 6 ta harf, lekin 5 ta tovush bor. O‘qilmaydigan harfni bosing.'}
          </p>

          <div className="flex items-center justify-center gap-2 py-2">
            {['С', 'О', 'Л', 'Н', 'Ц', 'Е'].map((ch, idx) => {
              const picked = silentIdx === idx
              const isSilent = idx === 2
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (checked) return
                    setSilentIdx(idx)
                    speak('солнце', 'ru')
                    playSound('assessment-click-option-1')
                    haptics.impact('light')
                  }}
                  className={cn(
                    'grid h-16 w-12 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[23px] font-black transition-all',
                    checked === 'correct' && isSilent
                      ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess line-through opacity-75'
                      : checked === 'wrong' && picked
                        ? 'border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.16)] text-[#f6b31f]'
                        : picked
                          ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.18)] text-pprimary -translate-y-1.5 shadow-[0_4px_0_rgb(var(--p-primary-rgb)/0.4)]'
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
        <div className="flex flex-col gap-5">
          <h2 className="font-display text-[26px] font-extrabold leading-tight text-pfg">
            {isRu ? 'Три главных случая' : 'Uchta asosiy holat'}
          </h2>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between rounded-2xl border-2 border-pline bg-pcard px-4 py-3">
              <span className="font-display text-[19px] font-black text-pfg">ДОМ</span>
              <span className="text-[14px] font-extrabold text-pprimary">3 = 3 · [д о м]</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border-2 border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.1)] px-4 py-3">
              <span className="font-display text-[19px] font-black text-pfg">ЁЖ</span>
              <span className="text-[14px] font-extrabold text-[#29cc57]">2 &lt; 3 · [й’ о ш]</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border-2 border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.1)] px-4 py-3">
              <span className="font-display text-[19px] font-black text-pfg">ДЕНЬ</span>
              <span className="text-[14px] font-extrabold text-[#f6b31f]">4 &gt; 3 · [д’ э н’]</span>
            </div>
          </div>

          <p className="text-[15.5px] leading-relaxed text-pmuted">
            {isRu
              ? 'В русском алфавите 33 буквы: 10 гласных, 21 согласная, а также Ь и Ъ.'
              : 'Rus alifbosida 33 ta harf bor: 10 unli, 21 undosh hamda Ь va Ъ.'}
          </p>
        </div>
      )}
    </BrilliantPhase1Shell>
  )
}
