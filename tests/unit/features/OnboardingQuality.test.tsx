import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import Onboarding from '../../../src/features/onboarding/Onboarding'
import {
  getDiagnosticDelta,
  getMathDiagnosticRung,
  getStartingTopicLabel,
} from '../../../src/features/onboarding/components/BrilliantWelcomeVisuals'
import {
  clearOnboardingDraft,
  readOnboardingDraft,
  saveOnboardingDraft,
  syncOnboardingProfile,
} from '../../../src/features/onboarding/sync-onboarding'
import {
  getActiveOnboardingSteps,
  getOnboardingSegments,
  isProgressHeaderHidden,
  shouldShowDiagnosticSummary,
  ONBOARDING_DRAFT_KEY,
  ONBOARDING_STORAGE_KEY,
  type OnboardingState,
} from '../../../src/features/onboarding/types'
import { api } from '../../../src/shared/api'

const baseAnswers: OnboardingState = {
  persona: 'learner',
  parentRole: null,
  subject: null,
  motivation: null,
  subGoal: null,
  voiceStyle: null,
  voiceEnabled: true,
  age: '',
  level: null,
  calculusStart: null,
  customGoal: '',
  goalPhotoName: null,
  diagnostics: {},
  dailyGoalMinutes: null,
  studyRoutine: null,
  notificationsAllowed: false,
}

