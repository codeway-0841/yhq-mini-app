import { parsePaymentPayload, type PremiumPlan } from '../../../shared/premium-plans'

export interface PremiumPaymentInput {
  payerId: string
  payload: string
  currency: string
  totalAmount: number
}

export type PaymentValidation =
  | { ok: true; userId: string; plan: PremiumPlan }
  | { ok: false; reason: 'invalid_payload' | 'payer_mismatch' | 'invalid_currency' | 'invalid_amount' }

/** Telegram invoice qiymatlarini shared tarif konfiguratsiyasiga qarshi tekshiradi. */
export function validatePremiumPayment(input: PremiumPaymentInput): PaymentValidation {
  const parsed = parsePaymentPayload(input.payload)
  if (!parsed) return { ok: false, reason: 'invalid_payload' }
  if (parsed.userId !== input.payerId) return { ok: false, reason: 'payer_mismatch' }
  if (input.currency !== 'XTR') return { ok: false, reason: 'invalid_currency' }
  if (!Number.isInteger(input.totalAmount) || input.totalAmount !== parsed.plan.stars) {
    return { ok: false, reason: 'invalid_amount' }
  }

  // userId endi canonical TEXT id (Telegram raqam-string, 'p_<digits>' yoki 'e_<hex>')
  if (!/^(?:\d{1,20}|p_\d{9,15}|e_[0-9a-f]{32})$/.test(parsed.userId)) return { ok: false, reason: 'invalid_payload' }
  return { ok: true, userId: parsed.userId, plan: parsed.plan }
}

export function paymentErrorMessage(reason: Exclude<PaymentValidation, { ok: true }>['reason']): string {
  switch (reason) {
    case 'payer_mismatch': return "Invoice boshqa foydalanuvchiga tegishli"
    case 'invalid_currency': return "To'lov valyutasi noto'g'ri"
    case 'invalid_amount': return "To'lov summasi tarifga mos emas"
    default: return "Invoice ma'lumoti noto'g'ri"
  }
}

export interface ParsedCourseStarsPayload {
  courseId: number
  userId: string
}

/** Telegram Stars kurs invoice payload formati: `course:<courseId>:<userId>` */
export function parseCourseStarsPayload(payload: string): ParsedCourseStarsPayload | null {
  const m = /^course:(\d{1,9}):((?:\d{1,20}|p_\d{9,15}|e_[0-9a-f]{32}))$/.exec(payload)
  if (!m) return null
  const courseId = Number(m[1])
  if (!Number.isSafeInteger(courseId) || courseId <= 0) return null
  return { courseId, userId: m[2]! }
}

export type CourseStarsValidation =
  | { ok: true; userId: string; courseId: number }
  | { ok: false; reason: 'invalid_payload' | 'payer_mismatch' | 'invalid_currency' | 'invalid_amount' }

export function validateCourseStarsPayment(
  input: PremiumPaymentInput,
  course: { id: number; accessMode: string; priceStars: number } | null,
): CourseStarsValidation {
  const parsed = parseCourseStarsPayload(input.payload)
  if (!parsed || !course || parsed.courseId !== course.id) return { ok: false, reason: 'invalid_payload' }
  if (parsed.userId !== input.payerId) return { ok: false, reason: 'payer_mismatch' }
  if (input.currency !== 'XTR') return { ok: false, reason: 'invalid_currency' }
  if (
    (course.accessMode !== 'paid' && course.accessMode !== 'pro_or_paid') ||
    !Number.isInteger(course.priceStars) ||
    course.priceStars <= 0 ||
    input.totalAmount !== course.priceStars
  ) {
    return { ok: false, reason: 'invalid_amount' }
  }
  return { ok: true, userId: parsed.userId, courseId: course.id }
}
