import { describe, it, expect, vi, beforeEach } from 'vitest'
import crypto from 'node:crypto'
import request from 'supertest'
import { createApp } from '../../server/app'
import { db } from '../../server/db/connection'
import { config } from '../../server/config'
import { coursesRepository } from '../../server/modules/courses/courses.repository'
import { promoRepository } from '../../server/modules/promo/promo.repository'
import { paymentRepository } from '../../server/modules/payments/payment.repository'
import { handleClickComplete } from '../../server/modules/payments/click.service'

const app = createApp()

const DEV_TG_HEADER =
  'user=' + encodeURIComponent(JSON.stringify({ id: 888001, first_name: 'Buyer' })) + '&hash=dev'

const PAID_COURSE = {
  id: 42,
  slug: 'matematika-pro-kurs',
  subjectId: 'matematika',
  titleUz: 'Matematika Pro',
  titleRu: 'Математика Pro',
  subtitleUz: 'DTM tayyorgarlik',
  subtitleRu: 'Подготовка к ДТМ',
  coverUrl: null,
  instructorName: 'Ustoz Karim',
  accessMode: 'pro_or_paid' as const,
  priceUzs: 200_000,
  priceStars: 300,
  googlePlayProductId: 'course_math_pro',
  sortOrder: 1,
  modules: [],
}

