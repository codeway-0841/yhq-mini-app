import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { TelegramLoginPanel } from '../../../src/features/auth/components/TelegramLoginPanel'
import { api, ApiError } from '../../../src/shared/api'
import { useAppStore } from '../../../src/shared/store/useAppStore'

describe('TelegramLoginPanel — yagona Brilliant Telegram auth paneli', () => {
  const originalUserAgent = navigator.userAgent

  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    useAppStore.setState((s) => ({
      ...s,
      settings: { ...s.settings, language: 'uz' },
    }))
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    Object.defineProperty(navigator, 'userAgent', {
      value: originalUserAgent,
      configurable: true,
    })
  })

  it('Telegram kirish boshlanganda kutish holati, Botni ochish va Bekor qilish tugmasini ko‘rsatadi; Bekor qilish pollingni to‘xtatadi', async () => {
    vi.useFakeTimers()
    const createSpy = vi.spyOn(api, 'createTelegramLogin').mockResolvedValue({
      code: 'tg-code-1',
      url: 'https://t.me/kivvi_bot?start=login_tg-code-1',
    })
    const checkSpy = vi.spyOn(api, 'checkTelegramLogin').mockResolvedValue({
      status: 'pending',
    })

    render(<TelegramLoginPanel variant="brilliant" onAuthed={vi.fn()} />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Telegram orqali kirish/i }))
    })

    expect(createSpy).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status')).toBeInTheDocument()
    const openLinks = screen.getAllByRole('link', { name: /Botni ochish/i })
    expect(openLinks.length).toBeGreaterThanOrEqual(1)
    expect(openLinks[0]).toHaveAttribute('href', 'https://t.me/kivvi_bot?start=login_tg-code-1')

    const cancelBtn = screen.getByRole('button', { name: /Bekor qilish/i })
    fireEvent.click(cancelBtn)

    expect(screen.getByRole('button', { name: /Telegram orqali kirish/i })).toBeInTheDocument()

    // Polling to'xtaganini tekshiramiz
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000)
    })
    expect(checkSpy).not.toHaveBeenCalled()
  })

  it('mobil brauzerda window.open bloklanganda popup-blocker yordam matnini ko‘rsatadi', async () => {
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148',
      configurable: true,
    })
    vi.spyOn(api, 'createTelegramLogin').mockResolvedValue({
      code: 'tg-code-mob',
      url: 'https://t.me/kivvi_bot?start=login_tg-code-mob',
    })
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null)

    render(<TelegramLoginPanel variant="default" onAuthed={vi.fn()} />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Telegram orqali kirish/i }))
    })

    expect(openSpy).toHaveBeenCalledWith(
      'https://t.me/kivvi_bot?start=login_tg-code-mob',
      '_blank',
      'noopener,noreferrer',
    )
    expect(screen.getByText(/Telegram avtomatik ochilmasa/i)).toBeInTheDocument()
  })

  it('kod muddati tugaganda (expired) pollingni to‘xtatib xato xabarini ko‘rsatadi', async () => {
    vi.useFakeTimers()
    vi.spyOn(api, 'createTelegramLogin').mockResolvedValue({
      code: 'tg-code-exp',
      url: 'https://t.me/kivvi_bot?start=login_tg-code-exp',
    })
    vi.spyOn(api, 'checkTelegramLogin').mockResolvedValue({
      status: 'expired',
    })

    render(<TelegramLoginPanel variant="default" onAuthed={vi.fn()} />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Telegram orqali kirish/i }))
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100)
    })

    expect(screen.getByRole('alert')).toHaveTextContent(/Kod eskirdi/i)
    expect(screen.getByRole('button', { name: /Telegram orqali kirish/i })).toBeInTheDocument()
  })

  it('server account_locked qaytarganda mos xato matnini ko‘rsatadi', async () => {
    vi.spyOn(api, 'createTelegramLogin').mockRejectedValue(
      new ApiError(423, 'locked', 'account_locked'),
    )

    render(<TelegramLoginPanel variant="default" onAuthed={vi.fn()} />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Telegram orqali kirish/i }))
    })

    expect(screen.getByRole('alert')).toHaveTextContent(/15 daqiqadan keyin/i)
  })

  it('Google va Apple tugmalari ko‘rinadi va bosilganda "tez kunda" xabarini chiqaradi', () => {
    render(<TelegramLoginPanel variant="brilliant" dark onAuthed={vi.fn()} />)

    const googleBtn = screen.getByRole('button', { name: 'Google' })
    const appleBtn = screen.getByRole('button', { name: 'Apple' })
    expect(googleBtn).toBeInTheDocument()
    expect(appleBtn).toBeInTheDocument()

    fireEvent.click(googleBtn)
    expect(screen.getByRole('status')).toHaveTextContent(/Google orqali kirish tez kunda/i)

    fireEvent.click(appleBtn)
    expect(screen.getByRole('status')).toHaveTextContent(/Apple orqali kirish tez kunda/i)
  })

  it('ilovaga qaytganda (focus) 2s kutmasdan darhol tekshirib avtomatik login qiladi', async () => {
    vi.useFakeTimers()
    const onAuthed = vi.fn()
    vi.spyOn(api, 'createTelegramLogin').mockResolvedValue({
      code: 'tg-code-ret',
      url: 'https://t.me/kivvi_bot?start=login_tg-code-ret',
    })
    const checkSpy = vi.spyOn(api, 'checkTelegramLogin').mockResolvedValue({
      status: 'completed',
      sessionToken: '0123456789abcdef0123456789abcdef',
      user: {
        id: '12345',
        firstName: 'Test',
        lastName: '',
        username: 'test',
        tariff: 'free',
        coins: 0,
        ownedItems: [],
        avatarFrame: null,
      },
      progress: {
        totalCorrect: 0,
        totalWrong: 0,
        totalAnswered: 0,
        streak: 0,
        wrongByTicket: {},
        solvedQuestions: [],
        xp: 0,
      },
      settings: {
        autoNextCorrect: true,
        autoNextWrong: false,
        noAnimation: false,
        shuffleOptions: false,
        fontSize: 'medium',
        fontStyle: 'default',
        language: 'uz',
        theme: 'dark',
        offlineMode: false,
        dailyReminder: true,
        dailyReminderTime: '20:00',
      },
      savedQuestions: [],
      providers: ['telegram'],
    })

    render(<TelegramLoginPanel variant="default" onAuthed={onAuthed} />)

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Telegram orqali kirish/i }))
    })
    expect(checkSpy).not.toHaveBeenCalled()

    // Ilovaga qaytish hodisasi (focus) — 2s intervalni kutmasdan darhol login qiladi
    await act(async () => {
      window.dispatchEvent(new Event('focus'))
    })

    expect(checkSpy).toHaveBeenCalledWith('tg-code-ret')
    expect(onAuthed).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem('kivvi-pending-tg-login')).toBeNull()
  })
})
