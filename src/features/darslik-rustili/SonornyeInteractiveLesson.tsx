import { useEffect, useState } from 'react'
import { Dumbbell, Flag, RotateCcw } from 'lucide-react'
import { useAppStore } from '../../shared/store/useAppStore'
import { useT } from '../../shared/i18n'
import { playSound } from '../../shared/lib/sounds'
import { haptics } from '../../platform/haptics'
import { speak, stopSpeaking } from '../../shared/lib/speech'
import { cn } from '../../shared/lib/cn'
import { PathMascot } from '../lessons'
import { BrilliantExitDialog, BrilliantWhyModal } from '../../shared/components/BrilliantLessonChrome'
import {
  BrilliantConfettiBurstIcon,
  BrilliantMissedTargetIcon,
  BrilliantPracticeHeader,
  type BrilliantPracticeDot,
} from '../../shared/components/BrilliantPracticeChrome'

interface Props {
  onClose: () => void
  onComplete: () => void
}

type StageId =
  | 'discover'
  | 'concept'
  | 'word_limon'
  | 'synthesis'
  | 'dumbbell'
  | 'dot1'
  | 'dot2'
  | 'dot3'
  | 'complete'

const SOUND_PADS = [
  { id: 'М', sonor: true, voicePct: 86 },
  { id: 'П', sonor: false, voicePct: 18 },
  { id: 'Р', sonor: true, voicePct: 82 },
  { id: 'К', sonor: false, voicePct: 14 },
] as const

const SONOR_FIVE = ['Й', 'Л', 'М', 'Н', 'Р'] as const

const WORD_CHALLENGES = {
  word_limon: {
    letters: [
      { id: '0', ch: 'Л', sonor: true },
      { id: '1', ch: 'И', sonor: false },
      { id: '2', ch: 'М', sonor: true },
      { id: '3', ch: 'О', sonor: false },
      { id: '4', ch: 'Н', sonor: true },
    ],
    promptUz: '«ЛИМОН» so‘zidagi barcha sonor harflarni bosing.',
    promptRu: 'Нажмите на все сонорные буквы в слове «ЛИМОН».',
    whyUz: 'Л, М va Н — sonor undoshlar. И va О esa unli (гласные) harflardir.',
    whyRu: 'Л, М и Н — сонорные согласные. И и О — это гласные буквы.',
    answer: 'Л, М, Н',
  },
  dot1: {
    letters: [
      { id: '0', ch: 'Р', sonor: true },
      { id: '1', ch: 'А', sonor: false },
      { id: '2', ch: 'М', sonor: true },
      { id: '3', ch: 'А', sonor: false },
    ],
    promptUz: '«РАМА» so‘zidagi sonor harflarni bosing.',
    promptRu: 'Нажмите на сонорные буквы в слове «РАМА».',
    whyUz: 'Р va М — sonor undoshlar (Й, Л, М, Н, Р qatoridan). А — unli harf.',
    whyRu: 'Р и М — сонорные согласные (из ряда Й, Л, М, Н, Р). А — гласная.',
    answer: 'Р, М',
  },
  dot3: {
    letters: [
      { id: '0', ch: 'С', sonor: false },
      { id: '1', ch: 'Л', sonor: true },
      { id: '2', ch: 'О', sonor: false },
      { id: '3', ch: 'Н', sonor: true },
    ],
    promptUz: '«СЛОН» so‘zidagi sonor harflarni bosing.',
    promptRu: 'Нажмите на сонорные буквы в слове «СЛОН».',
    whyUz: 'Л va Н — sonor undoshlar. С — jarangsiz undosh, О — unli harf.',
    whyRu: 'Л и Н — сонорные согласные. С — глухой согласный, О — гласная.',
    answer: 'Л, Н',
  },
} as const

const DOT2_OPTIONS = [
  { id: 'a', label: 'Л, М, Н, Р, Й', correct: true },
  { id: 'b', label: 'Б, В, Г, Д, Ж', correct: false },
  { id: 'c', label: 'П, Ф, К, Т, Ш', correct: false },
] as const