describe('Course Payments API (/api/payments/create-course-order)', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app)
      .post('/api/payments/create-course-order')
      .send({ courseSlug: 'matematika-pro-kurs', provider: 'click' })
    expect(res.status).toBe(401)
  })

  it('rejects malformed courseSlug with 400', async () => {
    const res = await request(app)
      .post('/api/payments/create-course-order')
      .set('x-telegram-init-data', DEV_TG_HEADER)
      .send({ courseSlug: 'BAD SLUG!!', provider: 'click' })
    expect(res.status).toBe(400)
  })

  it('returns 404 when course is not found or not published', async () => {
    vi.spyOn(coursesRepository, 'findPublishedBySlug').mockResolvedValue(null)

    const res = await request(app)
      .post('/api/payments/create-course-order')
      .set('x-telegram-init-data', DEV_TG_HEADER)
      .send({ courseSlug: 'missing-course', provider: 'click' })
    expect(res.status).toBe(404)
    expect(res.body.details).toBe('COURSE_NOT_FOUND')
  })

  it('returns 400 for free or pro-only courses', async () => {
    vi.spyOn(coursesRepository, 'findPublishedBySlug').mockResolvedValue({
      ...PAID_COURSE,
      accessMode: 'pro',
      priceUzs: 0,
    })

    const res = await request(app)
      .post('/api/payments/create-course-order')
      .set('x-telegram-init-data', DEV_TG_HEADER)
      .send({ courseSlug: 'matematika-pro-kurs', provider: 'click' })
    expect(res.status).toBe(400)
    expect(res.body.details).toBe('COURSE_NOT_PURCHASABLE')
  })

  it('returns 409 when user already owns the course entitlement', async () => {
    vi.spyOn(coursesRepository, 'findPublishedBySlug').mockResolvedValue(PAID_COURSE)
    vi.spyOn(coursesRepository, 'hasEntitlement').mockResolvedValue(true)

    const res = await request(app)
      .post('/api/payments/create-course-order')
      .set('x-telegram-init-data', DEV_TG_HEADER)
      .send({ courseSlug: 'matematika-pro-kurs', provider: 'click' })
    expect(res.status).toBe(409)
    expect(res.body.details).toBe('COURSE_ALREADY_OWNED')
  })

  it('creates pending course order with atomic promo reservation and private/no-store header', async () => {
    vi.spyOn(coursesRepository, 'findPublishedBySlug').mockResolvedValue(PAID_COURSE)
    vi.spyOn(coursesRepository, 'hasEntitlement').mockResolvedValue(false)
    vi.spyOn(promoRepository, 'findByCode').mockResolvedValue({
      id: 7,
      code: 'KIVVI20',
      type: 'discount_percent',
      value: 20,
      isActive: true,
      expiresAt: null,
      maxUses: 100,
      usedCount: 1,
    } as never)
    vi.spyOn(promoRepository, 'createDiscountPaymentOrder').mockResolvedValue({
      status: 'created',
      order: {
        id: 501,
        orderId: 'crd_test_1',
        userId: '888001',
        plan: 'course:42',
        amountUzs: 160_000,
        provider: 'payme',
        status: 'pending',
        rawDetails: { courseSlug: 'matematika-pro-kurs', promoCode: 'KIVVI20', discountPercent: 20 },
      },
    })

    const res = await request(app)
      .post('/api/payments/create-course-order')
      .set('x-telegram-init-data', DEV_TG_HEADER)
      .send({ courseSlug: 'matematika-pro-kurs', provider: 'payme', promoCode: 'kivvi20' })

    expect(res.status).toBe(201)
    expect(res.headers['cache-control']).toBe('private, no-store')
    expect(res.body.itemType).toBe('course')
    expect(res.body.courseId).toBe(42)
    expect(res.body.amountUzs).toBe(160_000)
    expect(res.body.discountPercent).toBe(20)
    expect(typeof res.body.paymentUrl).toBe('string')
  })

  it('blocks reused or exhausted promo codes via atomic reservation (400)', async () => {
    vi.spyOn(coursesRepository, 'findPublishedBySlug').mockResolvedValue(PAID_COURSE)
    vi.spyOn(coursesRepository, 'hasEntitlement').mockResolvedValue(false)
    vi.spyOn(promoRepository, 'findByCode').mockResolvedValue({
      id: 7,
      code: 'KIVVI20',
      type: 'discount_percent',
      value: 20,
      isActive: true,
      expiresAt: null,
      maxUses: 1,
      usedCount: 1,
    } as never)
    const reserveSpy = vi
      .spyOn(promoRepository, 'createDiscountPaymentOrder')
      .mockResolvedValueOnce({ status: 'already_used' })
      .mockResolvedValueOnce({ status: 'limit_reached' })

    const reused = await request(app)
      .post('/api/payments/create-course-order')
      .set('x-telegram-init-data', DEV_TG_HEADER)
      .send({ courseSlug: 'matematika-pro-kurs', provider: 'click', promoCode: 'KIVVI20' })
    expect(reused.status).toBe(400)
    expect(reused.body.details).toBe('PROMO_ALREADY_USED')

    const limited = await request(app)
      .post('/api/payments/create-course-order')
      .set('x-telegram-init-data', DEV_TG_HEADER)
      .send({ courseSlug: 'matematika-pro-kurs', provider: 'click', promoCode: 'KIVVI20' })
    expect(limited.status).toBe(400)
    expect(limited.body.details).toBe('PROMO_LIMIT_REACHED')
    expect(reserveSpy).toHaveBeenCalledTimes(2)
  })

  it('GET /api/payments/check-order/:orderId returns itemType, courseId, and private/no-store', async () => {
    const where = vi.fn().mockResolvedValue([
      {
        id: 501,
        orderId: 'crd_check_1',
        userId: '888001',
        itemType: 'course',
        courseId: 42,
        status: 'completed',
        plan: 'course:42',
        amountUzs: 200_000,
        provider: 'click',
        updatedAt: new Date('2026-12-22T00:00:00Z'),
      },
    ])
    const from = vi.fn().mockReturnValue({ where })
    vi.spyOn(db, 'select').mockReturnValue({ from } as never)

    const res = await request(app)
      .get('/api/payments/check-order/crd_check_1')
      .set('x-telegram-init-data', DEV_TG_HEADER)

    expect(res.status).toBe(200)
    expect(res.headers['cache-control']).toBe('private, no-store')
    expect(res.body.itemType).toBe('course')
    expect(res.body.courseId).toBe(42)
    expect(res.body.status).toBe('completed')
  })

  it('handleClickComplete fulfills course orders via completeProviderCourseOrder and rejects malformed course orders', async () => {
    const prevSecret = config.click.secretKey
    const prevService = config.click.serviceId
    ;(config.click as { secretKey: string; serviceId: string }).secretKey = 'test_click_secret'
    ;(config.click as { secretKey: string; serviceId: string }).serviceId = '999'

    try {
      const signTime = '2026-12-22 12:00:00'
      const makeInput = (merchantTransId: string, clickTransId: number, amount: number) => {
        const signString = crypto
          .createHash('md5')
          .update(`${clickTransId}999test_click_secret${merchantTransId}501${amount}1${signTime}`)
          .digest('hex')
        return {
          click_trans_id: clickTransId,
          service_id: 999,
          click_paydoc_id: 1,
          merchant_trans_id: merchantTransId,
          merchant_prepare_id: 501,
          amount,
          action: 1,
          error: 0,
          error_note: '',
          sign_time: signTime,
          sign_string: signString,
        }
      }

      // 1) Valid course order -> calls completeProviderCourseOrder
      const validWhere = vi.fn().mockResolvedValue([
        {
          id: 501,
          orderId: 'crd_click_1',
          userId: '888001',
          itemType: 'course',
          courseId: 42,
          plan: 'course:42',
          amountUzs: 200_000,
          provider: 'click',
          status: 'pending',
          providerTransId: null,
          rawDetails: {},
        },
      ])
      vi.spyOn(db, 'select').mockReturnValue({ from: vi.fn().mockReturnValue({ where: validWhere }) } as never)
      const courseSpy = vi.spyOn(paymentRepository, 'completeProviderCourseOrder').mockResolvedValue({
        status: 'activated',
        order: { id: 501, orderId: 'crd_click_1', status: 'completed', providerTransId: '1001', rawDetails: {} },
      })
      const subSpy = vi.spyOn(paymentRepository, 'completeProviderOrder')

      const okRes = await handleClickComplete(makeInput('crd_click_1', 1001, 200_000))
      expect(okRes.error).toBe(0)
      expect(courseSpy).toHaveBeenCalledTimes(1)
      expect(subSpy).not.toHaveBeenCalled()

      // 2) Malformed course order (courseId null) -> fail-closed ORDER_NOT_FOUND (-5)
      const badWhere = vi.fn().mockResolvedValue([
        {
          id: 502,
          orderId: 'crd_bad_1',
          userId: '888001',
          itemType: 'course',
          courseId: null,
          plan: 'course:broken',
          amountUzs: 200_000,
          provider: 'click',
          status: 'pending',
          providerTransId: null,
          rawDetails: {},
        },
      ])
      vi.spyOn(db, 'select').mockReturnValue({ from: vi.fn().mockReturnValue({ where: badWhere }) } as never)

      const badRes = await handleClickComplete(makeInput('crd_bad_1', 1002, 200_000))
      expect(badRes.error).toBe(-5)
    } finally {
      ;(config.click as { secretKey: string; serviceId: string }).secretKey = prevSecret
      ;(config.click as { secretKey: string; serviceId: string }).serviceId = prevService
    }
  })
})
