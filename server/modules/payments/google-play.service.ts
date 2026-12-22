/**
 * Google Play Billing v8 — server-side purchase verification (Android Publisher API v3).
 *
 * Security invariants:
 *  - Fail-closed: NEVER grants entitlement without live Google Play API verification.
 *  - Zero extra npm dependencies: RS256 Service Account JWT signed with Node's built-in `crypto`.
 *  - Idempotent: deterministic charge key `gplay_${sha256(purchaseToken)}` passed to
 *    `paymentRepository.complete()` so replaying a token never double-grants days.
 */
import crypto from 'node:crypto'
import { z } from 'zod'
import { config } from '../../config'
import { AppError } from '../../middleware/error-handler'
import { getPlanByGooglePlayProductId, type PlanKey } from '../../../shared/premium-plans'
import { coursesRepository } from '../courses/courses.repository'
import { paymentRepository } from './payment.repository'

export const GooglePlayVerifySchema = z.object({
  productId:     z.string().trim().min(1).max(128),
  purchaseToken: z.string().trim().min(16).max(2048),
  productType:   z.enum(['inapp', 'subs']).default('inapp'),
})
export type GooglePlayVerifyInput = z.infer<typeof GooglePlayVerifySchema>

interface GoogleServiceAccount {
  client_email: string
  private_key:  string
  token_uri?:   string
}

export interface GooglePlayVerificationResult {
  ok:        true
  status:    'activated' | 'duplicate'
  plan:      PlanKey | `course:${number}`
  courseId?: number
  consume:   boolean
}

const ANDROID_PUBLISHER_SCOPE = 'https://www.googleapis.com/auth/androidpublisher'
const DEFAULT_TOKEN_URI = 'https://oauth2.googleapis.com/token'

let cachedAccessToken: { token: string; expiresAtMs: number } | null = null

export function parseServiceAccountJson(raw: string): GoogleServiceAccount {
  const trimmed = raw.trim()
  const jsonText = trimmed.startsWith('{')
    ? trimmed
    : Buffer.from(trimmed, 'base64').toString('utf8')
  const parsed = JSON.parse(jsonText) as Partial<GoogleServiceAccount>
  if (!parsed.client_email || !parsed.private_key) {
    throw new AppError(500, 'Google Play service account credentials invalid', 'GOOGLE_PLAY_BAD_CONFIG')
  }
  return {
    client_email: parsed.client_email,
    private_key:  parsed.private_key.replace(/\\n/g, '\n'),
    token_uri:    parsed.token_uri || DEFAULT_TOKEN_URI,
  }
}

export function buildGooglePlayChargeId(purchaseToken: string): string {
  const digest = crypto.createHash('sha256').update(purchaseToken).digest('hex').slice(0, 40)
  return `gplay_${digest}`
}

function base64Url(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url')
}

function signServiceAccountJwt(sa: GoogleServiceAccount): string {
  const nowSec = Math.floor(Date.now() / 1000)
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claimSet = base64Url(JSON.stringify({
    iss:   sa.client_email,
    scope: ANDROID_PUBLISHER_SCOPE,
    aud:   sa.token_uri || DEFAULT_TOKEN_URI,
    iat:   nowSec,
    exp:   nowSec + 3600,
  }))
  const unsigned = `${header}.${claimSet}`
  const signer = crypto.createSign('RSA-SHA256')
  signer.update(unsigned)
  signer.end()
  const signature = signer.sign(sa.private_key).toString('base64url')
  return `${unsigned}.${signature}`
}

async function getGoogleAccessToken(sa: GoogleServiceAccount, fetchImpl: typeof fetch = fetch): Promise<string> {
  if (cachedAccessToken && cachedAccessToken.expiresAtMs > Date.now() + 60_000) {
    return cachedAccessToken.token
  }

  const assertion = signServiceAccountJwt(sa)
  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion,
  })

  const res = await fetchImpl(sa.token_uri || DEFAULT_TOKEN_URI, {
    method:  'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body:    body.toString(),
  })

  if (!res.ok) {
    throw new AppError(502, 'Google Play OAuth token exchange failed', 'GOOGLE_PLAY_AUTH_FAILED')
  }

  const data = (await res.json()) as { access_token?: string; expires_in?: number }
  if (!data.access_token) {
    throw new AppError(502, 'Google Play OAuth response missing access_token', 'GOOGLE_PLAY_AUTH_FAILED')
  }

  cachedAccessToken = {
    token:       data.access_token,
    expiresAtMs: Date.now() + Math.max(60, Number(data.expires_in ?? 3600)) * 1000,
  }
  return data.access_token
}

export interface VerifiedGooglePurchase {
  valid:   boolean
  orderId: string
  raw:     Record<string, unknown>
}

