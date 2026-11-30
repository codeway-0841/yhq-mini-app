import { useEffect, useState } from 'react'
import { Flag, RotateCcw } from 'lucide-react'
import { useAppStore } from '../../shared/store/useAppStore'
import { useT } from '../../shared/i18n'
import { cn } from '../../shared/lib/cn'
import { speak, stopSpeaking } from '../../shared/lib/speech'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import { registerModal } from '../../shared/lib/navigation'
import {
  BrilliantExitDialog,
  BrilliantWhyModal,
} from '../../shared/components/BrilliantLessonChrome'
import {
  BrilliantConfettiBurstIcon,
  BrilliantMissedTargetIcon,
  BrilliantPracticeHeader,
} from '../../shared/components/BrilliantPracticeChrome'
import { PathMascot } from '../lessons'

interface ShipyashieInteractivePhase1Props {
  onClose: () => void
  onStartPractice: () => void
}

type StepId = 'intro' | 'discover' | 'classify' | 'lock' | 'summary'
const STEPS: readonly StepId[] = ['intro', 'discover', 'classify', 'lock', 'summary']

const DECK = [
  { ch: 'Ж', hiss: true },
  { ch: 'С', hiss: false },
  { ch: 'Ш', hiss: true },
  { ch: 'З', hiss: false },
  { ch: 'Ч', hiss: true },
  { ch: 'Ц', hiss: false },
  { ch: 'Щ', hiss: true },
] as const

const CLASSIFY_OPTIONS = [
  { id: 'a', uz: 'Щ — shipillovchi, Ц — hushtakli', ru: 'Щ — шипящий, Ц — свистящий', ok: true },
  { id: 'b', uz: 'Ikkalasi ham shipillovchi', ru: 'Оба шипящие', ok: false },
  { id: 'c', uz: 'Щ — hushtakli, Ц — shipillovchi', ru: 'Щ — свистящий, Ц — шипящий', ok: false },
] as const

/** Step 1: Auto-playing 3D Hero Illustration (Hiss Cloud vs Whistle Jet) */
function HeroSoundStage({ isRu }: { isRu: boolean }) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => (t + 1) % 4), 1200)
    return () => window.clearInterval(id)
  }, [])

  const hissLetters = ['Ж', 'Ш', 'Ч', 'Щ'] as const
  const whistleLetters = ['З', 'С', 'Ц'] as const
  const activeHiss = hissLetters[tick % hissLetters.length]
  const activeWhistle = whistleLetters[tick % whistleLetters.length]

  return (
    <svg viewBox="0 0 360 220" className="mx-auto h-[216px] w-full max-w-[360px]" aria-hidden="true">
      <defs>
        <linearGradient id="shipAmber" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffd166" />
          <stop offset="100%" stopColor="#e09900" />
        </linearGradient>
        <linearGradient id="shipBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6584ff" />
          <stop offset="100%" stopColor="#2f49ec" />
        </linearGradient>
      </defs>

      {/* Left 3D Emitter: Шипящие (Amber layered arcs) */}
      <g>
        <rect x="18" y="24" width="150" height="172" rx="28" fill="#231d12" stroke="#f6b31f" strokeWidth="2.5" />
        <path d="M58 78 Q93 52 128 78" fill="none" stroke="#f6b31f" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
        <path d="M68 92 Q93 74 118 92" fill="none" stroke="#f6b31f" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        <rect x="65" y="102" width="56" height="56" rx="18" fill="url(#shipAmber)" />
        <text x="93" y="140" textAnchor="middle" fill="#141414" fontSize="30" fontWeight="900">{activeHiss}</text>
        <text x="93" y="182" textAnchor="middle" fill="#f6b31f" fontSize="12" fontWeight="900">
          {isRu ? 'ШИПЯЩИЕ' : 'SHIPILLOVCHI'}
        </text>
      </g>

      {/* Right 3D Emitter: Свистящие (Blue crisp rings) */}
      <g>
        <rect x="192" y="24" width="150" height="172" rx="28" fill="#131a2e" stroke="#4d6eff" strokeWidth="2.5" />
        <circle cx="267" cy="78" r="22" fill="none" stroke="#4d6eff" strokeWidth="3" strokeDasharray="5 5" opacity="0.65" />
        <circle cx="267" cy="78" r="11" fill="none" stroke="#89a2ff" strokeWidth="3" />
        <rect x="239" y="102" width="56" height="56" rx="18" fill="url(#shipBlue)" />
        <text x="267" y="140" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="900">{activeWhistle}</text>
        <text x="267" y="182" textAnchor="middle" fill="#89a2ff" fontSize="12" fontWeight="900">
          {isRu ? 'СВИСТЯЩИЕ' : 'HUSHTAKLI'}
        </text>
      </g>
    </svg>
  )
}

