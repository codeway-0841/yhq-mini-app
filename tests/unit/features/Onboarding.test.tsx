import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import Onboarding, { OB_TIMING } from '../../../src/features/onboarding/Onboarding'
import {
  computeStartingTopicIndex,
  getMathDiagnosticRung,
} from '../../../src/features/onboarding/components/BrilliantWelcomeVisuals'
import { ONBOARDING_STORAGE_KEY } from '../../../src/features/onboarding/types'

describe('Onboarding (100%-verified Brilliant Android decision tree — all branches)', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('Parent / Homeschool short 7-screen flow ends at "Ota-ona profilingizni yarating" without subject or diagnostics', async () => {
    const handleDone = vi.fn()
    render(<Onboarding onDone={handleDone} authed={false} />)

    fireEvent.click(screen.getByRole('button', { name: /Ota-ona yoki ustozman/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(await screen.findByText(/KIVVIga nima maqsadda kirdingiz\?/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /Uyda o‘qitaman/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Parent Trust (`A3_homeschool_1`)
    expect(await screen.findByText(/To‘g‘ri joydasiz/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Parent Tools 4 rows (`A3_homeschool_2`)
    expect(await screen.findByText(/eng yaxshi vositalarni beradi/i)).toBeInTheDocument()
    expect(screen.getByText(/Shaxsiy ustoz/i)).toBeInTheDocument()
    expect(screen.getByText(/Ota-ona hisobotlari/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Parent Ready transition (`A3_03_subj`)
    expect(await screen.findByText(/Keling, farzandingizni o‘qitishni boshlaymiz!/i)).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Parent Profile Sign Up (`A3_04_subject`)
    expect(await screen.findByText(/Ota-ona profilingizni yarating/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Telegram/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Keyinroq kirish/i }))

    await waitFor(() => expect(handleDone).toHaveBeenCalledTimes(1))
    const saved = JSON.parse(localStorage.getItem(ONBOARDING_STORAGE_KEY) || '{}') as Record<string, unknown>
    expect(saved.persona).toBe('parent_teacher')
    expect(saved.parentRole).toBe('homeschool')
  })

  it('Teacher / Self role skips Motivation & Sub-Goal and lands directly on Math Skill Map (`A4_self_2`)', async () => {
    render(<Onboarding onDone={vi.fn()} authed={false} />)

    fireEvent.click(screen.getByRole('button', { name: /Ota-ona yoki ustozman/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /O‘zim uchun o‘qiyman/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(await screen.findByText(/Avval nimani o‘rganmoqchisiz\?/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /Matematika/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Skips Motivation & Sub-Goal -> lands directly on studio Math Skill Map vector artwork!
    const mapImg = await screen.findByRole('img', { name: /Matematika ko‘nikmalari xaritasi/i })
    expect(mapImg).toHaveAttribute('data-artwork', 'math_skill_map')
  })

  it('Learner choosing "Farzandimga yordam" jumps directly into Parent Trust -> Parent Tools -> Parent Ready', async () => {
    const handleDone = vi.fn()
    render(<Onboarding onDone={handleDone} authed={true} />)

    fireEvent.click(screen.getByRole('button', { name: /O‘quvchiman/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Matematika/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Farzandimga yordam/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(await screen.findByText(/To‘g‘ri joydasiz/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(await screen.findByText(/Ota-ona hisobotlari/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(await screen.findByText(/Keling, farzandingizni o‘qitishni boshlaymiz!/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    await waitFor(() => expect(handleDone).toHaveBeenCalledTimes(1))
  })

  // CS + Staying sharp skips sub_goal, shows Photo Filter project, CS Weak Spots (2FA loop), Guided Delivery, Ask Koji CS, 4-stage finale, daily goal & routine, purple bell, Telegram signup
  it('CS + Staying sharp skips sub_goal, shows Photo Filter project (`C3_cs_sharp_next`), daily goal & routine, purple bell, Telegram signup', async () => {
    const handleDone = vi.fn()
    render(<Onboarding onDone={handleDone} authed={false} />)

    fireEvent.click(screen.getByRole('button', { name: /O‘quvchiman/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Informatika va dasturlash/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Aql charxlash/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // CS Interstitial 1 for Staying sharp -> Studio Photo Filter artwork
    expect(await screen.findByText(/foto-filtr yaratish/i)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Python foto-filtr loyihasi/i })).toHaveAttribute(
      'data-artwork',
      'cs_photo_filter',
    )
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // CS Interstitials 2..4 (Weak Spots 2FA -> Guided Delivery Grid -> Ask Koji CS)
    expect(await screen.findByRole('img', { name: /Python 2FA sikli/i })).toHaveAttribute(
      'data-artwork',
      'cs_weak_spots',
    )
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(await screen.findByRole('img', { name: /Yetkazib berish marshruti algoritmi/i })).toHaveAttribute(
      'data-artwork',
      'cs_delivery_map',
    )
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(await screen.findByRole('img', { name: /Kojidan istalgan savolni so‘rang/i })).toHaveAttribute(
      'data-artwork',
      'ask_koji_cs',
    )
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Voice -> directly to CS Level (no Age screen!) -> Complete (NO 3 diagnostics!) -> Daily Goal -> Daily Routine -> CS Notifications (with progress bar & mute) -> Sign Up
    fireEvent.click(screen.getByRole('radio', { name: /Chuqur/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(await screen.findByText(/def circle\(/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /O‘rta/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(await screen.findByText(/Chegarasi yo‘q/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(await screen.findByText(/Kunlik o‘qish maqsadingiz qancha\?/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /20 daq/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(await screen.findByText(/O‘qish kuningizga qanday mos tushadi\?/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /Kechki odat/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(await screen.findByText(/4-daraja: Dastur loyihalashga 1 qadam/i)).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Ovozni o‘chirish/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Bildirishnomalarga ruxsat berish/i }))

    expect(await screen.findByText(/bepul profil yarating/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Keyinroq kirish/i }))

    await waitFor(() => expect(handleDone).toHaveBeenCalledTimes(1))
    const saved = JSON.parse(localStorage.getItem(ONBOARDING_STORAGE_KEY) || '{}') as Record<string, unknown>
    expect(saved.dailyGoalMinutes).toBe(20)
    expect(saved.studyRoutine).toBe('night')
  })

  it('CS + School uses shared sub-goal heading and shows Yangi narsa o‘rganish + Imtihonga tayyorlanish (`ev_09`)', async () => {
    render(<Onboarding onDone={vi.fn()} authed={false} />)
    fireEvent.click(screen.getByRole('button', { name: /O‘quvchiman/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Informatika va dasturlash/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /O‘qishda a’lo bo‘lish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(await screen.findByText(/Hozir sizga eng ko‘p nima yordam beradi\?/i)).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Yangi narsa o‘rganish/i })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Imtihonga tayyorlanish/i })).toBeInTheDocument()
  })

  it('Math + School -> Homework scanner + Arithmetic binary adaptive tree -> AI-scan summary -> Math notifications (< back only)', async () => {
    const handleDone = vi.fn()
    render(<Onboarding onDone={handleDone} authed={true} />)

    fireEvent.click(screen.getByRole('button', { name: /O‘quvchiman/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Matematika/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /O‘qishda a’lo bo‘lish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Uy vazifasida yordam/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Homework Scanner video stage + 3 remaining interstitials
    expect(await screen.findByText(/Uy vazifangizni tekshirib/i)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Uy vazifasini tekshirish/i })).toHaveAttribute(
      'data-artwork',
      'math_homework_scan',
    )
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Voice -> directly to Arithmetic Level -> Goal -> Diagnostic Intro -> Binary Adaptive Tree!
    fireEvent.click(screen.getByRole('radio', { name: /Mayin/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Arifmetika/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Hozircha o‘tkazib yuborish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // D1 (`arith_1`): coordinates of (-3, 2) -> click No -> D2 (`arith_2a`): `-6 + 2` sum -> click Yes -> D3 (`arith_3b`): plot on y = 4!
    expect(await screen.findByText(/Bu nuqtaning koordinatalarini yoza olasizmi\?/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /^Yo‘q$/i }))

    expect(await screen.findByText(/Yig‘indini topa olasizmi\?/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /^Ha$/i }))

    expect(await screen.findByText(/y = 4 to‘g‘ri chizig‘ida nuqta belgilay olasizmi\?/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /^Ha$/i }))

    // Diagnostic summary retains the 3rd diagnostic graphic and transitions directly to Math Notifications (no duplicate complete / daily_goal / daily_routine!)
    expect(await screen.findByText(/Javoblaringizga asosan/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    expect(await screen.findByText(/Eslatmalar bilan o‘qishda qoling/i)).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Keyinroq/i }))
    await waitFor(() => expect(handleDone).toHaveBeenCalledTimes(1))
  })

  it('Math Calculus shows "Qayerdan boshlashni xohlaysiz?" (`B8_calc_d1`) and skips 3 diagnostics when Calculus is chosen', async () => {
    render(<Onboarding onDone={vi.fn()} authed={false} />)
    fireEvent.click(screen.getByRole('button', { name: /O‘quvchiman/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Matematika/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Karyera o‘sishi/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    // 4 interstitials
    for (let i = 0; i < 4; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    }
    // Voice -> Calculus -> Goal
    fireEvent.click(screen.getByRole('radio', { name: /Mayin/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Matematik analiz/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Hozircha o‘tkazib yuborish/i }))

    // Calculus Start Choice screen (`B8_calc_d1`)
    expect(await screen.findByText(/Qayerdan boshlashni xohlaysiz\?/i)).toBeInTheDocument()
    expect(screen.getByText(/Tavsiya etiladi/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /Matematik analiz/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Skips 3 diagnostics straight to Complete (`B8_calc_after_calc`)!
    expect(await screen.findByText(/Chegarasi yo‘q/i)).toBeInTheDocument()
  })

  it('Sign in shortcut on Hero opens dedicated Telegram-only Sign In screen (no Email/Password), switches to Sign Up, and backs out cleanly', async () => {
    render(<Onboarding onDone={vi.fn()} authed={false} />)
    fireEvent.click(screen.getByRole('button', { name: /Akkauntingiz bormi\? Kirish/i }))

    expect(await screen.findByText(/Profilingizga kiring/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Telegram/i })).toBeInTheDocument()
    expect(screen.queryByLabelText(/Email/i)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/Parol/i)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Akkauntingiz yo‘qmi\? Ro‘yxatdan o‘tish/i }))
    expect(await screen.findByText(/bepul profil yarating/i)).toBeInTheDocument()
    expect(screen.queryByLabelText(/Email/i)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Orqaga/i }))
    expect(await screen.findByText(/Profilingizga kiring/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Orqaga/i }))
    expect(await screen.findByRole('button', { name: /O‘quvchiman/i })).toBeInTheDocument()
  })

  it('App gate & adaptive math ladder math invariants hold', () => {
    const app = readFileSync(resolve(process.cwd(), 'src/App.tsx'), 'utf8')
    const obIdx = app.indexOf('<Onboarding onDone={finishOnboarding}')
    const authIdx = app.indexOf('} else if (!bypassLocalAuth && !isAuthed) {')
    expect(obIdx).toBeGreaterThan(-1)
    expect(authIdx).toBeGreaterThan(obIdx)

    // Arithmetic: starts at rung 1 -> No -> rung 0; Yes -> rung 2 -> Yes -> rung 3
    expect(getMathDiagnosticRung('arithmetic', 1, {})).toBe(1)
    expect(getMathDiagnosticRung('arithmetic', 2, { diagnostic_1: 'no' })).toBe(0)
    expect(getMathDiagnosticRung('arithmetic', 2, { diagnostic_1: 'yes' })).toBe(2)
    expect(getMathDiagnosticRung('basic_algebra', 3, { diagnostic_1: 'yes', diagnostic_2: 'yes' })).toBe(5)

    // Starting topic index adapts to both level and diagnostics
    expect(computeStartingTopicIndex('math', 'algebra', { d1: 'no', d2: 'no', d3: 'no' }))
      .toBeLessThan(computeStartingTopicIndex('math', 'algebra', { d1: 'yes', d2: 'yes', d3: 'yes' }))
    expect(OB_TIMING.slide).toBe(300)
  })
})
