/**
 * Kunlik Telegram eslatma qoidalari (backoff + xilma-xil UZ/RU matnlar).
 *
 * 1–2–3–5–10-kunlik smart backoff:
 *   - 1, 2, 3-kun nofaollik → qisqa eslatma
 *   - 4-kun → tanaffus (yuborilmaydi)
 *   - 5-kun → yumshoq qaytish eslatmasi
 *   - 6..9-kun → tanaffus
 *   - 10-kun → oxirgi yumshoq eslatma
 *   - 11+ kun → to'xtatiladi (foydalanuvchi o'zi qaytib kirguncha bezor qilinmaydi)
 */

import type { StreakOutcome } from '../../../shared/streak-save'

export type ReminderLang = 'uz' | 'ru'

export const REMINDER_BACKOFF_DAYS: ReadonlySet<number> = new Set([1, 2, 3, 5, 10])
export const REMINDER_LOOKBACK_DAYS = 10

export const REMINDER_CALLBACK_MUTE = 'reminder_mute'
export const REMINDER_CALLBACK_UNMUTE = 'reminder_unmute'

export function daysBetweenIsoDates(fromDate: string, toDate: string): number {
  const fromMs = new Date(`${fromDate}T00:00:00Z`).getTime()
  const toMs = new Date(`${toDate}T00:00:00Z`).getTime()
  if (Number.isNaN(fromMs) || Number.isNaN(toMs)) return -1
  return Math.floor((toMs - fromMs) / 86_400_000)
}

export function shouldSendDailyReminder(daysSinceLastActive: number): boolean {
  return REMINDER_BACKOFF_DAYS.has(daysSinceLastActive)
}

function dayIndex(date: string): number {
  const ms = new Date(`${date}T00:00:00Z`).getTime()
  if (Number.isNaN(ms)) return 0
  return Math.max(0, Math.floor(ms / 86_400_000))
}

const STREAK_TEMPLATES: Record<ReminderLang, Array<(s: number) => string>> = {
  uz: [
    (s) => `🔥 ${s} kunlik seriyangiz bor — bugun atigi 2 daqiqa mashq uni saqlab qoladi!`,
    (s) => `⚡ ${s} kunlik intizom zanjirini uzmaymizmi? 1 ta qisqa dars yoki 15 ta savol yetarli.`,
    (s) => `🎯 ${s} kunlik natijangiz kutmoqda — bugungi kichik qadam seriyangizni davom ettiradi.`,
    (s) => `💪 ${s} kun ketma-ket harakat qildingiz! Bugun ham 1 ta bilet bilan seriyani mustahkamlang.`,
  ],
  ru: [
    (s) => `🔥 Ваша серия — ${s} дн. Всего 2 минуты практики сегодня помогут её сохранить!`,
    (s) => `⚡ Не прерывайте серию из ${s} дн.! Достаточно 1 короткого урока или 15 вопросов.`,
    (s) => `🎯 Серия ${s} дн. ждёт вас — один небольшой тест сегодня сохранит прогресс.`,
    (s) => `💪 Уже ${s} дн. подряд! Закрепите результат одним коротким тестом сегодня.`,
  ],
}

const FRESH_TEMPLATES: Record<ReminderLang, string[]> = {
  uz: [
    `🎯 Bugun 2 daqiqa vaqtingiz bormi? 15 ta tezkor savol bilan yangi seriya boshlang.`,
    `⚡ Kichik mashq — katta natija. Bugungi 1 ta bilet bilan bilimingizni sinab ko'ring!`,
    `📘 Miyani biroz qizdirib olamizmi? Qisqa test sizni kutmoqda.`,
    `🚀 Yangi seriya boshlash uchun eng yaxshi vaqt — hozir. Atigi 1 ta darsdan boshlang!`,
  ],
  ru: [
    `🎯 Есть 2 минуты сегодня? Начните новую серию с 15 быстрых вопросов.`,
    `⚡ Маленькая практика — большой результат. Пройдите 1 короткий тест сегодня!`,
    `📘 Разомнёмся? Короткая тренировка уже ждёт вас в KIVVI.`,
    `🚀 Лучшее время начать новую серию — прямо сейчас. Всего 1 короткий урок!`,
  ],
}

const GENTLE_RETURN_TEMPLATES: Record<ReminderLang, string[]> = {
  uz: [
    `👋 Bir necha kundan beri ko'rinmadingiz — bosimsiz, xohlasangiz 1 ta oson mashqdan boshlaymiz.`,
    `🌿 Sog'indik! Qulay vaqtingizda 2 daqiqalik qisqa test bilan qayta boshlashingiz mumkin.`,
  ],
  ru: [
    `👋 Давно не виделись — без спешки, можно вернуться с одного лёгкого теста.`,
    `🌿 Будем рады видеть вас снова! Когда будет удобно, загляните на 2-минутную разминку.`,
  ],
}

export function buildChargeRiskWarning(
  outcome: StreakOutcome,
  gapDaysTomorrow: number,
  lang: ReminderLang,
): string {
  if (outcome === 'charge_save') {
    const needed = Math.max(1, gapDaysTomorrow)
    return lang === 'ru'
      ? `\n\n🔋 У вас есть заряд серии — если пропустите сегодня, ${needed} заряд сохранит вашу серию.`
      : `\n\n🔋 Seriya zaryadingiz bor — bugun qolib ketsa, ${needed} ta zaryad seriyangizni saqlab qoladi.`
  }
  if (outcome === 'reset' && gapDaysTomorrow <= 1) {
    return lang === 'ru'
      ? `\n\n⚠️ Заряда серии нет — без тренировки сегодня серия обнулится.`
      : `\n\n⚠️ Seriya zaryadingiz yo'q — bugun mashq qilmasangiz seriyangiz 0 ga tushadi.`
  }
  return ''
}

export function buildDailyReminderMessage(params: {
  date: string
  streak: number
  daysSinceLastActive: number
  lang: ReminderLang
  chargeWarning?: string
}): string {
  const { date, streak, daysSinceLastActive, lang, chargeWarning = '' } = params
  const idx = dayIndex(date) + daysSinceLastActive

  if (daysSinceLastActive >= 5) {
    const list = GENTLE_RETURN_TEMPLATES[lang]
    return list[idx % list.length]
  }

  if (streak > 0) {
    const list = STREAK_TEMPLATES[lang]
    return list[idx % list.length](streak) + chargeWarning
  }

  const list = FRESH_TEMPLATES[lang]
  return list[idx % list.length]
}

export const REMINDER_BUTTON_LABELS: Record<ReminderLang, {
  start: string
  mute: string
  unmute: string
  mutedReply: string
  unmutedReply: string
}> = {
  uz: {
    start: '🔥 Mashqni boshlash',
    mute: "🔕 Eslatmani o'chirish",
    unmute: '🔔 Eslatmani yoqish',
    mutedReply: "🔕 Kunlik eslatmalar o'chirildi. Istalgan payt pastdagi tugma orqali qayta yoqishingiz mumkin.",
    unmutedReply: "🔔 Kunlik eslatmalar qayta yoqildi!",
  },
  ru: {
    start: '🔥 Начать тренировку',
    mute: '🔕 Отключить напоминания',
    unmute: '🔔 Включить напоминания',
    mutedReply: '🔕 Ежедневные напоминания отключены. Вы можете включить их снова кнопкой ниже.',
    unmutedReply: '🔔 Ежедневные напоминания снова включены!',
  },
}
