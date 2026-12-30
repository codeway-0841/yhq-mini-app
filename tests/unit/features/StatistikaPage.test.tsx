/**
 * Statistika sahifasi — store'dagi counterlardan hosila ko'rsatkichlar
 * (XP, to'g'ri javoblar, aniqlik, seriya), haftalik grafik va zaif mavzular ro'yxati.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'

const { mockNavigate, mockHistory, mockTopMistakes } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockHistory: vi.fn(),
  mockTopMistakes: vi.fn(),
}))
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return { ...actual, useNavigate: () => mockNavigate }
})
vi.mock('../../../src/shared/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../src/shared/api')>()
  return { ...actual, api: { ...actual.api, getDailyHistory: mockHistory, getTopMistakes: mockTopMistakes } }
})

import StatistikaPage from '../../../src/features/stats/StatistikaPage'
import { config } from '../../../src/shared/config'
import { useAppStore } from '../../../src/shared/store/useAppStore'
import { useSubjectStore } from '../../../src/shared/store/useSubjectStore'
import { useQuestionsStore } from '../../../src/shared/store/useQuestionsStore'
import { useDailyStore } from '../../../src/shared/store/useDailyStore'
import { questionKey } from '../../../shared/subjects'

const today = () => new Date().toLocaleDateString('sv-SE')

beforeEach(() => {
  mockNavigate.mockReset()
  mockHistory.mockReset().mockResolvedValue({ rows: [] })
  useSubjectStore.setState({ subjectId: 'yhq' })
  useQuestionsStore.setState({
    questions: [
      { id: 1, topicId: 10, text: 'a' },
      { id: 2, topicId: 10, text: 'b' },
      { id: 3, topicId: 20, text: 'c' },
    ] as never[],
    topics: [
      { id: 10, nameUz: 'Belgilar', nameRu: 'Знаки' },
      { id: 20, nameUz: 'Chiziqlar', nameRu: 'Разметка' },
    ] as never[],
    loaded: true, loading: false,
  })
  useDailyStore.setState({ streaks: { yhq: 5 } as never })
  useAppStore.setState({
    settings: { ...useAppStore.getState().settings, language: 'uz' },
    user: { id: '12345', firstName: 'Ali' } as never,
    totalCorrect: 120, totalWrong: 30, totalAnswered: 150,
    xp: 450,
    wrongByTicket: {},
  })
})

describe('StatistikaPage', () => {
  it('XP, to\'g\'ri javoblar, aniqlik va seriyani counterlardan hisoblaydi (Level yo\'q)', () => {
    render(<StatistikaPage />)

    expect(screen.getByText('450')).toBeInTheDocument()   // XP
    expect(screen.getAllByText('120').length).toBeGreaterThanOrEqual(1) // to'g'ri javoblar
    expect(screen.getByText("to'g'ri")).toBeInTheDocument()
    expect(screen.getByText('80%')).toBeInTheDocument()   // aniqlik = 120/150
    expect(screen.getByText('5')).toBeInTheDocument()     // kunlik seriya
    expect(screen.queryByText('Level')).not.toBeInTheDocument()
  })

  it('javob berilmagan holatda aniqlik 0% (nolga bo\'linish yo\'q)', () => {
    useAppStore.setState({ totalCorrect: 0, totalWrong: 0, totalAnswered: 0, xp: 0 })
    render(<StatistikaPage />)

    expect(screen.getByText('0%')).toBeInTheDocument()
  })

  it('haftalik grafik server tarixidan yig\'iladi', async () => {
    mockHistory.mockResolvedValue({
      rows: [{ date: today(), subjectId: 'yhq', answered: 42, correct: 30, fixed: 2 }],
    })
    render(<StatistikaPage />)

    await waitFor(() => expect(mockHistory).toHaveBeenCalledWith('12345', expect.any(String), 'yhq'))
    expect(await screen.findByText(/Hafta · 42 savol/)).toBeInTheDocument()
  })

  it('tarix bo\'sh bo\'lsa hafta 0 savol bilan chiziladi', async () => {
    render(<StatistikaPage />)

    expect(await screen.findByText(/Hafta · 0 savol/)).toBeInTheDocument()
  })

  it('zaif mavzular xatolar asosida ko\'rsatiladi', () => {
    useAppStore.setState({
      wrongByTicket: {
        [questionKey('yhq', 1)]: 3,
        [questionKey('yhq', 2)]: 1,
        [questionKey('yhq', 3)]: 1,
      },
    })
    render(<StatistikaPage />)

    expect(screen.getByText('Belgilar')).toBeInTheDocument()
    expect(screen.getByText('Chiziqlar')).toBeInTheDocument()
  })

  it('mehmon (userId 0) uchun tarix so\'ralmaydi', () => {
    useAppStore.setState({ user: { id: '0', firstName: 'Mehmon' } as never })
    render(<StatistikaPage />)

    expect(mockHistory).not.toHaveBeenCalled()
  })
})

describe('StatistikaPage v2 (server mistakes overview)', () => {
  beforeEach(() => {
    ;(config as { testSessionsV2Enabled: boolean }).testSessionsV2Enabled = true
    mockTopMistakes.mockReset().mockResolvedValue({
      total: 5,
      byTopic: [
        { topicId: 10, count: 4 },
        { topicId: 20, count: 1 },
      ],
      top: [],
    })
  })

  afterEach(() => {
    ;(config as { testSessionsV2Enabled: boolean }).testSessionsV2Enabled = false
  })

  it('zaif mavzularni full-bank mapping siz server overview dan chizadi', async () => {
    // Savollar BO'SH — legacy questionId→topic mapping ishlamaydi
    useQuestionsStore.setState({ questions: [], loaded: false, loading: false })

    render(<StatistikaPage />)

    expect(await screen.findByText('Belgilar')).toBeTruthy()
    expect(screen.getByText('Chiziqlar')).toBeTruthy()
    expect(mockTopMistakes).toHaveBeenCalledWith('yhq', 'uz')
  })

  it('takrorlash server mistakes+topic session ochadi (master ID YO\'Q)', async () => {
    useQuestionsStore.setState({ questions: [], loaded: false, loading: false })
    render(<StatistikaPage />)

    await screen.findByText('Belgilar')
    fireEvent.click(screen.getAllByText(/Takrorlash/)[0])

    expect(mockNavigate).toHaveBeenCalledWith('/test/1', {
      state: {
        mode: 'mistakes',
        serverSelector: { type: 'mistakes', topicId: 10 },
        title: 'Belgilar',
      },
    })
  })
})
