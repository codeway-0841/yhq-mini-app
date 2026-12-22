import { useState } from 'react'
import { X, CreditCard, Tag } from 'lucide-react'
import DialogOverlay from '../../../shared/components/DialogOverlay'
import { Button } from '../../../shared/components/ui/button'
import { api, type CourseSummaryItem } from '../../../shared/api'
import { openLink } from '../../../platform/telegram'

interface Props {
  course: CourseSummaryItem
  lang: 'uz' | 'ru'
  onClose: () => void
  onOrderCreated?: (orderId: string) => void
}

function formatUzs(amount: number, lang: 'uz' | 'ru'): string {
  return `${amount.toLocaleString('uz-UZ')} ${lang === 'ru' ? 'сум' : 'so‘m'}`
}

export function CourseCheckoutSheet({ course, lang, onClose, onOrderCreated }: Props) {
  const ru = lang === 'ru'
  const [provider, setProvider] = useState<'click' | 'payme'>('click')
  const [promoCode, setPromoCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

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

  return (
    <DialogOverlay onClose={onClose} labelId="course-checkout-title" position="bottom" swipeToDismiss>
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
            aria-label={ru ? 'Закрыть' : 'Yopish'}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-psurface text-pmuted hover:text-pfg"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-4 rounded-2xl bg-psurface p-4 flex items-center justify-between">
          <span className="text-sm text-pmuted">{ru ? 'Стоимость курса' : 'Kurs narxi'}</span>
          <span className="text-lg font-bold text-pfg">{formatUzs(course.priceUzs, lang)}</span>
        </div>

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
          <p role="alert" className="mt-3 rounded-xl bg-pdanger/10 px-3.5 py-2.5 text-xs font-semibold text-pdanger">
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-col gap-2.5">
          <Button variant="primary" size="lg" block loading={busy} onClick={() => void handleCheckout()}>
            {ru ? 'Перейти к оплате' : 'To‘lovga o‘tish'}
          </Button>
          <Button variant="secondary" size="default" block onClick={onClose} disabled={busy}>
            {ru ? 'Отмена' : 'Bekor qilish'}
          </Button>
        </div>
      </div>
    </DialogOverlay>
  )
}
