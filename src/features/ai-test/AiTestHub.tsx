/**
 * AI Kunlik Test — HUB sahifasi (/ai-test).
 * Bugungi 2 variant: slot 1 (free) + slot 2 (premium qulf bilan).
 * Yechilgan variant: ball + coin ko'rinadi, "Natija"ga o'tadi.
 * Ma'lumot: GET /api/ai-tests/today (server, no-store).
 */

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BrainCircuit, Lock, CheckCircle2 } from 'lucide-react'
import { api, type AiTestTodayItem } from '../../shared/api'
import { useAppStore } from '../../shared/store/useAppStore'
import { useT } from '../../shared/i18n'
import { goBack } from '../../shared/lib/navigation'
import { PageHeader } from '../../shared/components/ui/page-header'
import { track } from '../../shared/lib/analytics'
import { AI_TEST_SUBJECT_ID, AI_TEST_MAX_COINS, AI_TEST_GRADED_TASKS } from '../../../shared/ai-daily-test'
import { CoinIcon } from '../../shared/components/CoinIcon'

export default function AiTestHub() {
  const navigate = useNavigate()
  const settings  = useAppStore((s) => s.settings)
  const isPremium = useAppStore((s) => s.tariff === 'premium')
  const tt = useT(settings.language)

  const [tests, setTests] = useState<AiTestTodayItem[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false
    api.getTodayAiTests(AI_TEST_SUBJECT_ID)
      .then((r) => { if (!cancelled) setTests(r.tests) })
      .catch(() => { if (!cancelled) setError(true) })
    return () => { cancelled = true }
  }, [])

  const open = (t: AiTestTodayItem) => {
    track('ai_test_open', { slot: t.slot, attempted: t.attempted })
    if (t.premiumRequired && !isPremium) {
      navigate('/premium')
      return
    }
    navigate(`/ai-test/${t.id}`)
  }

  return (
    <>
      <PageHeader title={tt('aiTestTitle')} size="lg" onBack={() => goBack(navigate)} backLabel={tt('backWord')} className="mb-4" />
      <div className="px-4 pb-4">

      {tests === null && !error && (
        <div className="grid place-items-center py-16">
          <div className="w-8 h-8 rounded-full border-2 border-ppurple border-t-transparent animate-spin" />
        </div>
      )}

      {(error || (tests !== null && tests.length === 0)) && (
        <div className="rounded-2xl bg-pcard p-6 text-center shadow-xs">
          <BrainCircuit size={28} strokeWidth={1.75} className="mx-auto mb-2 text-ppurple" />
          <p className="text-[14px] text-pmuted">{tt('aiTestEmpty')}</p>
        </div>
      )}

      <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:items-start">
        {tests?.map((t) => {
          const locked = t.premiumRequired && !isPremium
          return (
            <button
              key={t.id}
              onClick={() => open(t)}
              className="relative rounded-2xl bg-pcard w-full flex items-center gap-3.5 p-4 active:scale-[0.98] transition-[background-color,transform] duration-150 text-left shadow-xs hover:bg-psurface"
            >
              {!t.attempted && (
                <span className="absolute -top-2 right-3 rounded-full bg-[rgb(var(--p-primary-rgb)/0.12)] px-2 py-0.5 text-[11px] font-semibold text-pprimary">
                  {tt('aiTestNew')}
                </span>
              )}
              <div className="flex size-11 shrink-0 items-center justify-center text-pmuted">
                {locked
                  ? <Lock size={24} strokeWidth={1.75} />
                  : t.attempted
                    ? <CheckCircle2 size={24} strokeWidth={1.75} className="text-psuccess" />
                    : <BrainCircuit size={24} strokeWidth={1.75} className="text-pmuted" />}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[16px] font-semibold text-pfg leading-tight truncate">{t.title}</p>
                <div className="text-[11.5px] text-psubtle mt-0.5 flex items-center gap-2.5">
                  <span>{t.taskCount} {tt('aiTestTaskWord')}</span>
                  <span className="inline-flex items-center gap-1">
                    ≤{AI_TEST_MAX_COINS}
                    <CoinIcon size={12} className="inline-block" />
                  </span>
                </div>
                {t.attempted ? (
                  <span className="inline-flex items-center gap-2 mt-2 text-[11px] font-semibold text-psuccess">
                    <span className="inline-flex items-center gap-1">
                      <span className="size-2 rounded-full bg-psuccess" />
                      {tt('aiTestDone')}
                    </span>
                    <span className="tabular-nums">{t.scoreCorrect}/{AI_TEST_GRADED_TASKS} {tt('aiTestCorrectWord').toLowerCase()}</span>
                    {t.coinsAwarded != null && (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <CoinIcon size={12} className="shrink-0" />
                        +{t.coinsAwarded}
                      </span>
                    )}
                  </span>
                ) : locked ? (
                  <span className="inline-flex items-center gap-1 mt-2 text-[11px] font-semibold text-ppurple">
                    <span className="size-2 rounded-full bg-ppurple" />
                    {tt('aiTestPremiumCta')}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 mt-2 text-[11px] font-semibold text-pwarning">
                    <span className="size-2 rounded-full bg-pwarning" />
                    {tt('aiTestStart')}
                  </span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
    </>
  )
}
