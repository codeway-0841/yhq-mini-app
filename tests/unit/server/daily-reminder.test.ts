import { describe, it, expect, vi, beforeAll, beforeEach, afterAll, afterEach } from 'vitest'
import express from 'express'
import request from 'supertest'
import { Api } from 'grammy'
import {
  REMINDER_CALLBACK_MUTE,
  buildChargeRiskWarning,
  buildDailyReminderMessage,
  daysBetweenIsoDates,
  shouldSendDailyReminder,
} from '../../../server/modules/cron/daily-reminder'
import cronRouter from '../../../server/modules/cron/cron.router'
import { cronRepository } from '../../../server/modules/cron/cron.repository'
import { config } from '../../../server/config'

describe('daily-reminder backoff & templates', () => {
  it('1–2–3–5–10-kunlik backoff jadvaliga qatʼiy amal qiladi', () => {
    const allowed = [1, 2, 3, 5, 10]
    for (let day = 0; day <= 15; day++) {
      expect(shouldSendDailyReminder(day), `day=${day}`).toBe(allowed.includes(day))
    }
    expect(shouldSendDailyReminder(-1)).toBe(false)
  })

  it('daysBetweenIsoDates kunlar farqini aniq hisoblaydi', () => {
    expect(daysBetweenIsoDates('2026-12-15', '2026-12-16')).toBe(1)
    expect(daysBetweenIsoDates('2026-12-11', '2026-12-16')).toBe(5)
    expect(daysBetweenIsoDates('2026-12-06', '2026-12-16')).toBe(10)
    expect(daysBetweenIsoDates('bad', '2026-12-16')).toBe(-1)
  })

  it('har xil kunlarda bir xil matn takrorlanmaydi (UZ va RU)', () => {
    const uzDay1 = buildDailyReminderMessage({ date: '2026-12-16', streak: 4, daysSinceLastActive: 1, lang: 'uz' })
    const uzDay2 = buildDailyReminderMessage({ date: '2026-12-17', streak: 4, daysSinceLastActive: 1, lang: 'uz' })
    expect(uzDay1).not.toBe(uzDay2)
    expect(uzDay1).toContain('4')

    const ruFresh1 = buildDailyReminderMessage({ date: '2026-12-16', streak: 0, daysSinceLastActive: 1, lang: 'ru' })
    const ruFresh2 = buildDailyReminderMessage({ date: '2026-12-17', streak: 0, daysSinceLastActive: 1, lang: 'ru' })
    expect(ruFresh1).not.toBe(ruFresh2)
  })

  it('5 va 10-kunlarda yumshoq qaytish xabari yuboriladi (streak bosimisiz)', () => {
    const msgUz = buildDailyReminderMessage({ date: '2026-12-16', streak: 9, daysSinceLastActive: 5, lang: 'uz' })
    const msgRu = buildDailyReminderMessage({ date: '2026-12-16', streak: 9, daysSinceLastActive: 10, lang: 'ru' })
    expect(msgUz).not.toContain('9 kunlik')
    expect(msgRu).not.toContain('9 дн.')
  })

  it('charge risk warning UZ/RU formatlaydi', () => {
    expect(buildChargeRiskWarning('charge_save', 1, 'uz')).toContain('1 ta zaryad')
    expect(buildChargeRiskWarning('reset', 1, 'ru')).toContain('Заряда серии нет')
    expect(buildChargeRiskWarning('none', 0, 'uz')).toBe('')
  })
})

describe('/api/cron/daily-reminder integration filter & mute button', () => {
  let app: express.Express
  const origSecret = config.cron.secret
  const origToken = config.telegram.botToken

  beforeAll(() => {
    config.telegram.botToken = '1:test'
    app = express()
    app.use('/api', cronRouter)
  })

  beforeEach(() => {
    config.cron.secret = 'test-cron-secret'
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  afterAll(() => {
    config.cron.secret = origSecret
    config.telegram.botToken = origToken
  })

  it('faqat backoff kunidagi va oʻchirmagan userlarga yuboradi + 🔕 tugmasini qoʻshadi', async () => {
    const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tashkent' })
    const shift = (daysAgo: number) =>
      new Date(Date.now() - daysAgo * 86_400_000).toLocaleDateString('sv-SE', { timeZone: 'Asia/Tashkent' })

    vi.spyOn(cronRepository, 'tryStart').mockResolvedValue(true)
    vi.spyOn(cronRepository, 'listRecentActiveUsersLastDate').mockResolvedValue(new Map([
      ['1001', shift(1)],  // day 1 → SEND
      ['1002', shift(4)],  // day 4 → SKIP (backoff)
      ['1003', shift(5)],  // day 5 → SEND (ru)
      ['1004', shift(2)],  // day 2, muted → SKIP (opt-out)
      ['p_998901112233', shift(1)], // non-TG → SKIP
    ]))
    vi.spyOn(cronRepository, 'listActiveOnDate').mockResolvedValue(new Set())
    vi.spyOn(cronRepository, 'getReminderPrefsForUsers').mockResolvedValue(new Map([
      ['1001', { enabled: true, language: 'uz' }],
      ['1003', { enabled: true, language: 'ru' }],
      ['1004', { enabled: false, language: 'uz' }],
    ]))
    vi.spyOn(cronRepository, 'topStreaksForUsers').mockResolvedValue(new Map([['1001', 3]]))
    vi.spyOn(cronRepository, 'streakSaveRiskForUsers').mockResolvedValue(new Map())
    vi.spyOn(cronRepository, 'getRunDetails').mockResolvedValue({})
    vi.spyOn(cronRepository, 'saveCheckpoint').mockResolvedValue()
    vi.spyOn(cronRepository, 'complete').mockResolvedValue()

    const sentCalls: Array<{ chatId: number; text: string; replyMarkup: unknown }> = []
    vi.spyOn(Api.prototype, 'sendMessage').mockImplementation((async (chatId: number | string, text: string, opts?: { reply_markup?: unknown }) => {
      sentCalls.push({ chatId: Number(chatId), text, replyMarkup: opts?.reply_markup })
      return {} as never
    }) as never)

    const res = await request(app)
      .get('/api/cron/daily-reminder')
      .set('Authorization', 'Bearer test-cron-secret')

    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({
      ok: true,
      date: today,
      targets: 2,
      mutedSkipped: 1,
      sent: 2,
      failed: 0,
    })

    const recipients = sentCalls.map((c) => c.chatId).sort()
    expect(recipients).toEqual([1001, 1003])

    for (const call of sentCalls) {
      const kb = call.replyMarkup as { inline_keyboard: Array<Array<{ callback_data?: string }>> }
      const callbacks = kb.inline_keyboard.flat().map((b) => b.callback_data)
      expect(callbacks).toContain(REMINDER_CALLBACK_MUTE)
    }
  })
})
