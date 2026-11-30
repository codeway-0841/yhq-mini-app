import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import LessonRunner from '../../../src/features/darslik-rustili/LessonRunner'
import { ApiError, api } from '../../../src/shared/api'
import { invalidateLeaderboardCache } from '../../../src/shared/lib/leaderboard-cache'
import { useAppStore } from '../../../src/shared/store/useAppStore'
import { useDailyStore } from '../../../src/shared/store/useDailyStore'
import type {
  DarslikAnswerFeedback,
  DarslikAnswerValue,
  DarslikCheckResult,
  DarslikPublicCheck,
} from '../../../shared/darslik-mastery'

const speech = vi.hoisted(() => ({ speak: vi.fn(), stopSpeaking: vi.fn() }))
const analytics = vi.hoisted(() => ({ track: vi.fn() }))

vi.mock('../../../src/shared/lib/speech', () => ({
  speak: speech.speak,
  stopSpeaking: speech.stopSpeaking,
  isSpeaking: () => false,
  subscribeSpeaking: () => () => {},
}))
vi.mock('../../../src/shared/lib/analytics', () => ({
  track: analytics.track,
}))

const CHECK: DarslikPublicCheck = {
  format: 'lesson',
  questions: [
    {
      id: 'q1', kind: 'mcq', prompt: 'Что мы произносим и слышим?',
      options: ['Буквы', 'Звуки', 'Знаки препинания', 'Слоги'],
    },
    {
      id: 'q2', kind: 'input', prompt: 'Сколько звуков в слове «дом»?',
    },
    {
      id: 'q3', kind: 'word_bank', prompt: 'Собери правило о буквах.',
      tokens: ['Буквы', 'мы', 'видим', 'и', 'пишем', 'слышим'],
    },
    {
      id: 'q4', kind: 'match', prompt: 'Сопоставь слово и количество звуков.',
      left: ['дом', 'ёлка', 'юла'],
      right: ['5 звуков', '3 звука', '4 звука'],
    },
    {
      id: 'q5', kind: 'listening', prompt: 'Слушай слово. Сколько в нём звуков?',
      options: ['3', '4', '5', '6'], audioText: 'ёлка',
    },
  ],
}

const EXPECTED: Record<string, DarslikAnswerValue> = {
  q1: '1',
  q2: '3',
  q3: ['Буквы', 'мы', 'видим', 'и', 'пишем'],
  q4: ['3 звука', '5 звуков', '4 звука'],
  q5: '2',
}

const CORRECT_ANSWERS: Record<string, string> = {
  q1: 'Звуки',
  q2: '3',
  q3: 'Буквы мы видим и пишем',
  q4: 'дом → 3 звука; ёлка → 5 звуков; юла → 4 звука',
  q5: '5',
}

function feedbackFor(id: string, correct: boolean): DarslikAnswerFeedback {
  return {
    correct,
    explanation: 'Изох ' + id,
    correctAnswer: CORRECT_ANSWERS[id] ?? '—',
    xpEarned: correct ? 15 : 0,
    xp: correct ? 115 : 100,
  }
}

function resultFor(passed: boolean): DarslikCheckResult {
  return {
    passed,
    correct: passed ? 5 : 4,
    total: 5,
    accuracy: passed ? 100 : 80,
    xpEarned: 0,
    lessonXpEarned: passed ? 75 : 0,
    xp: passed ? 175 : 100,
    dailyStreak: passed ? 4 : undefined,
    streakCharges: passed ? 1 : 0,
    alreadyPassed: false,
    feedback: CHECK.questions.map(question => ({
      id: question.id,
      correct: true,
      explanation: 'Изох ' + question.id,
      correctAnswer: CORRECT_ANSWERS[question.id],
    })),
  }
}

