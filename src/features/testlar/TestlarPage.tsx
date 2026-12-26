/**
 * Testlar sahifasi (v1.1) — test rejimini tanlash.
 * Mock'dagi vertikal neon kartalar: glow icon + sarlavha + meta + difficulty tag + progress ring.
 * Barcha ko'rsatilgan raqamlar HAQIQIY (vaqt/savollar soni/foydalanuvchi accuracy).
 * Soxta "N marta yechilgan" ijtimoiy-dalillarni QO'SHMADIK (ma'lumot yo'q — yolg'on bo'lardi).
 */

import { useNavigate } from 'react-router-dom'
import { Zap, ClipboardCheck, ChevronRight, Search, BrainCircuit, Lock } from 'lucide-react'
import { track } from '../../shared/lib/analytics'
import { useAppStore } from '../../shared/store/useAppStore'
import { useSubjectStore } from '../../shared/store/useSubjectStore'
import { useT } from '../../shared/i18n'
import { PageHeader } from '../../shared/components/ui/page-header'
import { goBack } from '../../shared/lib/navigation'
import { SUBJECT_BASES } from '../../../shared/subjects'
import { getExamPreset } from '../../../shared/exam-presets'
import { isEffectivePremium, isTestModePremium } from '../../../shared/test-access'
import { BrilliantEndstateRive } from '../../shared/components/BrilliantEndstateRive'

type Diff = 'easy' | 'mid' | 'hard'
type TKey = Parameters<ReturnType<typeof useT>>[0]

interface ModeCard {
  id: string
  iconBox: 'zap' | 'cap' | 'ai'
  numText?: string
  danger?: boolean
  /** AI kunlik test — "YANGI" badge + binafsha (AI) aksent */
  aiCard?: boolean
  titleKey: TKey
  meta: string
  diff?: Diff
}

