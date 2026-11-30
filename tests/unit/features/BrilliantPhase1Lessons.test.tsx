import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ZvukiBukvyInteractivePhase1 } from '../../../src/features/darslik-rustili/ZvukiBukvyInteractivePhase1'
import { SonornyeInteractivePhase1 } from '../../../src/features/darslik-rustili/Block1Phase1Lessons'

vi.mock('../../../src/features/lessons', () => ({
  PathMascot: () => <div data-testid="koji-mascot" />,
}))

vi.mock('../../../src/shared/lib/speech', () => ({
  speak: vi.fn(),
  stopSpeaking: vi.fn(),
}))

vi.mock('../../../src/shared/lib/sounds', () => ({
  playSound: vi.fn(),
}))

describe('Brilliant Phase-1 Interactive Lessons', () => {
  it('shows warm amber Phase-1 retry sheet on wrong answer in ZvukiBukvyInteractivePhase1', () => {
    const onClose = vi.fn()
    const onStartPractice = vi.fn()
    render(<ZvukiBukvyInteractivePhase1 onClose={onClose} onStartPractice={onStartPractice} />)

    // Step 0: 1:1 Brilliant Intro screen
    expect(screen.getByText(/Tovushlar va harflar/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Enter wrong counts (2, 2 instead of 3, 3 for ДОМ)
    fireEvent.click(screen.getByRole('button', { name: '2' }))
    fireEvent.click(screen.getByRole('button', { name: '2' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))

    expect(screen.getByText(/Yana bir oz\./i)).toBeTruthy()
    expect(screen.getByRole('button', { name: /Qayta urinish/i })).toBeTruthy()
    expect(document.querySelector('.brilliant-practice-dock')).toHaveAttribute('data-state', 'wrong')
    expect(onStartPractice).not.toHaveBeenCalled()
  })

  it('completes SonornyeInteractivePhase1 and hands off to real TopicCheck via onStartPractice', () => {
    const onClose = vi.fn()
    const onStartPractice = vi.fn()
    render(<SonornyeInteractivePhase1 onClose={onClose} onStartPractice={onStartPractice} />)

    // Step 1: pick М and Р
    fireEvent.click(screen.getByRole('button', { name: 'М' }))
    fireEvent.click(screen.getByRole('button', { name: 'Р' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    expect(screen.getByText(/\+10 XP/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Step 2: 5 sonor orbs reveal
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Step 3: ЛИМОН → Л, М, Н
    fireEvent.click(screen.getByRole('button', { name: 'Л' }))
    fireEvent.click(screen.getByRole('button', { name: 'М' }))
    fireEvent.click(screen.getByRole('button', { name: 'Н' }))
    fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // Step 4: Synthesis → hand off to Skill Check Rive in real TopicCheck
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(onStartPractice).toHaveBeenCalledTimes(1)
  })
})