function renderRunner(overrides: Partial<{
  mode: 'lesson' | 'practice'
  phase1Completed: boolean
  onClose: () => void
  onPassed: () => void
  onNext: () => void
  onOpenPremium: () => void
}> = {}) {
  const onClose = overrides.onClose ?? vi.fn()
  const onPassed = overrides.onPassed ?? vi.fn()
  const onNext = overrides.onNext ?? vi.fn()
  const onOpenPremium = overrides.onOpenPremium ?? vi.fn()
  render(
    <LessonRunner
      topicId="1:0"
      title="ЗВУКИ И БУКВЫ"
      mode={overrides.mode}
      phase1Completed={overrides.phase1Completed}
      onClose={onClose}
      onPassed={onPassed}
      onNext={onNext}
      onOpenPremium={onOpenPremium}
      hasNext
    />,
  )
  return { onClose, onPassed, onNext, onOpenPremium }
}

async function continueExercise(runner: HTMLElement) {
  fireEvent.click(within(runner).getByRole('button', { name: 'Davom etish' }))
  const intro = screen.queryByTestId('skill-check-interstitial')
  if (intro) {
    fireEvent.click(intro)
  }
  await waitFor(() => {
    const active = screen.getByTestId('lesson-runner')
    expect(within(active).queryByTestId('lesson-feedback')).not.toBeInTheDocument()
  })
}

async function answerMcq(runner: HTMLElement, option: string) {
  fireEvent.click(within(runner).getByRole('button', { name: option }))
  fireEvent.click(within(runner).getByRole('button', { name: 'Tekshirish' }))
  return within(runner).findByTestId('lesson-feedback')
}

async function answerInput(runner: HTMLElement, value: string) {
  fireEvent.change(within(runner).getByPlaceholderText('Javobingizni yozing'), { target: { value } })
  fireEvent.click(within(runner).getByRole('button', { name: 'Tekshirish' }))
  return within(runner).findByTestId('lesson-feedback')
}

async function answerWordBank(runner: HTMLElement) {
  for (const token of ['Буквы', 'мы', 'видим', 'и', 'пишем']) {
    fireEvent.click(within(runner).getByRole('button', { name: token, exact: true }))
  }
  fireEvent.click(within(runner).getByRole('button', { name: 'Tekshirish' }))
  return within(runner).findByTestId('lesson-feedback')
}

async function answerMatch(runner: HTMLElement) {
  fireEvent.click(within(runner).getByRole('button', { name: /^дом/ }))
  fireEvent.click(within(runner).getByRole('button', { name: '3 звука' }))
  fireEvent.click(within(runner).getByRole('button', { name: /^ёлка/ }))
  fireEvent.click(within(runner).getByRole('button', { name: '5 звуков' }))
  fireEvent.click(within(runner).getByRole('button', { name: /^юла/ }))
  fireEvent.click(within(runner).getByRole('button', { name: '4 звука' }))
  fireEvent.click(within(runner).getByRole('button', { name: 'Tekshirish' }))
  return within(runner).findByTestId('lesson-feedback')
}

async function completeLesson(runner: HTMLElement) {
  await answerMcq(runner, 'Звуки')
  await continueExercise(runner)
  await answerInput(runner, '3')
  await continueExercise(runner)
  await answerWordBank(runner)
  await continueExercise(runner)
  await answerMatch(runner)
  await continueExercise(runner)
  fireEvent.click(within(runner).getByRole('button', { name: 'Tinglash' }))
  const listening = await answerMcq(runner, '5')
  expect(listening).toHaveAttribute('data-correct', 'true')
  fireEvent.click(within(runner).getByRole('button', { name: 'Yakunlash' }))
}