/** Jonli akustik to'lqin SVG (Brilliant pure-canvas uslubida, qutisiz) */
function AcousticWaveVisual({ voicePct, activeLetter }: { voicePct: number; activeLetter: string | null }) {
  const isSonor = voicePct >= 60
  const amp = isSonor ? 34 : 10
  const stroke = isSonor ? '#29cc57' : '#71717a'
  const d = isSonor
    ? `M 16 64 Q 48 ${64 - amp} 80 64 T 144 64 T 208 64 T 272 64 T 304 64`
    : 'M 16 64 L 34 54 L 46 72 L 62 56 L 78 70 L 96 58 L 112 72 L 130 55 L 148 70 L 166 57 L 184 71 L 204 56 L 224 72 L 244 58 L 264 70 L 284 56 L 304 64'

  return (
    <div className="mx-auto w-full max-w-[320px] py-2 select-none">
      <svg viewBox="0 0 320 128" className="h-auto w-full overflow-visible" aria-hidden="true">
        <line x1="16" y1="64" x2="304" y2="64" stroke="currentColor" strokeOpacity="0.14" strokeWidth="2" strokeDasharray="4 6" />
        <path
          d={d}
          fill="none"
          stroke={stroke}
          strokeWidth={isSonor ? 5 : 3}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transition: 'all 280ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
        {activeLetter && (
          <g transform="translate(160 22)">
            <rect x="-46" y="-14" width="92" height="26" rx="13" fill={isSonor ? '#29cc57' : '#3f3f46'} />
            <text x="0" y="4" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">
              {activeLetter} · {voicePct}%
            </text>
          </g>
        )}
      </svg>
    </div>
  )
}

/**
 * Haqiqiy Brilliant Android 1:1 interaktiv dars namunasi: «Сонорные согласные».
 * Pure canvas (qutisiz), vertikal markaz, 0 shovqin, 2-fazali progress + 3 checkpoint nuqtasi,
 * oltin gantel o'tishi, tinch charcoal/emerald feedback va Lesson Complete bayrami.
 */
