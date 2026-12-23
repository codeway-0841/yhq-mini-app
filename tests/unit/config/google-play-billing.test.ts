import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { PREMIUM_PLANS, getPlanByGooglePlayProductId } from '../../../shared/premium-plans'
import {
  GooglePlayVerifySchema,
  buildGooglePlayChargeId,
  verifyAndCompleteGooglePlayPurchase,
} from '../../../server/modules/payments/google-play.service'

describe('Google Play Billing v8 — Android & plan configuration', () => {
  const buildGradle = readFileSync(join(__dirname, '../../../android/app/build.gradle'), 'utf8')
  const mainActivity = readFileSync(
    join(__dirname, '../../../android/app/src/main/java/uz/kivvi/app/MainActivity.java'),
    'utf8',
  )

  it('Android build.gradle Play Billing Library v8+ ulagan', () => {
    expect(buildGradle).toMatch(/com\.android\.billingclient:billing:8\./)
  })

  it('MainActivity PlayBillingPlugin ni ro\'yxatdan o\'tkazadi', () => {
    expect(mainActivity).toContain('registerPlugin(PlayBillingPlugin.class)')
  })

  it('barcha PREMIUM_PLANS unikal googlePlayProductId ga ega', () => {
    const ids = PREMIUM_PLANS.map((p) => p.googlePlayProductId)
    expect(new Set(ids).size).toBe(PREMIUM_PLANS.length)
    for (const plan of PREMIUM_PLANS) {
      expect(getPlanByGooglePlayProductId(plan.googlePlayProductId)?.key).toBe(plan.key)
    }
  })
})

describe('Google Play Billing v8 — server-side verification', () => {
  const validToken = 'gp_token_example_1234567890abcdef'

  it('GooglePlayVerifySchema inputni to\'g\'ri validatsiya qiladi', () => {
    expect(GooglePlayVerifySchema.safeParse({
      productId: 'kivvi_pro_30d',
      purchaseToken: validToken,
      productType: 'inapp',
    }).success).toBe(true)

    expect(GooglePlayVerifySchema.safeParse({
      productId: 'kivvi_pro_30d',
      purchaseToken: 'short',
    }).success).toBe(false)
  })

  it('buildGooglePlayChargeId deterministik va gplay_ prefiksli', () => {
    const id1 = buildGooglePlayChargeId(validToken)
    const id2 = buildGooglePlayChargeId(validToken)
    expect(id1).toBe(id2)
    expect(id1).toMatch(/^gplay_[0-9a-f]{40}$/)
  })

  it('noma\'lum productId ni 400 INVALID_PRODUCT bilan rad etadi', async () => {
    const findCourseByProductId = vi.fn().mockResolvedValue(null)
    await expect(
      verifyAndCompleteGooglePlayPurchase(
        '12345',
        {
          productId: 'unknown_sku',
          purchaseToken: validToken,
          productType: 'inapp',
        },
        { findCourseByProductId },
      ),
    ).rejects.toMatchObject({ statusCode: 400, details: 'INVALID_PRODUCT' })
    expect(findCourseByProductId).toHaveBeenCalledWith('unknown_sku')
  })

  it('Google Play tomonidan tasdiqlanmagan xaridni 402 bilan rad etadi', async () => {
    const verifyPurchase = vi.fn().mockResolvedValue({ valid: false, orderId: '', raw: {} })
    const completePayment = vi.fn()

    await expect(
      verifyAndCompleteGooglePlayPurchase(
        '12345',
        { productId: 'kivvi_pro_30d', purchaseToken: validToken, productType: 'inapp' },
        { verifyPurchase, completePayment },
      ),
    ).rejects.toMatchObject({ statusCode: 402, details: 'PURCHASE_NOT_VALID' })
    expect(completePayment).not.toHaveBeenCalled()
  })

  it('tasdiqlangan xaridni idempotent ledger orqali faollashtiradi', async () => {
    const verifyPurchase = vi.fn().mockResolvedValue({
      valid: true,
      orderId: 'GPA.1234-5678-9012-34567',
      raw: { purchaseState: 0 },
    })
    const completePayment = vi.fn().mockResolvedValue('activated')

    const res = await verifyAndCompleteGooglePlayPurchase(
      '12345',
      { productId: 'kivvi_pro_30d', purchaseToken: validToken, productType: 'inapp' },
      { verifyPurchase, completePayment },
    )

    expect(res).toEqual({
      ok: true,
      status: 'activated',
      plan: 'year',
      consume: true,
    })
    expect(completePayment).toHaveBeenCalledWith(expect.objectContaining({
      telegramChargeId: buildGooglePlayChargeId(validToken),
      providerChargeId: 'GPA.1234-5678-9012-34567',
      userId: '12345',
      plan: 'year',
      days: 30,
    }))
  })

  it('takroriy token kelganda duplicate qaytaradi (qayta kun qo\'shmaydi)', async () => {
    const verifyPurchase = vi.fn().mockResolvedValue({
      valid: true,
      orderId: 'GPA.1234-5678-9012-34567',
      raw: { purchaseState: 0 },
    })
    const completePayment = vi.fn().mockResolvedValue('duplicate')

    const res = await verifyAndCompleteGooglePlayPurchase(
      '12345',
      { productId: 'kivvi_plus_30d', purchaseToken: validToken, productType: 'subs' },
      { verifyPurchase, completePayment },
    )

    expect(res).toEqual({
      ok: true,
      status: 'duplicate',
      plan: 'month',
      consume: false,
    })
  })
})