export default function TestlarPage() {
  const navigate = useNavigate()
  // Selector'li obuna — whole-store EMAS
  const settings  = useAppStore((s) => s.settings)
  const tariff    = useAppStore((s) => s.tariff)
  const user      = useAppStore((s) => s.user)
  const subjectId = useSubjectStore((s) => s.subjectId)
  const tt = useT(settings.language)
  const isPremium = isEffectivePremium({ tariff, premiumUntil: user?.premiumUntil })

  // Rasmiy imtihon simulyatori — fan konfigidan (shared/subjects.ts examPresets).
  // YHQ: o'z 'mock' + 'exam' formatlari bor (quyida); qolgan fanlar: preset kartalari.
  const subjectBase = SUBJECT_BASES.find((s) => s.id === subjectId)
  const examPresetCards: ModeCard[] = (subjectBase?.examPresets ?? []).flatMap((pid) => {
    const p = getExamPreset(pid, subjectId)
    if (!p) return []
    const titleKey = pid === 'milliy-sertifikat' ? 'examPresetMilliy' : 'examPresetAttestatsiya'
    // 120 daqiqa → "2 soat", 180 → "3 soat" (soatga karrali muddatlar)
    const timeMeta = p.durationMinutes % 60 === 0
      ? `${p.durationMinutes / 60} ${tt('hourWord')}`
      : `${p.durationMinutes} ${tt('minWord')}`
    return [{ id: `exam:${p.id}`, iconBox: 'cap' as const, numText: String(p.questionCount),
      titleKey: titleKey as TKey,
      meta: `${p.questionCount} ${tt('question').toLowerCase()}, ${timeMeta}`, diff: 'hard' as const }]
  })

  const cards: ModeCard[] = [
    // AI Kunlik Test (rustili) — har kuni 2 ta yangi variant (SSOT: shared/ai-daily-test.ts)
    ...(subjectId === 'rustili'
      ? [{ id: 'ai-daily', iconBox: 'ai' as const, aiCard: true,
           titleKey: 'aiTestTitle' as const, meta: tt('aiTestMeta'), diff: 'mid' as const }]
      : []),
    ...(subjectId === 'yhq'
      ? [
          { id: 'mock',     iconBox: 'cap' as const, danger: true,
            titleKey: 'mockExam' as const, meta: `20 ${tt('question').toLowerCase()}, 25 ${tt('minWord')} — ${tt('mockFailInfo')}`, diff: 'hard' as const },
          { id: 'marathon', iconBox: 'zap' as const,
            titleKey: 'marathonTitle' as const, meta: tt('marathonDesc'), diff: 'hard' as const },
        ]
      : [
          { id: 'marathon',  iconBox: 'zap' as const,
            titleKey: 'marathonTitle' as const, meta: tt('marathonDesc'), diff: 'hard' as const },
          ...examPresetCards,
        ]),
  ]

  const start = (m: ModeCard) => {
    const locked = isTestModePremium(m.id) && !isPremium
    track('test_start', { mode: m.id })
    if (locked) { navigate('/premium'); return }
    if (m.id === 'ai-daily') { navigate('/ai-test'); return }
    navigate('/test/1', { state: { mode: m.id, title: tt(m.titleKey) } })
  }

  return (
    <>
      {/* Tab-root header — chap chevron (orqaga) bilan */}
      <PageHeader
        title={tt('testlarTitle')}
        size="lg"
        onBack={() => goBack(navigate)}
        backLabel={tt('backWord')}
        className="mb-4"
      />

      <div className="px-4 pb-20">

      {/* Bosqich imtihonlari va sinovlar intro kartasi */}
      <div className="mb-4 flex items-center gap-3 rounded-2xl bg-pcard px-4 py-3 shadow-xs">
        <div className="size-16 shrink-0 flex items-center justify-center">
          <BrilliantEndstateRive
            kind="progress-intro"
            dark={typeof document !== 'undefined' && document.body.dataset.theme === 'dark'}
            label="Progress Check Intro"
            className="size-full"
            fallback={<ClipboardCheck size={28} className="text-pprimary" />}
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-bold text-pfg leading-snug">
            {settings.language === 'ru' ? 'Проверка уровня и экзамены' : 'Bosqich imtihoni va sinovlar'}
          </p>
          <p className="text-[11.5px] text-pmuted mt-0.5 leading-snug">
            {settings.language === 'ru'
              ? 'Выберите подходящий режим и проверьте знания в реальном формате.'
              : 'Mos rejimni tanlang va bilimingizni real imtihon sharoitida sinab ko‘ring.'}
          </p>
        </div>
      </div>

      {/* Qidiruvga kirish (#45) — fake input, haqiqiy sahifa /qidiruv */}
      <div className="mb-4">
        <button
          type="button"
          onClick={() => navigate('/qidiruv')}
          className="flex w-full items-center gap-2.5 rounded-2xl bg-psurface px-4 py-3 text-left transition-[background-color,transform] duration-150 active:scale-[0.99] shadow-xs hover:bg-[rgb(var(--p-surface-rgb)/0.8)]"
        >
          <Search size={16} strokeWidth={1.75} className="flex-shrink-0 text-pprimary" />
          <span className="text-sm text-pmuted">{tt('searchPlaceholder')}</span>
        </button>
      </div>

      <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:items-stretch">
        {cards.map((m) => {
          const locked = isTestModePremium(m.id) && !isPremium
          return (
            <button key={m.id} onClick={() => start(m)}
              className="group relative rounded-2xl bg-pcard w-full flex items-center gap-3.5 p-4 active:scale-[0.98] transition-[background-color,transform] duration-150 text-left shadow-xs hover:bg-psurface">
              {/* AI kunlik test — YANGI badge (yangi testlar ekanligi ko'rinib tursin) */}
              {m.aiCard && (
                <span className="absolute -top-2 right-3 rounded-full bg-[rgb(var(--p-primary-rgb)/0.12)] px-2 py-0.5 text-[11px] font-semibold text-pprimary">
                  {tt('aiTestNew')}
                </span>
              )}
              {/* Flat Icon — toza, fonsiz, grid uslubidagi neytral ikonka */}
              <div className="flex size-11 shrink-0 items-center justify-center text-pmuted">
                {m.iconBox === 'zap' && <Zap size={24} strokeWidth={1.75} />}
                {m.iconBox === 'cap' && <ClipboardCheck size={24} strokeWidth={1.75} />}
                {m.iconBox === 'ai' && <BrainCircuit size={24} strokeWidth={1.75} className="text-pmuted" />}
              </div>

              {/* Matn */}
              <div className="flex-1 min-w-0 text-left">
                <p className="text-[16px] font-semibold text-pfg leading-tight truncate">{tt(m.titleKey)}</p>
                <p className="text-[11.5px] text-pmuted mt-0.5 truncate">{m.meta}</p>
              </div>

              {/* O'tish ko'rsatkichi */}
              {locked
                ? <Lock size={18} strokeWidth={2} className="flex-shrink-0 text-pwarning" />
                : <ChevronRight size={18} strokeWidth={2} className="flex-shrink-0 text-psubtle group-hover:text-pfg transition-colors" />}
            </button>
          )
        })}
      </div>
      </div>
    </>
  )
}
