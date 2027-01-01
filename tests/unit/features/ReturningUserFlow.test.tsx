import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import ReturningUserFlow from '../../../src/features/onboarding/ReturningUserFlow'
import {
  getReturningAbsenceTier,
  markRuxShownToday,
  readRuxState,
  touchRuxActivity,
  RUX_STORAGE_KEY,
} from '../../../src/features/onboarding/rux-state'
import { useAppStore } from '../../../src/shared/store/useAppStore'
import { useQuestionsStore } from '../../../src/shared/store/useQuestionsStore'
import { useDailyStore } from '../../../src/shared/store/useDailyStore'
import { useSubjectStore } from '../../../src/shared/store/useSubjectStore'

const DAY_MS = 24 * 60 * 60 * 1000

describe('rux-state — qaytgan foydalanuvchi tanaffus tekshiruvi', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('yangi foydalanuvchi (totalAnswered === 0) uchun null qaytaradi', () => {
    const now = Date.UTC(2026, 11, 30)
    expect(
      getReturningAbsenceTier({
        lastActiveAt: now - 10 * DAY_MS,
        lastShownDate: null,
        today: '2026-12-30',
        now,
        totalAnswered: 0,
      }),
    ).toBeNull()
  })

  it('3..6 kun tanaffus uchun short, 7+ kun uchun long, <3 kun uchun null qaytaradi', () => {
    const now = Date.UTC(2026, 11, 30)
    expect(
      getReturningAbsenceTier({
        lastActiveAt: now - 2 * DAY_MS,
        lastShownDate: null,
        today: '2026-12-30',
        now,
        totalAnswered: 12,
      }),
    ).toBeNull()

    expect(
      getReturningAbsenceTier({
        lastActiveAt: now - 4 * DAY_MS,
        lastShownDate: null,
        today: '2026-12-30',
        now,
        totalAnswered: 12,
      }),
    ).toBe('short')

    expect(
      getReturningAbsenceTier({
        lastActiveAt: now - 9 * DAY_MS,
        lastShownDate: null,
        today: '2026-12-30',
        now,
        totalAnswered: 12,
      }),
    ).toBe('long')
  })

  it('bugun allaqachon ko‘rsatilgan bo‘lsa null qaytaradi', () => {
    const now = Date.UTC(2026, 11, 30)
    expect(
      getReturningAbsenceTier({
        lastActiveAt: now - 10 * DAY_MS,
        lastShownDate: '2026-12-30',
        today: '2026-12-30',
        now,
        totalAnswered: 5,
      }),
    ).toBeNull()
  })

  it('yangi qurilmada lastActiveAt yo‘q bo‘lsa server lastExtendedDate dan hisoblaydi', () => {
    const now = new Date(2026, 11, 30, 12, 0).getTime()
    expect(
      getReturningAbsenceTier({
        lastActiveAt: null,
        lastExtendedDate: '2026-12-20',
        lastShownDate: null,
        today: '2026-12-30',
        now,
        totalAnswered: 20,
      }),
    ).toBe('long')
  })

  it('touchRuxActivity va markRuxShownToday localStorage holatini saqlaydi', () => {
    touchRuxActivity(1_700_000_000_000)
    expect(readRuxState()).toEqual({ lastActiveAt: 1_700_000_000_000, lastShownDate: null })

    markRuxShownToday('2026-12-30', 1_700_000_500_000)
    expect(readRuxState()).toEqual({ lastActiveAt: 1_700_000_500_000, lastShownDate: '2026-12-30' })
    expect(localStorage.getItem(RUX_STORAGE_KEY)).not.toBeNull()
  })
})

