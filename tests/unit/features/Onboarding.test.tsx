import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import Onboarding, { OB_TIMING } from '../../../src/features/onboarding/Onboarding'
import { ONBOARDING_STORAGE_KEY } from '../../../src/features/onboarding/types'

describe('Onboarding (Brilliant.org Welcome 1:1 — Math & CS tracks)', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('walks through all 16 screens on the CS & Coding track with CS widgets, CS levels, CS diagnostics, and CS topic cloud', async () => {
    const handleDone = vi.fn()
    const { container } = render(<Onboarding onDone={handleDone} />)

    // 1. Welcome Intro
    expect(container.querySelector('main.first-launch-screen')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Salom, men Koji!/i)
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 2. Subject (pick CS)
    expect(await screen.findByText(/Avval nimani o‘rganmoqchisiz\?/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Davom etish/i })).toBeDisabled()
    fireEvent.click(screen.getByRole('radio', { name: /Informatika va dasturlash/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 3. Motivation
    expect(await screen.findByText(/O‘qishga sizni nima ruhlantiradi\?/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /Karyera o‘sishi/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 4. CS Interstitial Plan (Python funksiyalari)
    expect(await screen.findByText(/shaxsiy o‘quv reja tuzib beraman/i)).toBeInTheDocument()
    expect(screen.getByText(/Python funksiyalari/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 5. CS Interstitial Pace (Python loop stepper)
    expect(await screen.findByText(/eng qulay sur’atda yo‘l-yo‘riq/i)).toBeInTheDocument()
    expect(screen.getByText(/Ekrandagi natija:/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 6. CS Interstitial Guided Sketch
    expect(await screen.findByText(/Ekranda ko‘rsatib, yo‘naltiruvchi savollar/i)).toBeInTheDocument()
    expect(screen.getByText(/juft_yigindi/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 7. Interstitial Proof
    expect(await screen.findByText(/zamonaviy ta’lim ilmi/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 8. Voice Selection
    expect(await screen.findByText(/Qanday ovozda gaplashay\?/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Davom etish/i })).toBeDisabled()
    fireEvent.click(screen.getByRole('radio', { name: /Chuqur/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 9. Age Input
    expect(await screen.findByText(/Yoshingiz nechada\?/i)).toBeInTheDocument()
    const continueBtn = screen.getByRole('button', { name: /Davom etish/i })
    expect(continueBtn).toBeDisabled()
    fireEvent.change(screen.getByLabelText(/Yoshingiz/i), { target: { value: '21' } })
    expect(continueBtn).not.toBeDisabled()
    fireEvent.click(continueBtn)

    // 10. CS Level Selection (NOT Math!)
    expect(await screen.findByText(/Hozirgi dasturlash darajangiz qaysi\?/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /Algoritm va tuzilmalar/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 11. Open Goal
    expect(await screen.findByText(/Yana qaysi mavzu ustida/i)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText(/Mavzu yoki maqsadni yozing/i), {
      target: { value: 'Python va AI' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 12. Diagnostic Intro
    expect(await screen.findByText(/Endi keyingi uchta misolni yecha olasizmi/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 13-15. CS Diagnostics 1, 2, 3
    expect(await screen.findByText(/Robot ▲ ushbu buyruqlardan so‘ng/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /^Ha$/i }))

    expect(await screen.findByText(/Ushbu dastur bajarilganda qanday son/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /^Balki$/i }))

    expect(await screen.findByText(/Tartiblangan ro‘yxatdan sonni eng tez topish/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /^Ha$/i }))

    // 16. Complete Finale (CS Topic Cloud)
    expect(await screen.findByText(/Siz uchun hamma narsa tayyor\./i)).toBeInTheDocument()
    expect(screen.getByText(/Python asoslari/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    await waitFor(() => expect(handleDone).toHaveBeenCalledTimes(1))

    const saved = JSON.parse(localStorage.getItem(ONBOARDING_STORAGE_KEY) || '{}') as Record<string, unknown>
    expect(saved.subject).toBe('cs')
    expect(saved.motivation).toBe('career')
    expect(saved.voiceStyle).toBe('deep')
    expect(saved.age).toBe(21)
    expect(saved.level).toBe('cs_algorithms')
    expect(saved.customGoal).toBe('Python va AI')
    expect(saved.diagnostics).toEqual({
      diagnostic_1: 'yes',
      diagnostic_2: 'maybe',
      diagnostic_3: 'yes',
    })
  })

  it('shows Math widgets, Math levels, Math diagnostics, and Math topic cloud when Matematika is picked', async () => {
    const handleDone = vi.fn()
    render(<Onboarding onDone={handleDone} />)

    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('radio', { name: /Matematika/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    fireEvent.click(screen.getByRole('radio', { name: /Aql charxlash/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 4-7 Math Interstitials
    expect(await screen.findByText(/Chiziqli funksiyalar/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(await screen.findByText(/Keling, shu hadni topamiz/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(await screen.findByText(/\(x \+ 4\)\(x \+ 2\) = \?/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 8. Voice
    fireEvent.click(screen.getByRole('radio', { name: /Mayin/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 9. Age
    fireEvent.change(screen.getByLabelText(/Yoshingiz/i), { target: { value: '18' } })
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 10. Math Level
    expect(await screen.findByText(/Hozirgi matematika darajangiz qaysi\?/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /Funksiyalar va grafiklar/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 11-16. Goal -> Diagnostics -> Math Cloud
    fireEvent.click(screen.getByRole('button', { name: /Hozircha o‘tkazib yuborish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(await screen.findByText(/Ushbu ikki nuqta orasidagi masofani/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /^Ha$/i }))
    expect(await screen.findByText(/Formula yordamida/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /^Ha$/i }))
    expect(await screen.findByText(/nechta yechimi borligini/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /^Balki$/i }))

    expect(await screen.findByText(/Chiziqli funksiyalar/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    await waitFor(() => expect(handleDone).toHaveBeenCalledTimes(1))
  })

  it('back button (<) returns to previous step cleanly', async () => {
    render(<Onboarding onDone={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(await screen.findByText(/Avval nimani o‘rganmoqchisiz\?/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Orqaga/i }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Salom, men Koji!/i)
  })

  it('Sign in shortcut on Welcome calls onDone immediately', () => {
    const handleDone = vi.fn()
    render(<Onboarding onDone={handleDone} />)
    fireEvent.click(screen.getByRole('button', { name: /Akkauntingiz bormi\? Kirish/i }))
    expect(handleDone).toHaveBeenCalledTimes(1)
  })

  it('App gate: onboarding stays BEFORE auth', () => {
    const app = readFileSync(resolve(process.cwd(), 'src/App.tsx'), 'utf8')
    const obIdx = app.indexOf('<Onboarding onDone={finishOnboarding}')
    const authIdx = app.indexOf('} else if (!bypassLocalAuth && !isAuthed) {')
    expect(obIdx).toBeGreaterThan(-1)
    expect(authIdx).toBeGreaterThan(obIdx)
    expect(app).toContain('<Onboarding onDone={finishOnboarding} authed={isAuthed} />')
  })

  it('exports OB_TIMING constants', () => {
    expect(OB_TIMING.slide).toBe(300)
    expect(OB_TIMING.reveal).toBe(250)
  })
})
