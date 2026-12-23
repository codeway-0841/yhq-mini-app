import { useEffect, useState } from 'react'
import { Check, CreditCard, ShieldCheck, Smartphone, Star, Tag, X } from 'lucide-react'
import DialogOverlay from '../../../shared/components/DialogOverlay'
import { api, type CourseSummaryItem } from '../../../shared/api'
import { openLink, openTelegramLink } from '../../../platform/telegram'
import { isNativeApp } from '../../../platform/native'
import { purchasePlayProduct, finishPlayPurchase, queryPlayProducts } from '../../../platform/play-billing'
import { useAppStore } from '../../../shared/store/useAppStore'
import { config } from '../../../shared/config'
import '../courses.css'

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

export function CourseCheckoutSheet({
  course,
  lang,
  onClose,
  onOrderCreated,
  onPurchased,
  onStarsStarted,
}: Props) {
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
    return () => {
      active = false
    }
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
      if (res.paymentUrl) openLink(res.paymentUrl)
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : ru ? 'Не удалось создать платёж' : 'To‘lov yaratishda xatolik yuz berdi',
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
        // Server entitlement already granted
      }
      onPurchased?.()
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : ru ? 'Ошибка оплаты Google Play' : 'Google Play to‘lovida xatolik yuz berdi',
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
    <DialogOverlay
      onClose={onClose}
      labelId="course-checkout-title"
      position="bottom"
      swipeToDismiss
      canDismiss={() => !busy}
    >
      <div
        className="cs-root w-full max-w-md rounded-t-3xl px-5 pt-3 pb-6 shadow-2xl safe-bottom"
        style={{
          minHeight: 'auto',
          background: 'var(--cs-surface)',
          color: 'var(--cs-fg)',
        }}
      >
        <div
          className="mx-auto mb-4 h-1 w-9 rounded-full"
          style={{ background: 'var(--cs-hairline-strong)' }}
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="course-checkout-title" className="text-[18px] font-extrabold tracking-tight">
              {ru ? 'Открыть полный курс' : 'Kursni sotib olish'}
            </h2>
            <p className="mt-0.5 line-clamp-1 text-[13px]" style={{ color: 'var(--cs-muted)' }}>
              {title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label={ru ? 'Закрыть' : 'Yopish'}
            className="cs-icon-btn -mr-1.5"
          >
            <X size={18} />
          </button>
        </div>

        {/* Summary Price Row */}
        <div
          className="mt-4 flex items-center justify-between rounded-2xl p-4"
          style={{ background: 'var(--cs-surface-2)' }}
        >
          <div>
            <p className="text-[12px] font-medium" style={{ color: 'var(--cs-muted)' }}>
              {ru ? 'Разовая оплата · доступ навсегда' : 'Bir martalik to‘lov · umrbod kirish'}
            </p>
            <p className="mt-0.5 text-[20px] font-extrabold">
              {nativeApp && playFormattedPrice ? playFormattedPrice : formatUzs(course.priceUzs, lang)}
            </p>
          </div>
          <ShieldCheck size={24} style={{ color: 'var(--cs-success)' }} />
        </div>

        {nativeApp ? (
          <div className="mt-4 space-y-2.5">
            {course.googlePlayProductId ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGooglePlayCheckout()}
                className="cs-btn cs-btn-primary cs-btn-block"
              >
                <Smartphone size={17} />
                {busy
                  ? ru ? 'Проверка...' : 'Tekshirilmoqda...'
                  : ru ? 'Купить через Google Play' : 'Google Play orqali to‘lash'}
              </button>
            ) : (
              <p
                className="rounded-xl p-3.5 text-center text-[13px]"
                style={{ background: 'var(--cs-surface-2)', color: 'var(--cs-muted)' }}
              >
                {ru
                  ? 'Этот курс скоро станет доступен в Google Play.'
                  : 'Bu kurs tez orada Google Play orqali ochiladi.'}
              </p>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-xl px-3.5 py-2.5 text-[12px] font-semibold"
                style={{ background: 'var(--cs-danger-soft)', color: 'var(--cs-danger)' }}
              >
                {error}
              </p>
            )}
            <button type="button" onClick={onClose} disabled={busy} className="cs-btn cs-btn-ghost cs-btn-block cs-btn-sm">
              {ru ? 'Закрыть' : 'Yopish'}
            </button>
          </div>
        ) : (
          <>
            <div className="mt-4">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--cs-subtle)' }}>
                {ru ? 'Способ оплаты' : 'To‘lov usuli'}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {(['click', 'payme'] as const).map((p) => {
                  const selected = provider === p
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setProvider(p)}
                      className="flex cursor-pointer items-center justify-between rounded-xl px-4 py-3 text-[14px] font-bold transition-all"
                      style={{
                        background: selected ? 'var(--cs-accent-soft)' : 'var(--cs-surface-2)',
                        color: selected ? 'var(--cs-accent)' : 'var(--cs-fg)',
                        border: selected ? '1px solid var(--cs-accent)' : '1px solid transparent',
                      }}
                    >
                      <span className="flex items-center gap-2">
                        <CreditCard size={15} />
                        {p === 'click' ? 'Click' : 'Payme'}
                      </span>
                      {selected && <Check size={15} strokeWidth={2.8} />}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="course-promo"
                className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold"
                style={{ color: 'var(--cs-muted)' }}
              >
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
                className="h-11 w-full rounded-xl px-3.5 text-[14px] font-medium outline-none"
                style={{
                  background: 'var(--cs-surface-2)',
                  color: 'var(--cs-fg)',
                  border: '1px solid var(--cs-hairline)',
                }}
              />
            </div>

            {error && (
              <p
                role="alert"
                className="mt-3 rounded-xl px-3.5 py-2.5 text-[12px] font-semibold"
                style={{ background: 'var(--cs-danger-soft)', color: 'var(--cs-danger)' }}
              >
                {error}
              </p>
            )}

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleCheckout()}
                className="cs-btn cs-btn-primary cs-btn-block"
              >
                {busy
                  ? ru ? 'Создание платежа...' : 'To‘lov yaratilmoqda...'
                  : ru ? 'Перейти к оплате' : 'To‘lovga o‘tish'}
              </button>
              {course.priceStars > 0 && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleStarsCheckout}
                  className="cs-btn cs-btn-secondary cs-btn-block cs-btn-sm"
                >
                  <Star size={14} />
                  {`Telegram Stars · ${course.priceStars} ⭐`}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </DialogOverlay>
  )
}
