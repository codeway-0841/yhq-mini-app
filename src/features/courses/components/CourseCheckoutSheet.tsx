import { useEffect, useState } from 'react'
import { X, CreditCard, Tag, Star, Smartphone } from 'lucide-react'
import DialogOverlay from '../../../shared/components/DialogOverlay'
import { Button } from '../../../shared/components/ui/button'
import { api, type CourseSummaryItem } from '../../../shared/api'
import { openLink, openTelegramLink } from '../../../platform/telegram'
import { isNativeApp } from '../../../platform/native'
import { purchasePlayProduct, finishPlayPurchase, queryPlayProducts } from '../../../platform/play-billing'
import { useAppStore } from '../../../shared/store/useAppStore'
import { config } from '../../../shared/config'

interface Props {
  course: CourseSummaryItem
  lang: 'uz' | 'ru'
  onClose: () => void
  onOrderCreated?: (orderId: string) => void
  onPurchased?: () => void
  onStarsStarted?: () => void
}

function formatUzs(amount: number, lang: 'uz' | 'ru'): string {
  return `${amount.toLocaleString('uz-UZ')} ${lang === 'ru' ? 'сум' : 'so‘m'}`
}

export function CourseCheckoutSheet({ course, lang, onClose, onOrderCreated, onPurchased, onStarsStarted }: Props) {
  const ru = lang === 'ru'
  const nativeApp = isNativeApp()
  const userId = useAppStore((s) => s.user?.id)

  const [provider, setProvider] = useState<'click' | 'payme'>('click')
  const [promoCode, setPromoCode] = useState('')
  const [playFormattedPrice, setPlayFormattedPrice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!nativeApp || !course.googlePlayProductId) return
    let active = true
    void queryPlayProducts([course.googlePlayProductId], 'inapp')
      .then((map) => {
        if (!active) return
        const details = map[course.googlePlayProductId!]
        if (details?.formattedPrice) setPlayFormattedPrice(details.formattedPrice)
      })
      .catch(() => {})
    return () => { active = false }
  }, [nativeApp, course.googlePlayProductId])

  const title = ru ? course.titleRu : course.titleUz

  const handleCheckout = async () => {
    setBusy(true)
    setError(null)
    try {
      const returnUrl = typeof window !== 'undefined' ? window.location.href : undefined
      const res = await api.createCourseOrder({
        courseSlug: course.slug,
        provider,
        returnUrl,
        promoCode: promoCode.trim() || undefined,
      })
      onOrderCreated?.(res.orderId)
      if (res.paymentUrl) {
        openLink(res.paymentUrl)
      }
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : (ru ? 'Не удалось создать платёж' : 'To‘lov yaratishda xatolik yuz berdi'),
      )
    } finally {
      setBusy(false)
    }
  }

  const handleGooglePlayCheckout = async () => {
    if (!course.googlePlayProductId) return
    setBusy(true)
    setError(null)
    try {
      const purchase = await purchasePlayProduct({
        productId: course.googlePlayProductId,
        productType: 'inapp',
        obfuscatedAccountId: userId,
      })
      const verified = await api.verifyGooglePlayPurchase({
        productId: course.googlePlayProductId,
        purchaseToken: purchase.purchaseToken,
        productType: 'inapp',
      })
      try {
        await finishPlayPurchase({ purchaseToken: purchase.purchaseToken, consume: verified.consume })
      } catch {
        // Server entitlement is already granted; Play will re-acknowledge on next sync.
      }
      onPurchased?.()
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : (ru ? 'Ошибка оплаты Google Play' : 'Google Play to‘lovida xatolik yuz berdi'),
      )
    } finally {
      setBusy(false)
    }
  }

  const handleStarsCheckout = () => {
    onStarsStarted?.()
    openTelegramLink(`https://t.me/${config.botUsername}?start=course_${course.id}`)
    onClose()
  }

  return (
    <DialogOverlay onClose={onClose} labelId="course-checkout-title" position="bottom" swipeToDismiss canDismiss={() => !busy}>
      <div className="w-full max-w-md rounded-t-3xl bg-pcard px-5 pb-6 pt-4 shadow-xl safe-bottom">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-plineStrong" aria-hidden="true" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="course-checkout-title" className="text-lg font-bold text-pfg">
              {ru ? 'Покупка курса' : 'Kursni sotib olish'}
            </h2>
            <p className="mt-0.5 text-sm text-pmuted">{title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label={ru ? 'Закрыть' : 'Yopish'}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-psurface text-pmuted hover:text-pfg disabled:opacity-40"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-psurface p-4">
          <span className="text-sm text-pmuted">{ru ? 'Стоимость курса' : 'Kurs narxi'}</span>
          <span className="text-lg font-bold text-pfg">
            {nativeApp && playFormattedPrice ? playFormattedPrice : formatUzs(course.priceUzs, lang)}
          </span>
        </div>

        {nativeApp ? (
          <div className="mt-4 space-y-3">
            {course.googlePlayProductId ? (
              <Button variant="primary" size="lg" block loading={busy} onClick={() => void handleGooglePlayCheckout()}>
                <Smartphone size={16} />
                {ru ? 'Купить через Google Play' : 'Google Play orqali sotib olish'}
              </Button>
            ) : (
              <p className="rounded-2xl bg-psurface p-4 text-center text-xs text-pmuted">
                {ru
                  ? 'Этот курс скоро станет доступен для покупки в Google Play.'
                  : 'Bu kurs tez orada Google Play orqali xaridga ochiladi.'}
              </p>
            )}
            {error && (
              <p role="alert" className="rounded-xl bg-[rgb(var(--p-danger-rgb)/0.12)] px-3.5 py-2.5 text-xs font-semibold text-pdanger">
                {error}
              </p>
            )}
            <Button variant="secondary" size="default" block onClick={onClose} disabled={busy}>
              {ru ? 'Закрыть' : 'Yopish'}
            </Button>
          </div>
        ) : (
          <>
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-pmuted">
                {ru ? 'Способ оплаты' : 'To‘lov usuli'}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {(['click', 'payme'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setProvider(p)}
                    className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors ${
                      provider === p
                        ? 'bg-pprimary text-ponprimary'
                        : 'bg-psurface text-pfg hover:bg-pline'
                    }`}
                  >
                    <CreditCard size={16} />
                    {p === 'click' ? 'Click' : 'Payme'}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="course-promo" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-pmuted">
                <Tag size={13} />
                {ru ? 'Промокод (необязательно)' : 'Promokod (ixtiyoriy)'}
              </label>
              <input
                id="course-promo"
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                maxLength={30}
                placeholder={ru ? 'Например: KIVVI20' : 'Masalan: KIVVI20'}
                className="h-11 w-full rounded-2xl bg-psurface px-4 text-sm text-pfg outline-none placeholder:text-pmuted focus:ring-2 focus:ring-pprimary"
              />
            </div>

            {error && (
              <p role="alert" className="mt-3 rounded-xl bg-[rgb(var(--p-danger-rgb)/0.12)] px-3.5 py-2.5 text-xs font-semibold text-pdanger">
                {error}
              </p>
            )}

            <div className="mt-5 flex flex-col gap-2.5">
              <Button variant="primary" size="lg" block loading={busy} onClick={() => void handleCheckout()}>
                {ru ? 'Перейти к оплате' : 'To‘lovga o‘tish'}
              </Button>
              {course.priceStars > 0 && (
                <Button variant="secondary" size="default" block onClick={handleStarsCheckout} disabled={busy}>
                  <Star size={15} />
                  {ru ? `Telegram Stars · ${course.priceStars} ⭐` : `Telegram Stars · ${course.priceStars} ⭐`}
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </DialogOverlay>
  )
}