describe('ReturningUserFlow — tayyor Darslik/Test komponentlari bilan RUX oqimi', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    useSubjectStore.setState({ subjectId: 'yhq' })
    useDailyStore.setState({
      globalStreak: 1,
      celebrationStreak: null,
      celebrationMeta: null,
    })
    useQuestionsStore.setState({
      loaded: true,
      loading: false,
      subjectId: 'yhq',
      lang: 'uz',
      questions: [
        {
          id: 101,
          ticket: 1,
          text: '1-savol matni',
          options: [
            { id: 'F1', text: 'To‘g‘ri javob' },
            { id: 'F2', text: 'Noto‘g‘ri javob' },
          ],
          correctAnswer: '',
          explanation: '',
          category: 'test',
        },
        {
          id: 102,
          ticket: 1,
          text: '2-savol matni',
          options: [
            { id: 'F1', text: 'Birinchi variant' },
            { id: 'F2', text: 'Ikkinchi variant' },
          ],
          correctAnswer: '',
          explanation: '',
          category: 'test',
        },
        {
          id: 103,
          ticket: 1,
          text: '3-savol matni',
          options: [
            { id: 'F1', text: 'Uchinchi to‘g‘ri' },
            { id: 'F2', text: 'Uchinchi xato' },
          ],
          correctAnswer: '',
          explanation: '',
          category: 'test',
        },
      ],
    })
    useAppStore.setState((s) => ({
      ...s,
      user: null,
      xp: 100,
      wrongByTicket: {},
      solvedQuestions: [],
      settings: { ...s.settings, language: 'uz', theme: 'dark' },
      submitAnswer: vi.fn().mockImplementation(async (_qId: number, selected: string | null) => {
        const correct = selected === 'F1'
        if (correct) {
          useAppStore.setState((st) => ({ ...st, xp: st.xp + 15 }))
        }
        return {
          correct,
          correctAnswer: 'F1',
          duplicate: false,
          coinsEarned: 0,
          xpEarned: correct ? 15 : 0,
        }
      }),
    }))
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('Welcome → Loader → 3 savol (OptionButton + BrilliantPracticeFeedbackDock) → Score → XP → Streak → Charge → onFinish oqimini yakunlaydi', async () => {
    const onFinish = vi.fn()
    render(<ReturningUserFlow tier="long" preview onFinish={onFinish} />)

    // 1. Welcome
    expect(screen.getByText(/Darsga qaytamizmi\?/i)).toBeInTheDocument()
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Tezkor takrorlash/i }))
    })

    // 2. Lesson loader
    expect(screen.getByRole('status')).toBeInTheDocument()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(800)
    })

    // 3. Quiz — 1-savol to‘g‘ri (yashil dock), 2 va 3-savol xato (sariq dock)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
    fireEvent.click(screen.getByRole('button', { name: /A\s*To‘g‘ri javob/i }))
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    })
    const correctDock = screen.getByTestId('practice-feedback-dock')
    expect(correctDock).toHaveAttribute('data-state', 'correct')
    expect(screen.getByText(/To‘g‘ri!/i)).toBeInTheDocument()
    expect(screen.getByText(/\+15 XP/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 2-savol xato
    fireEvent.click(screen.getByRole('button', { name: /B\s*Ikkinchi variant/i }))
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    })
    expect(screen.getByTestId('practice-feedback-dock')).toHaveAttribute('data-state', 'wrong')
    expect(screen.getByText(/Noto‘g‘ri/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 3-savol xato -> Yakunlash
    fireEvent.click(screen.getByRole('button', { name: /B\s*Uchinchi xato/i }))
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    })
    fireEvent.click(screen.getByRole('button', { name: /Yakunlash/i }))

    // 4. Score (1/3)
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('/3')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 5. XP summary
    expect(screen.getByText(/JAMI XP/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 6. Streak Spark
    expect(screen.getByText(/Yangi seriyani boshladingiz!/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    // 7. Streak Charge
    expect(screen.getByText(/Seriya zaryadi oldingiz!/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Bosh sahifaga o‘tish/i }))

    expect(onFinish).toHaveBeenCalledWith('home')
  })

  it('0/3 natijada OptionButton (border-pprimary) va BrilliantPracticeFeedbackDock ishlaydi', async () => {
    const onFinish = vi.fn()
    const { container } = render(<ReturningUserFlow tier="short" onFinish={onFinish} />)

    const main = container.querySelector('main')
    expect(main).toHaveClass('fixed', 'inset-0')

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Tezkor takrorlash/i }))
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(800)
    })

    const optB = screen.getByRole('button', { name: /B\s*Noto‘g‘ri javob/i })
    fireEvent.click(optB)
    expect(optB).toHaveClass('border-pprimary')

    // 1..3-savollar xato -> 0/3 va 0 XP
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    })
    expect(screen.getByTestId('practice-feedback-dock')).toHaveAttribute('data-state', 'wrong')
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    fireEvent.click(screen.getByRole('button', { name: /B\s*Ikkinchi variant/i }))
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    })
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))

    fireEvent.click(screen.getByRole('button', { name: /B\s*Uchinchi xato/i }))
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    })
    fireEvent.click(screen.getByRole('button', { name: /Yakunlash/i }))

    expect(screen.getByText('0')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(screen.getByText(/Yaxshi urinish!/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Davom etish/i }))
    expect(onFinish).toHaveBeenCalledWith('home')
  })

  it('user keshda bo‘lib submitAnswer xato qaytarsa ham preview (#/rux) da tayyor BrilliantPracticeFeedbackDock chiqadi', async () => {
    useAppStore.setState((s) => ({
      ...s,
      user: { id: '998877', firstName: 'Test', username: 'test', tariff: 'free' } as never,
      submitAnswer: vi.fn().mockResolvedValue({ fatal: true, code: 'unauthorized' }),
    }))

    const onFinish = vi.fn()
    render(<ReturningUserFlow tier="long" preview onFinish={onFinish} />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Tezkor takrorlash/i }))
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(800)
    })

    const optA = screen.getByRole('button', { name: /A\s*To‘g‘ri javob/i })
    const optB = screen.getByRole('button', { name: /B\s*Noto‘g‘ri javob/i })
    fireEvent.click(optB)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    })

    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
    expect(screen.getByTestId('practice-feedback-dock')).toHaveAttribute('data-state', 'wrong')
    expect(optA).toHaveClass('border-[#21c65b]')
    expect(optB).toHaveClass('border-[#eab308]')
  })

  it('rasmli savolda loading paytida preload qiladi va aspect-[16/10] konteynerda eager yuklaydi', async () => {
    useQuestionsStore.setState((s) => ({
      ...s,
      questions: s.questions.map((q) => ({ ...q, image: '/images/yhq/1.jpg' })),
    }))

    const onFinish = vi.fn()
    const { container } = render(<ReturningUserFlow tier="short" preview onFinish={onFinish} />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Tezkor takrorlash/i }))
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1600)
    })

    const img = container.querySelector('img')
    expect(img).not.toBeNull()
    expect(img).toHaveAttribute('loading', 'eager')
    expect(img).toHaveAttribute('decoding', 'async')
    expect(img?.parentElement).toHaveClass('aspect-[16/10]')
  })

  it('server duplicate javobda xpEarned=0 qaytarsa soxta +15 XP ko‘rsatmaydi', async () => {
    useAppStore.setState((s) => ({
      ...s,
      submitAnswer: vi.fn().mockResolvedValue({
        correct: true,
        correctAnswer: 'F1',
        duplicate: true,
        coinsEarned: 0,
        xpEarned: 0,
      }),
    }))

    render(<ReturningUserFlow tier="short" onFinish={vi.fn()} />)
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Tezkor takrorlash/i }))
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(800)
    })

    fireEvent.click(screen.getByRole('button', { name: /A\s*To‘g‘ri javob/i }))
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Tekshirish/i }))
    })

    expect(screen.getByTestId('practice-feedback-dock')).toHaveAttribute('data-state', 'correct')
    expect(screen.queryByText(/\+15 XP/i)).not.toBeInTheDocument()
  })
})
