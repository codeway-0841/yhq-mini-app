import { describe, it, expect, vi } from 'vitest'
import {
  parseCourseStarsPayload,
  validateCourseStarsPayment,
} from '../../../server/modules/payments/payment.service'
import { verifyAndCompleteGooglePlayPurchase } from '../../../server/modules/payments/google-play.service'

const SAMPLE_COURSE = {
  id: 42,
  slug: 'yhq-video',
  subjectId: 'yhq',
  titleUz: 'YHQ Video',
  titleRu: 'Видео ПДД',
  subtitleUz: '',
  subtitleRu: '',
  coverUrl: null,
  instructorName: 'Ali',
  accessMode: 'pro_or_paid' as const,
  priceUzs: 149_000,
  priceStars: 250,
  googlePlayProductId: 'course_yhq_video',
  sortOrder: 1,
}

describe('Telegram Stars course payment validation', () => {
  it('parses valid course payloads and rejects malformed ones', () => {
    expect(parseCourseStarsPayload('course:42:123456789')).toEqual({ courseId: 42, userId: '123456789' })
    expect(parseCourseStarsPayload('course:0:123456789')).toBeNull()
    expect(parseCourseStarsPayload('premium:month:123456789')).toBeNull()
  })

  it('validates payer, XTR currency, accessMode, and exact Stars amount', () => {
    expect(
      validateCourseStarsPayment(
        { payerId: '123456789', payload: 'course:42:123456789', currency: 'XTR', totalAmount: 250 },
        SAMPLE_COURSE,
      ),
    ).toEqual({ ok: true, userId: '123456789', courseId: 42 })

    expect(
      validateCourseStarsPayment(
        { payerId: '999', payload: 'course:42:123456789', currency: 'XTR', totalAmount: 250 },
        SAMPLE_COURSE,
      ),
    ).toEqual({ ok: false, reason: 'payer_mismatch' })

    expect(
      validateCourseStarsPayment(
        { payerId: '123456789', payload: 'course:42:123456789', currency: 'UZS', totalAmount: 250 },
        SAMPLE_COURSE,
      ),
    ).toEqual({ ok: false, reason: 'invalid_currency' })

    expect(
      validateCourseStarsPayment(
        { payerId: '123456789', payload: 'course:42:123456789', currency: 'XTR', totalAmount: 100 },
        SAMPLE_COURSE,
      ),
    ).toEqual({ ok: false, reason: 'invalid_amount' })

    expect(
      validateCourseStarsPayment(
        { payerId: '123456789', payload: 'course:42:123456789', currency: 'XTR', totalAmount: 250 },
        { ...SAMPLE_COURSE, accessMode: 'pro' },
      ),
    ).toEqual({ ok: false, reason: 'invalid_amount' })
  })
})

describe('Google Play Billing course verification', () => {
  it('activates a permanent course entitlement (consume=false) without touching subscription complete', async () => {
    const completeSub = vi.fn()
    const completeCourse = vi.fn().mockResolvedValue('activated')

    const res = await verifyAndCompleteGooglePlayPurchase(
      '123456789',
      { productId: 'course_yhq_video', purchaseToken: 'token_abcdefghijklmnop', productType: 'inapp' },
      {
        findCourseByProductId: vi.fn().mockResolvedValue(SAMPLE_COURSE),
        verifyPurchase: vi.fn().mockResolvedValue({ valid: true, orderId: 'GPA.1234', raw: { purchaseState: 0 } }),
        completePayment: completeSub,
        completeCoursePayment: completeCourse,
      },
    )

    expect(res).toEqual({
      ok: true,
      status: 'activated',
      plan: 'course:42',
      courseId: 42,
      consume: false,
    })
    expect(completeCourse).toHaveBeenCalledTimes(1)
    expect(completeSub).not.toHaveBeenCalled()
  })

  it('rejects non-purchasable courses, subs productType, and unverified tokens fail-closed', async () => {
    await expect(
      verifyAndCompleteGooglePlayPurchase(
        '123456789',
        { productId: 'course_free', purchaseToken: 'token_abcdefghijklmnop', productType: 'inapp' },
        {
          findCourseByProductId: vi.fn().mockResolvedValue({ ...SAMPLE_COURSE, accessMode: 'free' }),
        },
      ),
    ).rejects.toThrow(/not purchasable/i)

    await expect(
      verifyAndCompleteGooglePlayPurchase(
        '123456789',
        { productId: 'course_yhq_video', purchaseToken: 'token_abcdefghijklmnop', productType: 'subs' },
        {
          findCourseByProductId: vi.fn().mockResolvedValue(SAMPLE_COURSE),
        },
      ),
    ).rejects.toThrow(/inapp productType/i)

    await expect(
      verifyAndCompleteGooglePlayPurchase(
        '123456789',
        { productId: 'course_yhq_video', purchaseToken: 'token_abcdefghijklmnop', productType: 'inapp' },
        {
          findCourseByProductId: vi.fn().mockResolvedValue(SAMPLE_COURSE),
          verifyPurchase: vi.fn().mockResolvedValue({ valid: false, orderId: '', raw: {} }),
        },
      ),
    ).rejects.toThrow(/not completed or invalid/i)
  })

  it('handles idempotent duplicate replay and missing user (404) cleanly', async () => {
    const dup = await verifyAndCompleteGooglePlayPurchase(
      '123456789',
      { productId: 'course_yhq_video', purchaseToken: 'token_abcdefghijklmnop', productType: 'inapp' },
      {
        findCourseByProductId: vi.fn().mockResolvedValue(SAMPLE_COURSE),
        verifyPurchase: vi.fn().mockResolvedValue({ valid: true, orderId: 'GPA.1234', raw: { purchaseState: 0 } }),
        completeCoursePayment: vi.fn().mockResolvedValue('duplicate'),
      },
    )
    expect(dup.status).toBe('duplicate')
    expect(dup.consume).toBe(false)

    await expect(
      verifyAndCompleteGooglePlayPurchase(
        '123456789',
        { productId: 'course_yhq_video', purchaseToken: 'token_abcdefghijklmnop', productType: 'inapp' },
        {
          findCourseByProductId: vi.fn().mockResolvedValue(SAMPLE_COURSE),
          verifyPurchase: vi.fn().mockResolvedValue({ valid: true, orderId: 'GPA.1234', raw: { purchaseState: 0 } }),
          completeCoursePayment: vi.fn().mockResolvedValue('user_not_found'),
        },
      ),
    ).rejects.toThrow(/User not found/i)
  })
})