export async function fetchGooglePlayPurchase(
  input: GooglePlayVerifyInput,
  fetchImpl: typeof fetch = fetch,
): Promise<VerifiedGooglePurchase> {
  if (!config.googlePlay.isConfigured) {
    throw new AppError(503, 'Google Play Billing is not configured on server', 'GOOGLE_PLAY_NOT_CONFIGURED')
  }

  const sa = parseServiceAccountJson(config.googlePlay.serviceAccountJson)
  const accessToken = await getGoogleAccessToken(sa, fetchImpl)
  const pkg = encodeURIComponent(config.googlePlay.packageName)
  const token = encodeURIComponent(input.purchaseToken)

  const url = input.productType === 'subs'
    ? `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${pkg}/purchases/subscriptionsv2/tokens/${token}`
    : `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${pkg}/purchases/products/${encodeURIComponent(input.productId)}/tokens/${token}`

  const res = await fetchImpl(url, {
    method:  'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  if (res.status === 404 || res.status === 400 || res.status === 410) {
    return { valid: false, orderId: '', raw: { httpStatus: res.status } }
  }
  if (!res.ok) {
    throw new AppError(502, 'Google Play purchase verification request failed', 'GOOGLE_PLAY_UPSTREAM_ERROR')
  }

  const raw = (await res.json()) as Record<string, unknown>

  if (input.productType === 'subs') {
    const state = String(raw['subscriptionState'] ?? '')
    const lineItems = Array.isArray(raw['lineItems']) ? raw['lineItems'] as Array<Record<string, unknown>> : []
    const matchesProduct = lineItems.some((item) => item['productId'] === input.productId)
    const active = state === 'SUBSCRIPTION_STATE_ACTIVE' || state === 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD'
    const orderId = String(raw['latestOrderId'] ?? '')
    return { valid: active && matchesProduct, orderId, raw }
  }

  // One-time product (INAPP): purchaseState === 0 means Purchased (1 = Canceled, 2 = Pending)
  const purchaseState = Number(raw['purchaseState'])
  const orderId = String(raw['orderId'] ?? '')
  return { valid: purchaseState === 0, orderId, raw }
}

/**
 * Verifies a Google Play purchase token server-side and atomically activates Premium.
 */
export async function verifyAndCompleteGooglePlayPurchase(
  userId: string,
  input: GooglePlayVerifyInput,
  deps: {
    verifyPurchase?: (i: GooglePlayVerifyInput) => Promise<VerifiedGooglePurchase>
    completePayment?: typeof paymentRepository.complete
    findCourseByProductId?: typeof coursesRepository.findPublishedByGooglePlayProductId
    completeCoursePayment?: typeof paymentRepository.completeDirectCoursePayment
  } = {},
): Promise<GooglePlayVerificationResult> {
  const plan = getPlanByGooglePlayProductId(input.productId)
  const findCourseFn = deps.findCourseByProductId ?? coursesRepository.findPublishedByGooglePlayProductId.bind(coursesRepository)
  const course = plan ? null : await findCourseFn(input.productId)

  if (!plan && !course) {
    throw new AppError(400, 'Unknown Google Play productId', 'INVALID_PRODUCT')
  }
  if (course && (course.accessMode !== 'paid' && course.accessMode !== 'pro_or_paid')) {
    throw new AppError(400, 'Course is not purchasable via Google Play', 'COURSE_NOT_PURCHASABLE')
  }
  if (course && input.productType !== 'inapp') {
    throw new AppError(400, 'Course purchases must use inapp productType', 'INVALID_PRODUCT_TYPE')
  }

  const verifyFn = deps.verifyPurchase ?? fetchGooglePlayPurchase
  const verified = await verifyFn(input)
  if (!verified.valid) {
    throw new AppError(402, 'Google Play purchase is not completed or invalid', 'PURCHASE_NOT_VALID')
  }

  const chargeId = buildGooglePlayChargeId(input.purchaseToken)

  if (course) {
    const completeCourseFn = deps.completeCoursePayment ?? paymentRepository.completeDirectCoursePayment.bind(paymentRepository)
    const status = await completeCourseFn({
      telegramChargeId: chargeId,
      providerChargeId: verified.orderId || chargeId,
      userId,
      courseId: course.id,
      source: 'google_play',
      orderId: verified.orderId || null,
      amount: course.priceUzs,
      currency: 'UZS',
      payload: `gplay_course_${course.id}_${userId}`,
      rawUpdate: {
        provider: 'google_play',
        itemType: 'course',
        courseId: course.id,
        productId: input.productId,
        productType: input.productType,
        orderId: verified.orderId,
        verified: verified.raw,
      },
    })
    if (status === 'user_not_found') {
      throw new AppError(404, 'User not found')
    }
    return {
      ok: true,
      status,
      plan: `course:${course.id}`,
      courseId: course.id,
      consume: false,
    }
  }

  const completeFn = deps.completePayment ?? paymentRepository.complete.bind(paymentRepository)
  const status = await completeFn({
    telegramChargeId: chargeId,
    providerChargeId: verified.orderId || chargeId,
    userId,
    plan:             plan!.key,
    days:             plan!.days,
    amount:           plan!.priceUzs,
    currency:         'UZS',
    payload:          `gplay_${plan!.key}_${userId}`,
    rawUpdate:        {
      provider:    'google_play',
      productId:   input.productId,
      productType: input.productType,
      orderId:     verified.orderId,
      verified:    verified.raw,
    },
  })

  if (status === 'user_not_found') {
    throw new AppError(404, 'User not found')
  }

  return {
    ok:      true,
    status,
    plan:    plan!.key,
    consume: input.productType === 'inapp',
  }
}