export function ShipyashieInteractivePhase1({
  onClose,
  onStartPractice,
}: ShipyashieInteractivePhase1Props) {
  const lang = useAppStore((s) => s.settings.language)
  const tt = useT(lang)
  const isRu = lang === 'ru'

  const [stepIdx, setStepIdx] = useState(0)
  const [selected, setSelected] = useState<string[]>([])
  const [checked, setChecked] = useState<'correct' | 'wrong' | null>(null)
  const [showExit, setShowExit] = useState(false)
  const [showWhy, setShowWhy] = useState(false)

  const step = STEPS[stepIdx]
  const progressPct = Math.round(((stepIdx + 1) / STEPS.length) * 100)

  useEffect(() => {
    const id = Symbol('shipyashie-phase1')
    return registerModal(id, () => setShowExit(true))
  }, [])

  useEffect(() => () => stopSpeaking(), [])

  const toggleItem = (id: string, say?: string) => {
    if (checked) return
    if (say) speak(say, 'ru')
    haptics.impact('light')
    if (step === 'discover') {
      setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    } else {
      setSelected([id])
    }
  }

  const checkAnswer = () => {
    if (selected.length === 0 || checked) return
    let ok = false
    if (step === 'discover') {
      const target = ['Ж', 'Ш', 'Ч', 'Щ']
      ok = selected.length === target.length && target.every((c) => selected.includes(c))
    } else if (step === 'classify') {
      ok = selected[0] === 'a'
    } else if (step === 'lock') {
      ok = selected[0] === 'Ё'
    }
    setChecked(ok ? 'correct' : 'wrong')
    playSound(ok ? 'success' : 'error')
    if (ok) haptics.success()
    else haptics.error()
  }

  const advance = () => {
    stopSpeaking()
    if (step === 'summary') {
      onStartPractice()
      return
    }
    setChecked(null)
    setSelected([])
    setShowWhy(false)
    setStepIdx((i) => Math.min(STEPS.length - 1, i + 1))
  }

  const isInfoStep = step === 'intro' || step === 'summary'
  const dockState = checked === 'correct' ? 'correct' : checked === 'wrong' ? 'phase2-wrong' : 'exercise'

  const whyInfo = (() => {
    if (step === 'discover') {
      return {
        prompt: isRu ? 'Выберите 4 шипящих согласных' : '4 ta shipillovchi undoshni tanlang',
        answer: 'Ж, Ш, Ч, Щ',
        explanation: isRu
          ? 'В русском языке 4 шипящих: Ж, Ш, Ч, Щ. А З, С, Ц — это свистящие.'
          : 'Rus tilida 4 ta shipillovchi bor: Ж, Ш, Ч, Щ. З, С, Ц esa hushtakli undoshlardir.',
      }
    }
    if (step === 'classify') {
      return {
        prompt: isRu ? 'Щука и Цапля' : '«ЩУКА» va «ЦАПЛЯ»',
        answer: isRu ? 'Щ — шипящий, Ц — свистящий' : 'Щ — shipillovchi, Ц — hushtakli',
        explanation: isRu
          ? 'Щ относится к четвёрке шипящих (Ж, Ш, Ч, Щ), а Ц — к тройке свистящих (З, С, Ц).'
          : 'Щ shipillovchilar to‘rtligiga (Ж, Ш, Ч, Щ), Ц esa hushtaklilar uchligiga (З, С, Ц) kiradi.',
      }
    }
    return {
      prompt: 'Ш [ ? ] П О Т',
      answer: 'ШЁПОТ (Ё)',
      explanation: isRu
        ? 'Если можно подобрать родственное слово с Е (шептать), после шипящего пишется Ё. Исключения: шорох, шов, крыжовник.'
        : 'Agar Е bilan o‘zakdosh so‘z topilsa (шептать), shipillovchidan keyin Ё yoziladi. Istisnolar: шорох, шов, крыжовник.',
    }
  })()

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-pcanvas text-pfg">
      <BrilliantPracticeHeader
        currentIndex={0}
        total={5}
        answeredCount={0}
        outcomes={{}}
        onClose={() => setShowExit(true)}
        closeLabel={tt('darslikClose')}
        language={lang}
        progressPct={progressPct}
        dots={[{}, {}, {}]}
        streakHot={stepIdx >= 3}
      />

      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center overflow-y-auto px-5 py-4">
        {/* STEP 1: HERO AUTO-PLAYING INTRO */}
        {step === 'intro' && (
          <div className="flex flex-col gap-6">
            <HeroSoundStage isRu={isRu} />
            <div>
              <h1 className="font-display text-[30px] font-extrabold leading-tight tracking-tight text-pfg">
                Шипящие и свистящие
              </h1>
              <p className="mt-3 text-[17.5px] leading-[1.55] text-pmuted">
                {isRu
                  ? 'Одни согласные звучат как мягкое «ш-ш», другие — как острый свист «с-с». Разберём их на слух.'
                  : 'Ba’zi undoshlar «sh-sh» deb shipillaydi, boshqalari «s-s» deb hushtak chaladi. Ularni ovozidan farqlaymiz.'}
              </p>
            </div>
          </div>
        )}

        {/* STEP 2: DIRECT-TAP DISCOVERY */}
        {step === 'discover' && (
          <div className="flex flex-col gap-6">
            <p className="text-[20px] font-extrabold leading-snug text-pfg">
              {isRu
                ? 'Нажмите на 4 шипящих согласных («ш-ш»).'
                : '«Sh-sh» deb shipillaydigan 4 ta harfni bosing.'}
            </p>

            <div className="grid grid-cols-4 gap-3">
              {DECK.map((item) => {
                const picked = selected.includes(item.ch)
                const showOk = checked && item.hiss
                const showBad = checked && picked && !item.hiss
                return (
                  <button
                    key={item.ch}
                    type="button"
                    onClick={() => toggleItem(item.ch, item.ch)}
                    className={cn(
                      'h-16 cursor-pointer rounded-2xl border-2 font-display text-[24px] font-extrabold transition-[transform,border-color,background-color] duration-100 select-none',
                      showOk
                        ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess'
                        : showBad
                          ? 'border-pdanger bg-[rgb(var(--p-danger-rgb)/0.14)] text-pdanger'
                          : picked
                            ? 'border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.18)] text-[#f6b31f] -translate-y-1 shadow-[0_4px_0_rgba(246,179,31,0.45)]'
                            : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                    )}
                  >
                    {item.ch}
                  </button>
                )
              })}
            </div>

            {selected.length > 0 && !checked && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-bold text-pmuted hover:text-pfg"
                >
                  <RotateCcw size={14} />
                  {isRu ? 'Сначала' : 'Qaytadan'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: LIVE CONTRAST CLASSIFICATION */}
        {step === 'classify' && (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.12)] py-3">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#f6b31f]">
                  {isRu ? 'Шипящие' : 'Shipillovchi'}
                </span>
                <span className="font-display text-[20px] font-black tracking-widest text-pfg">Ж Ш Ч Щ</span>
              </div>
              <div className="flex flex-col items-center gap-1.5 rounded-2xl border-2 border-pprimary bg-[rgb(var(--p-primary-rgb)/0.12)] py-3">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-pprimary">
                  {isRu ? 'Свистящие' : 'Hushtakli'}
                </span>
                <span className="font-display text-[20px] font-black tracking-widest text-pfg">З С Ц</span>
              </div>
            </div>

            <p className="text-[19px] font-extrabold leading-snug text-pfg">
              {isRu
                ? 'К каким группам относятся первые звуки слов «ЩУКА» и «ЦАПЛЯ»?'
                : '«ЩУКА» va «ЦАПЛЯ» so‘zlarining birinchi harflari qaysi guruhga kiradi?'}
            </p>

            <div className="flex flex-col gap-3">
              {CLASSIFY_OPTIONS.map((opt) => {
                const picked = selected[0] === opt.id
                const showOk = checked && opt.ok
                const showBad = checked && picked && !opt.ok
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleItem(opt.id)}
                    className={cn(
                      'flex min-h-[56px] w-full cursor-pointer items-center justify-center rounded-2xl border-2 px-4 py-3 text-center text-[16px] font-bold transition-[transform,border-color,background-color]',
                      showOk
                        ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess'
                        : showBad
                          ? 'border-pdanger bg-[rgb(var(--p-danger-rgb)/0.14)] text-pdanger'
                          : picked
                            ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.14)] text-pfg'
                            : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                    )}
                  >
                    {isRu ? opt.ru : opt.uz}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* STEP 4: LIVE SPELLING LOCK (Ш[?]ПОТ) */}
        {step === 'lock' && (
          <div className="flex flex-col items-center gap-6">
            <p className="w-full text-[19px] font-extrabold leading-snug text-pfg">
              {isRu
                ? 'После шипящего в корне под ударением: какую букву вставим?'
                : 'Shipillovchidan keyin qaysi harf qo‘yiladi?'}
            </p>

            <div className="flex items-center justify-center gap-2 py-2">
              {['Ш', selected[0] ?? '?', 'П', 'О', 'Т'].map((ch, idx) => {
                const isSlot = idx === 1
                return (
                  <span
                    key={idx}
                    className={cn(
                      'grid h-16 w-14 place-items-center rounded-2xl border-2 font-display text-[26px] font-black transition-all',
                      isSlot
                        ? checked === 'correct'
                          ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.18)] text-psuccess scale-110'
                          : checked === 'wrong'
                            ? 'border-pdanger bg-[rgb(var(--p-danger-rgb)/0.16)] text-pdanger'
                            : selected[0]
                              ? 'border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.18)] text-[#f6b31f] scale-105'
                              : 'border-dashed border-pprimary bg-psurface text-pprimary'
                        : 'border-pline bg-pcard text-pfg',
                    )}
                  >
                    {ch}
                  </span>
                )
              })}
            </div>

            <span className="rounded-full bg-psurface px-3.5 py-1 text-[13px] font-bold text-pmuted">
              {isRu ? 'Подсказка: шептать (е ↔ ё)' : 'Ishora: шептать (е ↔ ё)'}
            </span>

            <div className="grid w-full max-w-[260px] grid-cols-2 gap-4">
              {(['Ё', 'О'] as const).map((letter) => {
                const picked = selected[0] === letter
                return (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => toggleItem(letter, letter === 'Ё' ? 'шёпот' : 'шорох')}
                    className={cn(
                      'h-16 cursor-pointer rounded-2xl border-2 font-display text-[26px] font-black transition-[transform,border-color,background-color]',
                      picked
                        ? 'border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.18)] text-[#f6b31f] -translate-y-1 shadow-[0_4px_0_rgba(246,179,31,0.4)]'
                        : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                    )}
                  >
                    {letter}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* STEP 5: SYNTHESIS → REAL KIVVI PRACTICE & ENDSTATE HANDOFF */}
        {step === 'summary' && (
          <div className="flex flex-col gap-5">
            <h2 className="font-display text-[26px] font-extrabold leading-tight text-pfg">
              {isRu ? 'Главное запомнено!' : 'Asosiy qoida tayyor!'}
            </h2>

            <div className="flex flex-col gap-3">
              <div className="rounded-2xl border-2 border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.1)] p-4">
                <p className="text-[12px] font-extrabold uppercase tracking-wider text-[#f6b31f]">
                  {isRu ? 'Шипящие (4)' : 'Shipillovchi (4)'}
                </p>
                <p className="mt-1 font-display text-[22px] font-black tracking-widest text-pfg">Ж · Ш · Ч · Щ</p>
                <p className="mt-1.5 text-[13.5px] font-medium text-pmuted">
                  {isRu ? 'шёпот, жёлтый · но: шорох, шов' : 'шёпот, жёлтый · istisno: шорох, шов'}
                </p>
              </div>

              <div className="rounded-2xl border-2 border-pprimary bg-[rgb(var(--p-primary-rgb)/0.1)] p-4">
                <p className="text-[12px] font-extrabold uppercase tracking-wider text-pprimary">
                  {isRu ? 'Свистящие (3)' : 'Hushtakli (3)'}
                </p>
                <p className="mt-1 font-display text-[22px] font-black tracking-widest text-pfg">З · С · Ц</p>
              </div>
            </div>

            <p className="text-[15.5px] leading-relaxed text-pmuted">
              {isRu
                ? 'Теперь закрепим тему в официальной практике и получим XP.'
                : 'Endi mavzuni rasmiy mashqda mustahkamlab, XP va seriya olamiz.'}
            </p>
          </div>
        )}
      </main>

      {/* 1:1 Brilliant Bottom Dock */}
      <div
        data-state={dockState}
        className="brilliant-practice-dock px-4 pt-4 pb-[calc(1rem+var(--safe-bottom,0px))]"
      >
        <div className="mx-auto w-full max-w-[460px]">
          {checked && (
            <div className="brilliant-practice-feedback-pop mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {checked === 'correct' ? <BrilliantConfettiBurstIcon /> : <BrilliantMissedTargetIcon />}
                <p className={cn('text-[20px] font-extrabold leading-tight', checked === 'correct' ? 'brilliant-practice-correct-title' : 'text-pfg')}>
                  {checked === 'correct' ? tt('rusDarslikLessonCorrect') : tt('rusDarslikIncorrect')}
                </p>
              </div>
              <Flag size={18} className="text-pmuted opacity-75" aria-hidden="true" />
            </div>
          )}

          {isInfoStep ? (
            <div className="flex items-center gap-3">
              <div className="relative block size-14 shrink-0" aria-hidden="true">
                <PathMascot variant="avatar" animation={step === 'summary' ? 'happy' : 'idle'} />
              </div>
              <button
                type="button"
                onClick={advance}
                className="brilliant-practice-check flex-1 cursor-pointer text-[16.5px]"
              >
                {step === 'summary'
                  ? tt('rusDarslikStartPractice')
                  : (isRu ? 'Продолжить' : 'Davom etish')}
              </button>
            </div>
          ) : !checked ? (
            <div className="flex items-center gap-3">
              <div className="relative block size-14 shrink-0" aria-hidden="true">
                <PathMascot variant="avatar" animation="idle" />
              </div>
              <button
                type="button"
                disabled={selected.length === 0}
                onClick={checkAnswer}
                className="brilliant-practice-check flex-1 cursor-pointer text-[16.5px]"
              >
                {isRu ? 'Проверить' : 'Tekshirish'}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => { playSound('hint'); setShowWhy(true) }}
                className="brilliant-practice-secondary min-w-0 flex-[0.35] cursor-pointer text-[15.5px]"
              >
                {tt('rusDarslikWhy')}
              </button>
              <button
                type="button"
                onClick={advance}
                className="brilliant-practice-action min-w-0 flex-[0.65] cursor-pointer text-[16px]"
              >
                {isRu ? 'Продолжить' : 'Davom etish'}
              </button>
            </div>
          )}
        </div>
      </div>

      <BrilliantExitDialog
        open={showExit}
        onStay={() => setShowExit(false)}
        onLeave={() => {
          setShowExit(false)
          onClose()
        }}
        zIndex={90}
      />

      <BrilliantWhyModal
        open={showWhy}
        title={tt('rusDarslikQuizExplanation')}
        prompt={whyInfo.prompt}
        correctAnswerLabel={tt('rusDarslikQuizCorrectAnswer')}
        correctAnswer={whyInfo.answer}
        explanation={whyInfo.explanation}
        closeLabel={tt('close')}
        doneLabel={tt('rusDarslikGotIt')}
        onClose={() => setShowWhy(false)}
        zIndex={85}
      />
    </div>
  )
}