describe('Onboarding — senior quality invariants', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('derives 3-segment progress monotonically from activeSteps across every branch', () => {
    const branches = [
      getActiveOnboardingSteps({ ...baseAnswers, persona: 'parent_teacher', parentRole: 'homeschool' }),
      getActiveOnboardingSteps({ ...baseAnswers, subject: 'math', motivation: 'school' }),
      getActiveOnboardingSteps({ ...baseAnswers, subject: 'cs', motivation: 'sharp' }),
      getActiveOnboardingSteps({ ...baseAnswers, subject: 'math', level: 'calculus', calculusStart: 'calculus' }),
      getActiveOnboardingSteps({ ...baseAnswers, subject: 'math', motivation: 'child' }),
    ]

    for (const steps of branches) {
      let prevSum = -1
      for (const step of steps) {
        const segs = getOnboardingSegments(step, steps)
        expect(segs).toHaveLength(3)
        expect(segs.every((v) => v >= 0 && v <= 100)).toBe(true)
        if (!isProgressHeaderHidden(step)) {
          const sum = segs[0] + segs[1] + segs[2]
          expect(sum).toBeGreaterThanOrEqual(prevSum)
          expect(sum).toBeGreaterThan(0)
          prevSum = sum
        }
      }
    }
  })

  it('keeps the mute control available on Math notifications (audio plays there too)', async () => {
    render(<Onboarding onDone={vi.fn()} authed={true} />)

    fireEvent.click(screen.getByRole('button', { name: /O‘quvchiman/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Matematika/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Aql charxlash/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 4 interstitials + educators
    for (let i = 0; i < 5; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    }
    fireEvent.click(screen.getByRole('radio', { name: /Mayin/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.change(screen.getByLabelText(/Yoshingiz/i), { target: { value: '15' } })
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Funksiyalar va grafiklar/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Hozircha o‘tkazib yuborish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    for (let i = 0; i < 3; i += 1) {
      fireEvent.click(screen.getByRole('radio', { name: /^Ha$/i }))
    }
    expect(await screen.findByText(/Javoblaringizga asosan/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(await screen.findByText(/Chegarasi yo‘q/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(await screen.findByText(/Kunlik o‘qish maqsadingiz qancha\?/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /20 daq/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(await screen.findByText(/O‘qish kuningizga qanday mos tushadi\?/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /Kechki odat/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(await screen.findByText(/Eslatmalar bilan o‘qishda qoling/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Ovozni o‘chirish/i })).toBeInTheDocument()
  })

  it('resumes from a saved draft and clears the draft on completion', async () => {
    saveOnboardingDraft({
      step: 'parent_role',
      answers: { ...baseAnswers, persona: 'parent_teacher' },
      cameFromSignIn: false,
    })
    expect(readOnboardingDraft()?.step).toBe('parent_role')

    const handleDone = vi.fn()
    const { unmount } = render(<Onboarding onDone={handleDone} authed={false} />)
    expect(await screen.findByText(/KIVVIga nima maqsadda kirdingiz\?/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('radio', { name: /Ota-onaman/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Keyinroq kirish/i }))

    await waitFor(() => expect(handleDone).toHaveBeenCalledTimes(1))
    expect(localStorage.getItem(ONBOARDING_DRAFT_KEY)).toBeNull()
    unmount()
  })

  it('falls back to hero when a stored draft has a step invalid for its answers', () => {
    saveOnboardingDraft({ step: 'calculus_start', answers: baseAnswers, cameFromSignIn: false })
    render(<Onboarding onDone={vi.fn()} authed={false} />)
    expect(screen.getByRole('button', { name: /O‘quvchiman/i })).toBeInTheDocument()
  })

  it('retries server sync once before reporting failure', async () => {
    const saveSpy = vi.spyOn(api, 'saveOnboardingProfile').mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ profile: {} as never, completedAt: new Date().toISOString() })
    const ok = await syncOnboardingProfile('user-1', { ...baseAnswers, persona: 'learner' } as never)
    expect(saveSpy).toHaveBeenCalledTimes(2)
    expect(ok).toBe(true)
    expect(localStorage.getItem(ONBOARDING_STORAGE_KEY)).not.toBeNull()
    saveSpy.mockRestore()
  })

  it('uses the shared black secondary Button for every onboarding CTA (no blue primary)', () => {
    render(<Onboarding onDone={vi.fn()} authed={false} />)
    const learner = screen.getByRole('button', { name: /O‘quvchiman/i })
    const parent = screen.getByRole('button', { name: /Ota-ona yoki ustozman/i })
    expect(learner.className).toContain('bg-[#383838]')
    expect(parent.className).toContain('bg-[#383838]')
    expect(learner.className).not.toContain('bg-[#3557ff]')
  })

  it('gives Yes / Maybe / No three distinct effects on the adaptive rung and starting topic', () => {
    expect(getDiagnosticDelta('yes')).toBe(1)
    expect(getDiagnosticDelta('maybe')).toBe(0)
    expect(getDiagnosticDelta('no')).toBe(-1)

    const yes = getMathDiagnosticRung('algebra', 2, { diagnostic_1: 'yes' })
    const maybe = getMathDiagnosticRung('algebra', 2, { diagnostic_1: 'maybe' })
    const no = getMathDiagnosticRung('algebra', 2, { diagnostic_1: 'no' })
    expect(new Set([yes, maybe, no]).size).toBe(3)
    expect(yes).toBe(4)
    expect(maybe).toBe(3)
    expect(no).toBe(2)

    const topAllYes = getStartingTopicLabel('math', 'algebra', { diagnostic_1: 'yes', diagnostic_2: 'yes', diagnostic_3: 'yes' }, false)
    const topMaybe = getStartingTopicLabel('math', 'algebra', { diagnostic_1: 'maybe', diagnostic_2: 'maybe', diagnostic_3: 'maybe' }, false)
    const topAllNo = getStartingTopicLabel('math', 'algebra', { diagnostic_1: 'no', diagnostic_2: 'no', diagnostic_3: 'no' }, false)
    expect(new Set([topAllYes, topMaybe, topAllNo]).size).toBe(3)
  })

  it('routes confident verdict combinations to summary and maybe/all-no straight to the graph finale', () => {
    expect(shouldShowDiagnosticSummary({ diagnostic_1: 'yes', diagnostic_2: 'yes', diagnostic_3: 'yes' })).toBe(true)
    expect(shouldShowDiagnosticSummary({ diagnostic_1: 'no', diagnostic_2: 'maybe', diagnostic_3: 'no' })).toBe(false)
    expect(shouldShowDiagnosticSummary({ diagnostic_1: 'no', diagnostic_2: 'no', diagnostic_3: 'no' })).toBe(false)
  })

  it('uses Brilliant color-coded verdict pills with 14% tint and colored border', () => {
    saveOnboardingDraft({
      step: 'diagnostic_1',
      answers: {
        ...baseAnswers,
        subject: 'math',
        level: 'algebra',
        motivation: 'sharp',
        diagnostics: { diagnostic_1: 'maybe' },
      },
      cameFromSignIn: false,
    })
    render(<Onboarding onDone={vi.fn()} authed={true} />)
    const maybe = screen.getByRole('radio', { name: /^Balki$/i })
    const yes = screen.getByRole('radio', { name: /^Ha$/i })
    expect(maybe.className).toContain('border-[var(--ob-verdict)]')
    expect(maybe.className).toContain('bg-[rgb(var(--ob-verdict-rgb)/0.14)]')
    expect(yes.className).toContain('border-transparent')
  })

  it('routes a no/maybe/no diagnostic sequence directly to the finale without the summary card', () => {
    saveOnboardingDraft({
      step: 'diagnostic_3',
      answers: {
        ...baseAnswers,
        subject: 'math',
        level: 'arithmetic',
        motivation: 'sharp',
        diagnostics: { diagnostic_1: 'no', diagnostic_2: 'maybe' },
      },
      cameFromSignIn: false,
    })
    render(<Onboarding onDone={vi.fn()} authed={true} />)
    fireEvent.click(screen.getByRole('radio', { name: /^Yo‘q$/i }))
    expect(screen.queryByText(/Javoblaringizga asosan/i)).not.toBeInTheDocument()
    expect(screen.getByText(/Chegarasi yo‘q/i)).toBeInTheDocument()
  })

  it('renders the multiple-choice 3rd diagnostic question with 3 options', () => {
    saveOnboardingDraft({
      step: 'diagnostic_3',
      answers: {
        ...baseAnswers,
        subject: 'math',
        level: 'calculus',
        motivation: 'sharp',
        diagnostics: { diagnostic_1: 'yes', diagnostic_2: 'yes' },
      },
      cameFromSignIn: false,
    })
    render(<Onboarding onDone={vi.fn()} authed={true} />)
    expect(screen.getByText(/Nechta yechimi borligini aniqlay olasizmi/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Bitta yechim/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Cheksiz ko‘p yechim/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Yechim yo‘q/i })).toBeInTheDocument()
    expect(screen.queryByRole('radiogroup', { name: /Ishonch/i })).not.toBeInTheDocument()
  })

  it('shows an explicit message when speech dictation is unsupported', () => {
    saveOnboardingDraft({
      step: 'goal',
      answers: { ...baseAnswers, subject: 'math', motivation: 'sharp', level: 'algebra' },
      cameFromSignIn: false,
    })
    render(<Onboarding onDone={vi.fn()} authed={true} />)
    fireEvent.click(screen.getByRole('button', { name: /Ovoz bilan aytish/i }))
    expect(screen.getByRole('status')).toHaveTextContent(/Ovoz bilan kiritish bu brauzerda ishlamaydi/i)
  })

  it('wires the dedicated Brilliant Koji speech Rive stage with speech bubble triggers', async () => {
    const { readFileSync } = await import('node:fs')
    const { resolve } = await import('node:path')
    const mascot = readFileSync(resolve(process.cwd(), 'src/features/onboarding/KojiMascot.tsx'), 'utf8')
    expect(mascot).toContain('koji_speech_apr_22_26.riv')
    expect(mascot).toContain('MAIN_KojiSpeech')
    expect(mascot).toContain('KojiSpeechVM')
    expect(mascot).toContain('speechOne')
    expect(mascot).toContain('speechTwo')
    expect(mascot).toContain('speechThree')
    expect(mascot).toContain('exitKoji')
    expect(mascot).toContain('glowSolidIntentsity')
  })

  it('clears the draft on account reset', async () => {
    saveOnboardingDraft({ step: 'age', answers: baseAnswers, cameFromSignIn: false })
    const { emitAccountReset } = await import('../../../src/shared/lib/account-events')
    emitAccountReset()
    expect(localStorage.getItem(ONBOARDING_DRAFT_KEY)).toBeNull()
    expect(readOnboardingDraft()).toBeNull()
    expect(clearOnboardingDraft()).toBeUndefined()
  })
})