beforeEach(() => {
  invalidateLeaderboardCache()
  speech.speak.mockReset()
  speech.stopSpeaking.mockReset()
  analytics.track.mockReset()
  useAppStore.setState({
    tariff: 'premium',
    user: { id: 'lesson-runner-test', firstName: 'Test' } as never,
    settings: { ...useAppStore.getState().settings, language: 'uz' },
    xp: 100,
  })
  useDailyStore.setState({
    globalStreak: 0,
    globalCharges: 0,
    globalExtendedDate: null,
    streaks: {},
    charges: {},
    extendedDates: {},
    activityKey: null,
  })

  vi.spyOn(api, 'getDarslikCheck').mockResolvedValue(CHECK)
  vi.spyOn(api, 'getAchievements').mockRejectedValue(new Error('achievements skipped in unit test'))
  vi.spyOn(api, 'getLeagueWeekly').mockRejectedValue(new Error('weekly league skipped in unit test'))
  vi.spyOn(api, 'checkDarslikExercise').mockImplementation(async (_topicId, exerciseId, answer) => {
    const expected = EXPECTED[exerciseId]
    const actual = Array.isArray(expected)
      ? (Array.isArray(answer) ? answer : [answer])
      : answer
    const correct = JSON.stringify(actual) === JSON.stringify(expected)
    return feedbackFor(exerciseId, correct)
  })
  vi.spyOn(api, 'submitDarslikCheck').mockResolvedValue(resultFor(true))
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('LessonRunner — v2 Duolingo oqimi', () => {
  it('xato javob, javobni ko‘rish va izohni alohida ko‘rsatadi', async () => {
    const { onPassed } = renderRunner()
    const runner = await screen.findByTestId('lesson-runner')
    const feedback = await answerMcq(runner, 'Буквы')
    expect(feedback).toHaveAttribute('data-correct', 'false')
    expect(within(feedback).queryByText('Звуки')).not.toBeInTheDocument()
    fireEvent.click(within(runner).getByRole('button', { name: 'Javobni ko‘rish' }))
    expect(feedback).toHaveAttribute('data-revealed', 'true')
    expect(within(feedback).getByText('Звуки')).toBeInTheDocument()
    expect(within(runner).getByRole('button', { name: 'Звуки' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(within(runner).getByRole('button', { name: 'Nima uchun?' }))
    expect(await screen.findByText('Изох q1')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Tushundim' }))
    fireEvent.click(within(runner).getByRole('button', { name: 'Izohni o‘tkazish' }))
    await waitFor(() => expect(within(runner).getByText('2/5')).toBeInTheDocument())
    expect(onPassed).not.toHaveBeenCalled()
  })

  it('xatodan keyin qayta urinishda yangi javobni serverga tekshirtiradi', async () => {
    renderRunner()
    const runner = await screen.findByTestId('lesson-runner')
    await answerMcq(runner, 'Буквы')
    fireEvent.click(within(runner).getByRole('button', { name: 'Qayta urinish' }))
    expect(within(runner).getByRole('button', { name: 'Tekshirish' })).toBeDisabled()
    const feedback = await answerMcq(runner, 'Звуки')
    expect(feedback).toHaveAttribute('data-correct', 'true')
    expect(api.checkDarslikExercise).toHaveBeenLastCalledWith('1:0', 'q1', '1')
    fireEvent.click(within(runner).getByRole('button', { name: 'Nima uchun?' }))
    expect(await screen.findByText('Изох q1')).toBeInTheDocument()
  })

  it('javobni ko‘rish foydalanuvchining javobini almashtirmaydi', async () => {
    vi.mocked(api.getDarslikCheck).mockResolvedValue({ format: 'lesson', questions: [CHECK.questions[0]] })
    vi.mocked(api.submitDarslikCheck).mockResolvedValue(resultFor(false))
    const { onPassed } = renderRunner()
    const runner = await screen.findByTestId('lesson-runner')
    await answerMcq(runner, 'Буквы')
    fireEvent.click(within(runner).getByRole('button', { name: 'Javobni ko‘rish' }))
    fireEvent.click(within(runner).getByRole('button', { name: 'Izohni o‘tkazish' }))
    await screen.findByTestId('lesson-result')
    expect(api.submitDarslikCheck).toHaveBeenCalledWith('1:0', { q1: '0' })
    expect(onPassed).not.toHaveBeenCalled()
  })

  it('5 turdagi mashqni o‘tib, natija ekranida aniqlik, XP va streakni ko‘rsatadi', async () => {
    const onPassed = vi.fn()
    const onNext = vi.fn()
    renderRunner({ onPassed, onNext })
    const runner = await screen.findByTestId('lesson-runner')

    await answerMcq(runner, 'Звуки')
    expect(within(runner).getByText('To‘g‘ri!')).toBeInTheDocument()
    expect(within(runner).getByTestId('lesson-check-xp')).toHaveTextContent('+15 XP')
    await continueExercise(runner)

    await answerInput(runner, '3')
    expect(within(runner).getByText('To‘g‘ri!')).toBeInTheDocument()
    await continueExercise(runner)

    await answerWordBank(runner)
    expect(within(runner).getByText('To‘g‘ri!')).toBeInTheDocument()
    await continueExercise(runner)

    await answerMatch(runner)
    expect(within(runner).getByText('To‘g‘ri!')).toBeInTheDocument()
    await continueExercise(runner)

    expect(within(runner).getByText('5/5')).toBeInTheDocument()
    fireEvent.click(within(runner).getByRole('button', { name: 'Tinglash' }))
    expect(speech.speak).toHaveBeenCalledWith('ёлка', 'ru')
    await answerMcq(runner, '5')
    expect(within(runner).getByTestId('lesson-combo')).toBeInTheDocument()
    fireEvent.click(within(runner).getByRole('button', { name: 'Yakunlash' }))

    const result = await screen.findByTestId('lesson-result')
    expect(within(result).queryByText('Mavzu darsi')).not.toBeInTheDocument()
    expect(within(result).getByText('Dars yakunlandi!')).toBeInTheDocument()
    expect(within(result).getByText('Jami XP')).toBeInTheDocument()
    expect(within(result).getByText('75')).toBeInTheDocument()
    expect(within(result).queryByRole('button', { name: 'Qayta urinish' })).not.toBeInTheDocument()
    expect(within(result).queryByRole('button', { name: 'Mavzuga qaytish' })).not.toBeInTheDocument()
    expect(onPassed).toHaveBeenCalledTimes(1)
    expect(api.submitDarslikCheck).toHaveBeenCalledWith('1:0', expect.objectContaining({
      q1: '1',
      q2: '3',
      q3: ['Буквы', 'мы', 'видим', 'и', 'пишем'],
      q4: ['3 звука', '5 звуков', '4 звука'],
      q5: '2',
    }))
    expect(useAppStore.getState().xp).toBe(175)
    expect(useDailyStore.getState().streaks.rustili).toBe(4)
    expect(analytics.track).toHaveBeenCalledWith('lesson_start', expect.any(Object))
    expect(analytics.track).toHaveBeenCalledWith('exercise_answer', expect.objectContaining({ correct: true }))
    expect(analytics.track).toHaveBeenCalledWith('lesson_complete', expect.any(Object))
    expect(analytics.track).toHaveBeenCalledWith('check_passed', expect.any(Object))

    expect(result).toHaveAttribute('data-endstate', 'lesson')
    fireEvent.click(within(result).getByRole('button', { name: 'Davom etish' }))
    expect(result).toHaveAttribute('data-endstate', 'streak')
    expect(within(result).getByText('4 kunlik seriya!')).toBeInTheDocument()

    fireEvent.click(within(result).getByRole('button', { name: 'Davom etish' }))
    expect(result).toHaveAttribute('data-endstate', 'charge')
    expect(within(result).getByText('Seriya zaryadingiz: 1/2')).toBeInTheDocument()

    fireEvent.click(within(result).getByRole('button', { name: 'Davom etish' }))
    expect(onNext).toHaveBeenCalledTimes(1)
  })

  it('submitda 409 bo‘lsa darsni yangi revision bilan qayta yuklaydi', async () => {
    const revision = 'c'.repeat(64)
    vi.mocked(api.getDarslikCheck).mockResolvedValue({ ...CHECK, revision })
    vi.mocked(api.submitDarslikCheck).mockRejectedValueOnce(
      new ApiError(409, 'PRACTICE_CHANGED', 'PRACTICE_CHANGED'),
    )
    const onPassed = vi.fn()
    renderRunner({ onPassed })
    const runner = await screen.findByTestId('lesson-runner')

    await completeLesson(runner)

    await waitFor(() => expect(api.getDarslikCheck).toHaveBeenCalledTimes(2))
    const reloaded = await screen.findByTestId('lesson-runner')
    expect(within(reloaded).getByTestId('lesson-updated')).toBeInTheDocument()
    expect(within(reloaded).getByText(/Dars yangilandi/)).toBeInTheDocument()
    expect(api.submitDarslikCheck).toHaveBeenCalledWith(
      '1:0',
      expect.objectContaining({ q1: '1' }),
      revision,
    )
    expect(onPassed).not.toHaveBeenCalled()
  })

  it('pass bo‘lmasa retry boshlanadi va keyingi mavzu chaqirilmaydi', async () => {
    vi.mocked(api.submitDarslikCheck).mockResolvedValue(resultFor(false))
    const onPassed = vi.fn()
    const onNext = vi.fn()
    renderRunner({ onPassed, onNext })
    const runner = await screen.findByTestId('lesson-runner')

    await completeLesson(runner)
    const result = await screen.findByTestId('lesson-result')
    expect(within(result).getByText('Dars yakunlanmadi')).toBeInTheDocument()
    expect(within(result).queryByRole('button', { name: 'Davom etish' })).not.toBeInTheDocument()
    expect(within(result).queryByRole('button', { name: 'Mavzuga qaytish' })).not.toBeInTheDocument()
    expect(onPassed).not.toHaveBeenCalled()
    expect(analytics.track).toHaveBeenCalledWith('check_failed', expect.any(Object))

    fireEvent.click(within(result).getByRole('button', { name: 'Qayta urinish' }))
    expect(await screen.findByText('Что мы произносим и слышим?')).toBeInTheDocument()
    expect(within(screen.getByTestId('lesson-runner')).getByText('1/5')).toBeInTheDocument()
    expect(onNext).not.toHaveBeenCalled()
  })

  it('maskotni avatar variantida (yasama qovoqlarsiz) ko‘rsatadi va javob holatiga moslashtiradi', async () => {
    renderRunner()
    const runner = await screen.findByTestId('lesson-runner')
    const mascotIdle = runner.querySelector('.learning-mascot')
    expect(mascotIdle).toHaveAttribute('data-variant', 'avatar')
    expect(mascotIdle).toHaveAttribute('data-animation', 'idle')
    expect(runner.querySelector('.learning-mascot-eyelid')).toBeNull()

    await answerMcq(runner, 'Звуки')
    const mascotHappy = runner.querySelector('.learning-mascot')
    expect(mascotHappy).toHaveAttribute('data-variant', 'avatar')
    expect(mascotHappy).toHaveAttribute('data-animation', 'happy')
  })

  it('dars o‘rtasida X bosilganda chiqish tasdiq oynasini ochadi', async () => {
    const { onClose } = renderRunner()
    const runner = await screen.findByTestId('lesson-runner')

    fireEvent.click(within(runner).getByRole('button', { name: 'Testni yopish' }))
    expect(onClose).not.toHaveBeenCalled()
    expect(await screen.findByText('Chiqsangiz, joriy dars progressi va XP yo‘qoladi.')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'O‘rganishda davom etish' }))
    await waitFor(() => expect(screen.queryByText('Chiqsangiz, joriy dars progressi va XP yo‘qoladi.')).not.toBeInTheDocument())
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(within(runner).getByRole('button', { name: 'Testni yopish' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Chiqish' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('1-fazada micro-hint va report bayrog‘ini ko‘rsatadi, 2-faza xatosida Qayta urinishsiz Noto‘g‘ri beradi', async () => {
    renderRunner()
    const runner = await screen.findByTestId('lesson-runner')

    // Phase 1: q1 xato → Amber sheet, micro-hint, report flag, Qayta urinish bor
    await answerMcq(runner, 'Буквы')
    expect(within(runner).getByText('Shoshilmang — savoldagi kalit so‘zga qarab variantlarni qayta solishtiring.')).toBeInTheDocument()
    const reportBtn = within(runner).getByRole('button', { name: 'Xato haqida xabar berish' })
    fireEvent.click(reportBtn)
    expect(reportBtn).toHaveAttribute('aria-pressed', 'true')
    expect(within(runner).getByRole('button', { name: 'Qayta urinish' })).toBeInTheDocument()

    // q1 to'g'ri → q2 to'g'ri → Phase 2 (q3, dot 0)
    fireEvent.click(within(runner).getByRole('button', { name: 'Qayta urinish' }))
    await answerMcq(runner, 'Звуки')
    await continueExercise(runner)
    await answerInput(runner, '3')
    await continueExercise(runner)

    expect(runner).toHaveAttribute('data-stage', 'phase2')
    expect(within(runner).queryByRole('button', { name: 'AI yordamchidan so‘rash' })).not.toBeInTheDocument()

    // Phase 2 Dot 0 xato: Try again yo'q, Noto'g'ri + Nima uchun? + Davom etish bor
    fireEvent.click(within(runner).getByRole('button', { name: 'слышим', exact: true }))
    fireEvent.click(within(runner).getByRole('button', { name: 'Tekshirish' }))
    await within(runner).findByTestId('lesson-feedback')
    expect(within(runner).getByText('Noto‘g‘ri')).toBeInTheDocument()
    expect(within(runner).queryByRole('button', { name: 'Qayta urinish' })).not.toBeInTheDocument()
    expect(within(runner).getByRole('button', { name: 'Nima uchun?' })).toBeInTheDocument()
    const dots = runner.querySelectorAll('.rus-lesson-dots i')
    expect(dots[0]).toHaveAttribute('data-status', 'wrong')

    await continueExercise(runner)
    await answerMatch(runner)
    expect(runner.querySelectorAll('.rus-lesson-dots i')[1]).toHaveAttribute('data-status', 'correct')
  })

  it('bepul foydalanuvchida 5 bosqichli Endstate zanjiri (Dars → Seriya → Zaryad → Liga → Nudge) ni ochadi', async () => {
    useAppStore.setState({ tariff: 'free', league: 'gold' })
    vi.mocked(api.getLeagueWeekly).mockResolvedValue({
      myLeague: 'gold',
      weekStart: '2026-11-16',
      entries: [
        { rank: 1, userId: 'u1', name: 'Shanice M', score: 150, streak: 5, isYou: false },
        { rank: 2, userId: 'u2', name: 'Melissa K', score: 110, streak: 4, isYou: false },
        { rank: 3, userId: 'lesson-runner-test', name: 'Ruslan A', score: 100, streak: 4, isYou: true },
        { rank: 4, userId: 'u4', name: 'Terri L', score: 90, streak: 2, isYou: false },
      ],
    })
    vi.mocked(api.submitDarslikCheck).mockResolvedValue({
      ...resultFor(true),
      xpEarned: 75,
      chargeEarned: true,
    })

    const onOpenPremium = vi.fn()
    renderRunner({ onOpenPremium })
    const runner = await screen.findByTestId('lesson-runner')
    await completeLesson(runner)

    const res = await screen.findByTestId('lesson-result')
    expect(res).toHaveAttribute('data-endstate', 'lesson')
    fireEvent.click(within(res).getByRole('button', { name: 'Davom etish' }))

    expect(res).toHaveAttribute('data-endstate', 'streak')
    fireEvent.click(within(res).getByRole('button', { name: 'Davom etish' }))

    expect(res).toHaveAttribute('data-endstate', 'charge')
    fireEvent.click(within(res).getByRole('button', { name: 'Davom etish' }))

    expect(res).toHaveAttribute('data-endstate', 'league')
    expect(within(res).getByText('Ajoyib!')).toBeInTheDocument()
    expect(within(res).getByText('Ruslan A')).toBeInTheDocument()
    expect(within(res).getByText('175 XP')).toBeInTheDocument()
    fireEvent.click(within(res).getByRole('button', { name: 'Davom etish' }))

    expect(res).toHaveAttribute('data-endstate', 'nudge')
    expect(within(res).getByText('Shaxsiy mashqlar bilan tezroq o‘rganing')).toBeInTheDocument()
    fireEvent.click(within(res).getByRole('button', { name: 'Batafsil' }))
    expect(onOpenPremium).toHaveBeenCalledTimes(1)
  })

  it('practice rejimida markazlashgan 3 ta nuqta (barsiz) va Ajoyib yakunini ko‘rsatadi', async () => {
    renderRunner({ mode: 'practice' })
    const runner = await screen.findByTestId('lesson-runner')

    expect(runner).toHaveAttribute('data-mode', 'practice')
    expect(runner.querySelector('.rus-lesson-progress')).toBeNull()
    expect(runner.querySelectorAll('.rus-practice-dots i')).toHaveLength(3)
    expect(within(runner).queryByRole('button', { name: 'AI yordamchidan so‘rash' })).not.toBeInTheDocument()

    await completeLesson(runner)
    const res = await screen.findByTestId('lesson-result')
    expect(within(res).getByText('Ajoyib!')).toBeInTheDocument()
    expect(within(res).getByText('Shu sur’atda davom eting')).toBeInTheDocument()
  })

  it('phase1Completed bo‘lganda Rive Bilim sinovi ekranini ochadi va faqat 3 ta nuqtali 2-fazadan boshlaydi', async () => {
    renderRunner({ phase1Completed: true })

    const runner = await screen.findByTestId('lesson-runner')
    const intro = screen.getByTestId('skill-check-interstitial')
    expect(within(intro).getByText('Bilim sinovi')).toBeInTheDocument()
    expect(within(intro).queryByRole('button')).not.toBeInTheDocument()
    expect(api.getDarslikCheck).toHaveBeenCalledWith('1:0', { skillCheckOnly: true })

    // Yuklangach tap bilan darhol 1-savolga (q3 — 3 ta Skill Check savolidan birinchisiga) o‘tadi
    fireEvent.click(intro)
    await waitFor(() => expect(screen.queryByTestId('skill-check-interstitial')).not.toBeInTheDocument())

    expect(runner).toHaveAttribute('data-stage', 'phase2')
    expect(runner.querySelector('.rus-lesson-progress')).toBeNull()
    expect(runner.querySelectorAll('.rus-lesson-dots i')).toHaveLength(3)
    expect(within(runner).getByRole('button', { name: 'O‘tkazish' })).toBeInTheDocument()
    expect(within(runner).getByText('1/3')).toBeInTheDocument()
    expect(within(runner).queryByText('Что мы произносим и слышим?')).not.toBeInTheDocument()

    // 3 ta Skill Check savolini (q3, q4, q5) yechib submit qiladi
    await answerWordBank(runner)
    await continueExercise(runner)
    await answerMatch(runner)
    await continueExercise(runner)
    await answerMcq(runner, '5')
    fireEvent.click(within(runner).getByRole('button', { name: 'Yakunlash' }))

    await screen.findByTestId('lesson-result')
    expect(api.submitDarslikCheck).toHaveBeenCalledWith(
      '1:0',
      { q3: EXPECTED.q3, q4: EXPECTED.q4, q5: EXPECTED.q5 },
      undefined,
      { skillCheckOnly: true },
    )
  })
})