export function SonornyeInteractiveLesson({ onClose, onComplete }: Props) {
  const lang = useAppStore((s) => s.settings.language)
  const tt = useT(lang)
  const ru = lang === 'ru'

  const [stage, setStage] = useState<StageId>('discover')
  const [selected, setSelected] = useState<string[]>([])
  const [lastTapped, setLastTapped] = useState<string | null>(null)
  const [checked, setChecked] = useState<'correct' | 'wrong' | null>(null)
  const [dotOutcomes, setDotOutcomes] = useState<Record<number, 'correct' | 'wrong'>>({})
  const [xp, setXp] = useState(0)
  const [showWhy, setShowWhy] = useState(false)
  const [showExit, setShowExit] = useState(false)

  useEffect(() => () => stopSpeaking(), [])

  // Oltin gantel o'tish animatsiyasi (1.1s -> dot1)
  useEffect(() => {
    if (stage !== 'dumbbell') return
    playSound('click')
    const timer = window.setTimeout(() => {
      setStage('dot1')
    }, 1100)
    return () => window.clearTimeout(timer)
  }, [stage])

  const isPhase2 = stage === 'dot1' || stage === 'dot2' || stage === 'dot3'
  const phase1ProgressPct =
    stage === 'discover' ? 14
      : stage === 'concept' ? 42
        : stage === 'word_limon' ? 74
          : 100

  const activeDotIndex = stage === 'dot1' ? 0 : stage === 'dot2' ? 1 : stage === 'dot3' ? 2 : -1
  const dots: BrilliantPracticeDot[] = [0, 1, 2].map((i) => ({
    status: dotOutcomes[i],
    current: activeDotIndex === i,
  }))

  const toggleItem = (id: string, speakLetter?: string) => {
    if (checked) return
    setLastTapped(speakLetter ?? id)
    if (speakLetter) speak(speakLetter, 'ru')
    haptics.impact('light')
    playSound('click')
    if (stage === 'dot2') {
      setSelected([id])
      return
    }
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const resetCurrent = () => {
    setSelected([])
    setChecked(null)
    setLastTapped(null)
    haptics.impact('light')
  }

  const checkCurrent = () => {
    if (selected.length === 0) return
    let ok = false
    if (stage === 'discover') {
      ok = selected.length === 2 && selected.includes('М') && selected.includes('Р')
    } else if (stage === 'word_limon' || stage === 'dot1' || stage === 'dot3') {
      const targetIds = WORD_CHALLENGES[stage].letters.filter((l) => l.sonor).map((l) => l.id)
      ok = selected.length === targetIds.length && targetIds.every((id) => selected.includes(id))
    } else if (stage === 'dot2') {
      ok = selected[0] === 'a'
    }

    setChecked(ok ? 'correct' : 'wrong')
    if (ok) {
      setXp((v) => v + 5)
      playSound('correct')
      haptics.success()
    } else {
      playSound('incorrect')
      haptics.error()
    }
    if (activeDotIndex >= 0) {
      setDotOutcomes((prev) => ({ ...prev, [activeDotIndex]: ok ? 'correct' : 'wrong' }))
    }
  }

  const advance = () => {
    setSelected([])
    setChecked(null)
    setLastTapped(null)
    setShowWhy(false)
    playSound('click')
    haptics.impact('light')

    if (stage === 'discover') setStage('concept')
    else if (stage === 'concept') setStage('word_limon')
    else if (stage === 'word_limon') setStage('synthesis')
    else if (stage === 'synthesis') setStage('dumbbell')
    else if (stage === 'dot1') setStage('dot2')
    else if (stage === 'dot2') setStage('dot3')
    else if (stage === 'dot3') {
      playSound('correct')
      haptics.success()
      setStage('complete')
    } else if (stage === 'complete') {
      onComplete()
      onClose()
    }
  }

  // Joriy "Why?" ma'lumotlari
  const whyData = (() => {
    if (stage === 'discover') {
      return {
        prompt: ru ? 'Какие согласные звучат с преобладанием голоса?' : 'Qaysi undoshlarda ovoz shovqindan ustun?',
        answer: 'М, Р',
        explanation: ru
          ? 'М и Р — сонорные согласные: при их произнесении голос сильнее шума. П и К — глухие.'
          : 'М va Р — sonor undoshlar: ularni aytganda ovoz shovqindan kuchliroq chiqadi. П va К esa jarangsiz.',
      }
    }
    if (stage === 'word_limon' || stage === 'dot1' || stage === 'dot3') {
      const cfg = WORD_CHALLENGES[stage]
      return {
        prompt: ru ? cfg.promptRu : cfg.promptUz,
        answer: cfg.answer,
        explanation: ru ? cfg.whyRu : cfg.whyUz,
      }
    }
    return {
      prompt: ru ? 'В каком ряду ТОЛЬКО сонорные согласные?' : 'Qaysi qatorda FAQAT sonor undoshlar bor?',
      answer: 'Л, М, Н, Р, Й',
      explanation: ru
        ? 'В русском языке ровно 5 сонорных согласных: Й, Л, М, Н, Р. Они всегда звонкие и не имеют глухой пары.'
        : 'Rus tilida atigi 5 ta sonor undosh bor: Й, Л, М, Н, Р. Ular doim jarangli va jarangsiz juftiga ega emas.',
    }
  })()

  // ── PHASE 2 DUMBBELL TRANSITION (br_24) ──
  if (stage === 'dumbbell') {
    return (
      <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-pcanvas text-pfg">
        <div className="animate-bounce text-[#f6b31f]">
          <Dumbbell size={72} strokeWidth={2.2} />
        </div>
        <p className="mt-4 text-[16px] font-bold text-pmuted">
          {ru ? 'Проверим знания!' : 'Endi mustaqil sinov!'}
        </p>
      </div>
    )
  }

  // ── LESSON COMPLETE ENDSTATE (br_28) ──
  if (stage === 'complete') {
    return (
      <div className="fixed inset-0 z-[60] flex flex-col bg-pcanvas text-pfg">
        <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="relative flex flex-col items-center">
            <div className="relative z-10 size-20 -mb-3">
              <PathMascot variant="avatar" animation="happy" />
            </div>
            <div className="grid size-28 place-items-center rounded-full border-4 border-[#f6b31f] bg-[rgb(var(--p-warning-rgb)/0.18)] shadow-[0_10px_40px_rgba(246,179,31,0.3)]">
              <span className="text-[42px] font-black text-[#f6b31f]">✓</span>
            </div>
          </div>

          <h1 className="mt-8 font-display text-[32px] font-extrabold leading-tight tracking-tight text-pfg">
            {ru ? 'Урок завершён!' : 'Dars yakunlandi!'}
          </h1>

          <p className="mt-6 text-[12px] font-extrabold uppercase tracking-[0.12em] text-pmuted">
            {ru ? 'ВСЕГО XP' : 'JAMI XP'}
          </p>
          <p className="mt-1 font-display text-[48px] font-extrabold leading-none tabular-nums text-[#29cc57]">
            {Math.max(15, xp + 10)}
          </p>
        </div>

        <div className="mx-auto w-full max-w-[460px] px-4 pb-[calc(1.25rem+var(--safe-bottom,0px))]">
          <button
            type="button"
            onClick={advance}
            className="brilliant-practice-check w-full cursor-pointer text-[16.5px]"
          >
            {ru ? 'Продолжить' : 'Davom etish'}
          </button>
        </div>
      </div>
    )
  }

  const activePad = SOUND_PADS.find((p) => p.id === lastTapped)
  const isConceptLike = stage === 'concept' || stage === 'synthesis'
  const dockState = checked === 'correct' ? 'correct' : checked === 'wrong' ? 'phase2-wrong' : 'exercise'

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-pcanvas text-pfg">
      {/* 1:1 Brilliant Header: faqat X | yashil bar + 3 nuqta | ⚡ */}
      <BrilliantPracticeHeader
        currentIndex={activeDotIndex >= 0 ? activeDotIndex : 0}
        total={5}
        answeredCount={Object.keys(dotOutcomes).length}
        outcomes={dotOutcomes}
        onClose={() => setShowExit(true)}
        closeLabel={tt('darslikClose')}
        language={lang}
        progressPct={phase1ProgressPct}
        dots={dots}
        streakHot={stage === 'synthesis' || isPhase2}
      />

      {/* Pure-Canvas Vertically Centered Stage */}
      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col justify-center overflow-y-auto px-5 py-4">
        {/* STEP 1: DISCOVER */}
        {stage === 'discover' && (
          <div className="flex flex-col gap-5">
            <div>
              <h1 className="font-display text-[28px] font-extrabold leading-tight tracking-tight text-pfg">
                Сонорные согласные
              </h1>
              <p className="mt-3 text-[17px] leading-[1.5] text-pfg">
                {ru
                  ? 'В некоторых согласных голос сильнее шума. Нажмите на буквы, где голос преобладает.'
                  : 'Ba’zi undoshlarda ovoz shovqindan ustun turadi. Ovoz kuchli chiqadigan 2 ta harfni bosing.'}
              </p>
            </div>

            <AcousticWaveVisual voicePct={activePad?.voicePct ?? 72} activeLetter={activePad?.id ?? null} />

            <div className="grid grid-cols-4 gap-3">
              {SOUND_PADS.map((pad) => {
                const isPicked = selected.includes(pad.id)
                const showRight = checked && pad.sonor
                const showWrong = checked && isPicked && !pad.sonor
                return (
                  <button
                    key={pad.id}
                    type="button"
                    onClick={() => toggleItem(pad.id, pad.id)}
                    className={cn(
                      'h-16 rounded-2xl border-2 font-display text-[24px] font-extrabold transition-[transform,background-color,border-color] duration-100 cursor-pointer select-none',
                      showRight
                        ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess'
                        : showWrong
                          ? 'border-pdanger bg-[rgb(var(--p-danger-rgb)/0.14)] text-pdanger'
                          : isPicked
                            ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary -translate-y-0.5 shadow-[0_3px_0_rgb(var(--p-primary-rgb)/0.45)]'
                            : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                    )}
                  >
                    {pad.id}
                  </button>
                )
              })}
            </div>

            {selected.length > 0 && !checked && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={resetCurrent}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] font-bold text-pmuted hover:text-pfg"
                >
                  <RotateCcw size={14} />
                  {ru ? 'Сначала' : 'Qaytadan'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: CONCEPT (2 jumla + 5 sonor yulduzcha, qutisiz!) */}
        {stage === 'concept' && (
          <div className="flex flex-col gap-7">
            <p className="text-[19px] font-medium leading-[1.55] text-pfg">
              {ru
                ? 'Согласные, в которых голос преобладает над шумом, называются сонорными. В русском языке их ровно 5:'
                : 'Ovoz shovqindan ustun turadigan undoshlar sonor (сонорные) deyiladi. Rus tilida ular atigi 5 ta:'}
            </p>

            <div className="flex items-center justify-center gap-3 py-4">
              {SONOR_FIVE.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => {
                    speak(letter, 'ru')
                    haptics.impact('light')
                    setLastTapped(letter)
                  }}
                  className={cn(
                    'grid size-14 cursor-pointer place-items-center rounded-full border-2 font-display text-[22px] font-extrabold transition-transform active:scale-95',
                    lastTapped === letter
                      ? 'border-[#29cc57] bg-[#29cc57] text-white scale-110'
                      : 'border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.14)] text-[#29cc57]',
                  )}
                >
                  {letter}
                </button>
              ))}
            </div>

            <p className="text-[15px] font-medium text-pmuted text-center">
              {ru ? 'Нажмите на любую букву, чтобы послушать звук.' : 'Tovushini eshitish uchun istalgan harfni bosing.'}
            </p>
          </div>
        )}

        {/* STEP 3, DOT 1, DOT 3: WORD SCANNER */}
        {(stage === 'word_limon' || stage === 'dot1' || stage === 'dot3') && (
          <div className="flex flex-col gap-7">
            <p className={cn('leading-snug text-pfg', isPhase2 ? 'text-[22px] font-extrabold' : 'text-[18px] font-semibold')}>
              {ru ? WORD_CHALLENGES[stage].promptRu : WORD_CHALLENGES[stage].promptUz}
            </p>

            <div className="flex items-center justify-center gap-2.5 py-4">
              {WORD_CHALLENGES[stage].letters.map((item) => {
                const isPicked = selected.includes(item.id)
                const showRight = checked && item.sonor
                const showWrong = checked && isPicked && !item.sonor
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.id, item.ch)}
                    className={cn(
                      'grid h-16 w-14 cursor-pointer place-items-center rounded-2xl border-2 font-display text-[24px] font-extrabold transition-[transform,background-color,border-color] duration-100 select-none',
                      showRight
                        ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess'
                        : showWrong
                          ? 'border-pdanger bg-[rgb(var(--p-danger-rgb)/0.14)] text-pdanger'
                          : isPicked
                            ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.16)] text-pprimary -translate-y-1 shadow-[0_4px_0_rgb(var(--p-primary-rgb)/0.45)]'
                            : 'border-pline bg-pcard text-pfg shadow-[0_3px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                    )}
                  >
                    {item.ch}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* STEP 4: SYNTHESIS (100% bar, Happy Koji, 2 jumla xulosa) */}
        {stage === 'synthesis' && (
          <div className="flex flex-col gap-6">
            <p className="text-[19px] font-medium leading-[1.55] text-pfg">
              {ru
                ? 'Сонорные согласные всегда звонкие — у них никогда не бывает глухой пары.'
                : 'Sonor undoshlar doim jarangli — ularning jarangsiz jufti hech qachon bo‘lmaydi.'}
            </p>

            <div className="flex flex-col items-center gap-3 py-2">
              <div className="flex items-center gap-2.5">
                {SONOR_FIVE.map((l) => (
                  <span
                    key={l}
                    className="grid size-12 place-items-center rounded-2xl border-2 border-[#29cc57] bg-[rgb(var(--p-success-rgb)/0.14)] font-display text-[20px] font-extrabold text-[#29cc57]"
                  >
                    {l}
                  </span>
                ))}
              </div>
              <span className="text-[13px] font-bold text-pmuted">
                {ru ? 'Без глухой пары · Всегда звонкие' : 'Juftsiz · Doim jarangli'}
              </span>
            </div>

            <p className="text-[17px] leading-[1.5] text-pmuted">
              {ru
                ? 'Запомнить их легко по фразе «Минеральный».'
                : 'Ularni «Минеральный» (М, Н, Р, Л, Й) so‘zi orqali oson eslab qolish mumkin.'}
            </p>
          </div>
        )}

        {/* DOT 2: CLEAN BRILLIANT MCQ */}
        {stage === 'dot2' && (
          <div className="flex flex-col gap-6">
            <p className="text-[22px] font-extrabold leading-snug text-pfg">
              {ru ? 'В каком ряду ТОЛЬКО сонорные согласные?' : 'Qaysi qatorda FAQAT sonor undoshlar bor?'}
            </p>

            <div className="flex flex-col gap-3">
              {DOT2_OPTIONS.map((opt) => {
                const isPicked = selected[0] === opt.id
                const showRight = checked && opt.correct
                const showWrong = checked && isPicked && !opt.correct
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleItem(opt.id)}
                    className={cn(
                      'flex min-h-[58px] w-full cursor-pointer items-center justify-center rounded-2xl border-2 px-5 py-3 font-display text-[19px] font-extrabold tracking-wide transition-[transform,background-color,border-color] duration-100',
                      showRight
                        ? 'border-psuccess bg-[rgb(var(--p-success-rgb)/0.16)] text-psuccess'
                        : showWrong
                          ? 'border-pdanger bg-[rgb(var(--p-danger-rgb)/0.14)] text-pdanger'
                          : isPicked
                            ? 'border-pprimary bg-[rgb(var(--p-primary-rgb)/0.14)] text-pfg'
                            : 'border-pline bg-pcard text-pfg shadow-[0_2px_0_var(--p-line)] active:translate-y-[2px] active:shadow-none',
                    )}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </main>

      {/* 1:1 Brilliant Bottom Dock (Koji Phase 1'da bor, Phase 2'da yo'q; Correct/Incorrect sheet) */}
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
                {checked === 'correct' && (
                  <span className="brilliant-practice-correct-xp text-[15px] font-extrabold tabular-nums">
                    +5 XP
                  </span>
                )}
              </div>
              <Flag size={18} className="text-pmuted opacity-75" aria-hidden="true" />
            </div>
          )}

          {isConceptLike ? (
            <div className="flex items-center gap-3">
              <div className="relative block size-14 shrink-0" aria-hidden="true">
                <PathMascot variant="avatar" animation={stage === 'synthesis' ? 'happy' : 'idle'} />
              </div>
              <button
                type="button"
                onClick={advance}
                className="brilliant-practice-check flex-1 cursor-pointer text-[16.5px]"
              >
                {ru ? 'Продолжить' : 'Davom etish'}
              </button>
            </div>
          ) : !checked ? (
            <div className="flex items-center gap-3">
              {!isPhase2 && (
                <div className="relative block size-14 shrink-0" aria-hidden="true">
                  <PathMascot variant="avatar" animation="idle" />
                </div>
              )}
              <button
                type="button"
                disabled={selected.length === 0}
                onClick={checkCurrent}
                className="brilliant-practice-check flex-1 cursor-pointer text-[16.5px]"
              >
                {ru ? 'Проверить' : 'Tekshirish'}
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
                {ru ? 'Продолжить' : 'Davom etish'}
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
        prompt={whyData.prompt}
        correctAnswerLabel={tt('rusDarslikQuizCorrectAnswer')}
        correctAnswer={whyData.answer}
        explanation={whyData.explanation}
        closeLabel={tt('close')}
        doneLabel={tt('rusDarslikGotIt')}
        onClose={() => setShowWhy(false)}
        zIndex={85}
      />
    </div>
  )
}
