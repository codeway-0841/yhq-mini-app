/**
 * Google Play Billing Library v8 Capacitor adapter (src/platform/ wrapper).
 *
 * - Native Android APK → native `PlayBillingPlugin` (`com.android.billingclient:billing:8.0.0`).
 * - Web / Telegram Mini App → safe no-op fallback (`isPlayBillingAvailable() === false`).
 */
import { registerPlugin } from '@capacitor/core'
import { isNativeApp } from './native'

export type PlayProductType = 'inapp' | 'subs'

export interface PlayProductDetails {
  productId: string
  productType: string
  title: string
  description: string
  formattedPrice?: string
  priceAmountMicros?: number
  priceCurrencyCode?: string
  offerToken?: string
}

export interface PlayPurchaseResult {
  purchaseToken: string
  orderId: string
  packageName: string
  purchaseState: number
  acknowledged: boolean
  purchaseTime: number
  productId: string
}

interface PlayBillingNativePlugin {
  isReady(): Promise<{ ready: boolean; code?: number; message?: string }>
  queryProducts(options: { productIds: string[]; productType?: PlayProductType }): Promise<{ products: PlayProductDetails[] }>
  purchase(options: { productId: string; productType?: PlayProductType; obfuscatedAccountId?: string }): Promise<PlayPurchaseResult>
  finishPurchase(options: { purchaseToken: string; consume?: boolean }): Promise<{ ok: boolean; action: 'consumed' | 'acknowledged' }>
  queryPurchases(options?: { productType?: PlayProductType }): Promise<{ purchases: PlayPurchaseResult[] }>
}

let pluginInstance: PlayBillingNativePlugin | null = null

function getPlayBillingPlugin(): PlayBillingNativePlugin {
  pluginInstance ??= registerPlugin<PlayBillingNativePlugin>('PlayBilling')
  return pluginInstance
}

export async function isPlayBillingAvailable(): Promise<boolean> {
  if (!isNativeApp()) return false
  try {
    const res = await getPlayBillingPlugin().isReady()
    return Boolean(res?.ready)
  } catch {
    return false
  }
}

export async function queryPlayProducts(
  productIds: string[],
  productType: PlayProductType = 'inapp',
): Promise<Record<string, PlayProductDetails>> {
  if (!isNativeApp() || productIds.length === 0) return {}
  try {
    const res = await getPlayBillingPlugin().queryProducts({ productIds, productType })
    const map: Record<string, PlayProductDetails> = {}
    for (const p of res.products ?? []) {
      if (p.productId) map[p.productId] = p
    }
    return map
  } catch {
    return {}
  }
}

export async function purchasePlayProduct(options: {
  productId: string
  productType?: PlayProductType
  obfuscatedAccountId?: string
}): Promise<PlayPurchaseResult> {
  if (!isNativeApp()) {
    throw new Error('Play Billing is only available in the native Android app')
  }
  return getPlayBillingPlugin().purchase(options)
}

export async function finishPlayPurchase(options: {
  purchaseToken: string
  consume?: boolean
}): Promise<void> {
  if (!isNativeApp()) return
  await getPlayBillingPlugin().finishPurchase(options)
}

export async function queryPlayPurchases(
  productType: PlayProductType = 'inapp',
): Promise<PlayPurchaseResult[]> {
  if (!isNativeApp()) return []
  try {
    const res = await getPlayBillingPlugin().queryPurchases({ productType })
    return res.purchases ?? []
  } catch {
    return []
  }
}
