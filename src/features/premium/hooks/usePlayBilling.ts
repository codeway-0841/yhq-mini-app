import { useEffect, useState, useCallback } from 'react'
import { PREMIUM_PLANS, type PremiumPlan } from '../../../../shared/premium-plans'
import { isNativeApp } from '../../../platform/native'
import {
  queryPlayProducts,
  purchasePlayProduct,
  finishPlayPurchase,
  type PlayProductDetails,
} from '../../../platform/play-billing'
import { api } from '../../../shared/api'
import { useAppStore } from '../../../shared/store/useAppStore'
import { playSound } from '../../../shared/lib/sounds'
import { track } from '../../../shared/lib/analytics'

export function usePlayBilling(lang: 'uz' | 'ru', onSuccess?: () => void) {
  const nativeApp = isNativeApp()
  const userId = useAppStore((s) => s.user?.id)
  const syncFromServer = useAppStore((s) => s.syncFromServer)

  const [products, setProducts] = useState<Record<string, PlayProductDetails>>({})
  const [loadingProducts, setLoadingProducts] = useState(nativeApp)
  const [buyingPlanKey, setBuyingPlanKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [succeeded, setSucceeded] = useState(false)

  useEffect(() => {
    if (!nativeApp) return
    let alive = true
    const ids = PREMIUM_PLANS.map((p) => p.googlePlayProductId)
    queryPlayProducts(ids, 'inapp')
      .then((map) => {
        if (alive) setProducts(map)
      })
      .finally(() => {
        if (alive) setLoadingProducts(false)
      })
    return () => { alive = false }
  }, [nativeApp])

  const hasPlayProducts = Object.keys(products).length > 0

  const buyWithGooglePlay = useCallback(async (plan: PremiumPlan): Promise<boolean> => {
    if (!nativeApp || buyingPlanKey) return false
    setError(null)
    setBuyingPlanKey(plan.key)
    track('premium_google_play_start', { plan: plan.key, productId: plan.googlePlayProductId })

    try {
      const purchase = await purchasePlayProduct({
        productId: plan.googlePlayProductId,
        productType: 'inapp',
        obfuscatedAccountId: userId,
      })

      const verified = await api.verifyGooglePlayPurchase({
        productId: purchase.productId || plan.googlePlayProductId,
        purchaseToken: purchase.purchaseToken,
        productType: 'inapp',
      })

      await finishPlayPurchase({
        purchaseToken: purchase.purchaseToken,
        consume: verified.consume,
      })

      if (userId) {
        await syncFromServer(userId)
      }
      playSound('win')
      track('premium_payment_success', { plan: plan.key, provider: 'google_play' })
      setSucceeded(true)
      onSuccess?.()
      return true
    } catch (err: any) {
      const msg = String(err?.message ?? err?.code ?? '')
      if (msg.includes('USER_CANCELED')) {
        // Foydalanuvchi Google Play dialogini yopdi — xato ko'rsatmaymiz
        return false
      }
      setError(
        lang === 'ru'
          ? 'Не удалось завершить покупку в Google Play. Попробуйте ещё раз.'
          : "Google Play orqali to'lovni yakunlab bo'lmadi. Qaytadan urinib ko'ring.",
      )
      return false
    } finally {
      setBuyingPlanKey(null)
    }
  }, [nativeApp, buyingPlanKey, userId, syncFromServer, lang, onSuccess])

  return {
    nativeApp,
    products,
    loadingProducts,
    hasPlayProducts,
    buyingPlanKey,
    error,
    succeeded,
    buyWithGooglePlay,
  }
}
