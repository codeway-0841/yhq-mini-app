import { useState } from 'react'
import { api, type AuthResponse } from '../../shared/api'
import { config } from '../../shared/config'
import { track } from '../../shared/lib/analytics'
import { useAppStore } from '../../shared/store/useAppStore'
import { getTelegramUser, getTelegramWebApp } from '../../platform/telegram'
import { isNativeApp } from '../../platform/native'
import { useT } from '../../shared/i18n'
import { useToast } from '../../shared/components/ToastContainer'
import { authErrorKey } from './validation'
import { usePhoneInput } from './hooks/usePhoneInput'
import { applyAuthSession } from './apply-auth-session'
import PasswordInput from './components/PasswordInput'
import OTPInput from './components/OTPInput'
import EmailAuthForm from './components/EmailAuthForm'
import ForgotPasswordForm from './components/ForgotPasswordForm'
import { TelegramLoginPanel } from './components/TelegramLoginPanel'
import { BrilliantEndstateRive } from '../../shared/components/BrilliantEndstateRive'

/**
 * LoginPage — mehmon rejim YO'Q: initData'siz (APK/brauzer) foydalanuvchi
 * shu sahifada Telegram Bot orqali (yoki flag yoqilganda telefon+parol bilan) kiradi.
 * Muvaffaqiyat: sessionToken saqlanadi → profile store'ga hydrate → initialized.
 */
export default function LoginPage() {
  const language = useAppStore((s) => s.settings.language)
  const tt = useT(language)
  const { success } = useToast()

  const [method, setMethod] = useState<'phone' | 'email' | 'forgot'>('phone')
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [step, setStep] = useState<'form' | 'otp'>('form')
  const [password, setPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const phone = usePhoneInput()

  const showTelegramLogin = !getTelegramUser() && Boolean(config.botUsername)

  /** Login/register/link muvaffaqiyatining YAGONA hydrate yo'li (App boot bilan bir xil). */
  const applyAuth = (data: AuthResponse) => {
    applyAuthSession(data)
    success(tt('authLoginSuccess'))
  }

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!phone.isValid || busy) return
    if (mode === 'register') {
      if (!firstName.trim() || password.length < 8) return
    }

    setBusy(true)
    setError(null)
    try {
      await api.requestOTP({ phone: phone.value })
      setStep('otp')
      track('otp_requested', { provider: mode })
    } catch (err) {
      setError(tt(authErrorKey(err)))
    } finally {
      setBusy(false)
    }
  }

  const verifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    if (otpCode.length !== 6 || busy) return
    setBusy(true)
    setError(null)
    try {
      if (mode === 'register') {
        const data = await api.verifyOTPRegister({
          phone: phone.value,
          code: otpCode,
          password,
          firstName: firstName.trim(),
        })
        track('register', { provider: 'phone_otp' })
        applyAuth(data)
      } else {
        const data = await api.verifyOTPLogin({ phone: phone.value, code: otpCode })
        track('login', { provider: 'phone_otp' })
        applyAuth(data)
      }
    } catch (err) {
      setError(tt(authErrorKey(err)))
      setBusy(false)
    }
  }


  const inputCls =
    'w-full bg-psurface rounded-2xl px-3.5 py-3 text-base text-pfg ' +
    'placeholder:text-pmuted outline-none focus:ring-2 focus:ring-pprimary shadow-xs transition-all'

  const isWeb = !getTelegramWebApp() && !isNativeApp()

  /** Yagona Telegram login paneli (bot deep-link, 2s polling, QR sheet, Bekor qilish, popup-blocker himoyasi). */
  const telegramBlock = showTelegramLogin ? (
    <TelegramLoginPanel
      variant="default"
      onAuthed={() => success(tt('authLoginSuccess'))}
    />
  ) : null

  /* ── Minimal Telegram + Google/Apple ekrani (phone/email o'chiq holat — prod) ── */
  if (!config.phoneEmailAuthEnabled) {
    const isDarkTheme = typeof document !== 'undefined' && document.body.dataset.theme === 'dark'
    return (
      <div className="first-launch-screen isolate overflow-y-auto overscroll-contain bg-pcanvas">
        <div className="telegram-login-shell flex min-h-full w-full flex-col items-center justify-center overflow-hidden px-5 py-[clamp(1rem,3dvh,1.75rem)] lg:px-0 lg:py-0">
          <main className="relative flex min-h-[calc(100dvh-var(--safe-top-body,0px)-2rem)] w-full max-w-[380px] flex-col motion-safe:animate-premiumIn lg:m-0 lg:min-h-0 lg:w-full lg:max-w-none lg:flex-1 lg:self-stretch">
            <div className="flex flex-1 flex-col justify-between lg:grid lg:min-h-[calc(100dvh-var(--safe-top-body,0px))] lg:grid-cols-2">
              {/* Chap brend panel — FAQAT desktop */}
              <div className="relative hidden flex-col justify-between gap-10 overflow-hidden bg-pcard p-10 lg:flex xl:p-16">
                <header className="relative flex items-center gap-2.5">
                  <img src="/images/brand-badge.webp" alt="" width={36} height={36} className="size-9" />
                  <img src="/images/brand-wordmark.webp" alt="KIVVI" width={96} height={28} className="h-6 w-auto" />
                </header>
                <div className="relative">
                  <div className="mb-5 flex size-36 items-center justify-start xl:size-44">
                    <BrilliantEndstateRive
                      kind="koji-entrance"
                      dark={isDarkTheme}
                      label="KIVVI Mascot"
                      className="size-full"
                    />
                  </div>
                  <h1 className="max-w-[340px] text-balance text-[30px] font-bold leading-tight tracking-tight text-pfg xl:text-[36px]">
                    {tt('authMinimalHeadline')}
                  </h1>
                </div>
                <div />
              </div>

              {/* O'ng/mobil ustun — minimal: yuqorida brend + bitta sarlavha, pastda Telegram + Google/Apple */}
              <section
                aria-label={tt('authWelcome')}
                className="flex flex-1 flex-col justify-between text-center lg:mx-auto lg:w-full lg:max-w-[380px] lg:justify-center lg:p-12"
              >
                <div className="flex flex-1 flex-col items-center justify-center py-6 lg:hidden">
                  <div className="mb-3 flex size-32 items-center justify-center">
                    <BrilliantEndstateRive
                      kind="koji-entrance"
                      dark={isDarkTheme}
                      label="KIVVI Mascot"
                      className="size-full"
                    />
                  </div>
                  <img src="/images/brand-wordmark.webp" alt="KIVVI" width={88} height={24} className="mb-5 h-6 w-auto opacity-90" />
                  <h1 className="telegram-login-title max-w-[290px] text-balance text-[24px] font-bold leading-[30px] tracking-tight text-pfg">
                    {tt('authMinimalHeadline')}
                  </h1>
                </div>

                <div className="flex w-full flex-col gap-3 pb-[calc(0.5rem+var(--safe-bottom,0px))] lg:pb-0">
                  {telegramBlock}

                  {isWeb && (
                    <div className="mt-1 flex items-center justify-center gap-3 text-center">
                      <a
                        href="https://kivvi.uz"
                        className="inline-flex min-h-9 cursor-pointer items-center px-2 text-[12px] font-medium text-pmuted transition-colors hover:text-pfg focus-visible:rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary"
                      >
                        {language === 'ru' ? '← На главную' : '← Bosh sahifa'}
                      </a>
                      <span aria-hidden="true" className="text-[12px] text-psubtle">·</span>
                      <a
                        href="https://yhq-mini-app.vercel.app/privacy.html"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 cursor-pointer items-center px-2 text-[12px] font-medium text-pmuted transition-colors hover:text-pfg focus-visible:rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary"
                      >
                        {language === 'ru' ? 'Конфиденциальность' : 'Maxfiylik siyosati'}
                      </a>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="first-launch-screen overflow-y-auto overscroll-contain bg-pcanvas">
      <div className="flex min-h-full w-full px-5 py-[clamp(1rem,5dvh,2.5rem)] sm:px-6">
      <div className="my-auto w-full max-w-[380px] animate-premiumIn mx-auto">
        {isWeb ? (
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="size-14 shrink-0 flex items-center justify-center">
                <BrilliantEndstateRive
                  kind="koji-entrance"
                  dark={typeof document !== 'undefined' && document.body.dataset.theme === 'dark'}
                  label="KIVVI Mascot"
                  className="size-full"
                  fallback={<img src="/images/splash-brand.png" alt="KIVVI" width={56} height={56} className="w-14 rounded-2xl shadow-xs" />}
                />
              </div>
              <div>
                <h1 className="text-[18px] font-semibold text-pfg leading-tight">{tt('authWelcome')}</h1>
                <p className="text-[12px] text-pmuted">{tt('authTagline')}</p>
              </div>
            </div>
            <a
              href="https://kivvi.uz"
              className="text-xs text-pprimary hover:underline font-medium"
            >
              {language === 'ru' ? 'Главная' : 'Bosh sahifa'}
            </a>
          </div>
        ) : (
          <>
            <div className="mx-auto size-32 flex items-center justify-center">
              <BrilliantEndstateRive
                kind="koji-entrance"
                dark={typeof document !== 'undefined' && document.body.dataset.theme === 'dark'}
                label="KIVVI Mascot"
                className="size-full"
                fallback={<img src="/images/splash-brand.png" alt="KIVVI" width={144} height={144} className="w-36 rounded-3xl mx-auto shadow-md" />}
              />
            </div>
            <h1 className="text-[22px] font-semibold text-pfg text-center mt-5">{tt('authWelcome')}</h1>
            <p className="text-[13px] text-pmuted text-center mt-1 mb-6">{tt('authTagline')}</p>
          </>
        )}

        <div className="rounded-2xl bg-pcard p-4 shadow-xs">
          {config.phoneEmailAuthEnabled && (
          <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-psurface mb-4 shadow-xs">
            {(['login', 'register'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => { setMode(m); setStep('form'); setMethod(method === 'forgot' ? 'phone' : method); setError(null) }}
                className={`min-h-11 py-2 rounded-xl text-[13px] font-semibold transition-colors ${
                  mode === m ? 'bg-pprimary text-ponprimary' : 'text-pmuted'
                }`}
              >
                {tt(m === 'login' ? 'authLogin' : 'authRegister')}
              </button>
            ))}
          </div>
          )}

          {config.phoneEmailAuthEnabled && method !== 'forgot' && step === 'form' && (
            <div className="flex gap-2 mb-4">
              {(['phone', 'email'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => { setMethod(m); setError(null); }}
                  className={`flex-1 min-h-11 py-1.5 rounded-xl text-[12px] font-semibold transition-all shadow-xs ${
                    method === m ? 'bg-[rgb(var(--p-primary-rgb)/0.15)] ring-1 ring-pprimary text-pprimary' : 'text-pmuted bg-[color-mix(in_srgb,var(--p-surface)_40%,transparent)] hover:bg-psurface'
                  }`}
                >
                  {m === 'phone' ? tt('authPhone') : 'Email'}
                </button>
              ))}
            </div>
          )}

          {/* Forgot Password Form */}
          {config.phoneEmailAuthEnabled && method === 'forgot' && (
            <ForgotPasswordForm
              language={language}
              onBack={() => setMethod('phone')}
            />
          )}

          {/* Email Auth Form */}
          {config.phoneEmailAuthEnabled && method === 'email' && step === 'form' && (
            <>
              <EmailAuthForm
                mode={mode}
                language={language}
                onSuccess={applyAuth}
              />
              {mode === 'login' && (
                <button
                  type="button"
                  onClick={() => setMethod('forgot')}
                  className="min-h-11 inline-flex items-center justify-center text-[12px] text-pprimary hover:underline mt-2 w-full text-center"
                >
                  {language === 'ru' ? 'Забыли пароль?' : 'Parolingizni unutdingizmi?'}
                </button>
              )}
            </>
          )}

          {/* Phone Form */}
          {config.phoneEmailAuthEnabled && method === 'phone' && step === 'form' && (
            <form onSubmit={submitForm} className="flex flex-col gap-3" noValidate>
              <label htmlFor="phone" className="text-xs font-semibold text-pmuted -mb-1.5">
                {tt('authPhone')}
              </label>
              <div className={`${inputCls} flex items-center gap-2 px-3.5`}>
                <span className="text-pmuted font-semibold select-none">+998</span>
                <input
                  id="phone"
                  value={phone.digits}
                  onChange={(e) => phone.setDigits(e.target.value)}
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="90 123 45 67"
                  maxLength={11}
                  disabled={busy}
                  className="flex-1 min-w-0 bg-transparent outline-none py-3 text-base text-pfg placeholder:text-pmuted tracking-widest"
                />
              </div>

              {mode === 'register' && (
                <>
                  <label htmlFor="firstName" className="text-xs font-semibold text-pmuted -mb-1.5">
                    {tt('authFirstName')}
                  </label>
                  <input
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    autoComplete="given-name"
                    maxLength={64}
                    disabled={busy}
                    className={inputCls}
                  />

                  <PasswordInput
                    id="password"
                    value={password}
                    onChange={setPassword}
                    label={tt('authPassword')}
                    autoComplete="new-password"
                    disabled={busy}
                    showStrengthMeter
                  />
                </>
              )}

              {error && <p role="alert" className="text-[12px] font-semibold text-pdanger">{error}</p>}

              {mode === 'login' && (
                <button
                  type="button"
                  onClick={() => setMethod('forgot')}
                  className="min-h-11 inline-flex items-center text-[12px] text-pprimary hover:underline -mt-2"
                  disabled={busy}
                >
                  {language === 'ru' ? 'Забыли пароль?' : 'Parolingizni unutdingizmi?'}
                </button>
              )}

              <button
                type="submit"
                disabled={
                  !phone.isValid ||
                  (mode === 'register' && (!firstName.trim() || password.length < 8)) ||
                  busy
                }
                className="bg-pprimary text-ponprimary font-semibold hover:brightness-[1.06] active:scale-[0.98] disabled:opacity-[0.42] disabled:pointer-events-none transition-[transform,filter] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary focus-visible:ring-offset-2 w-full py-3.5 rounded-2xl font-semibold text-[15px] mt-1 flex items-center justify-center gap-2 shadow-md"
              >
                {busy && <span className="w-4 h-4 border-2 border-[rgb(var(--p-on-primary-rgb)/0.6)] border-t-transparent rounded-full animate-spin" />}
                {tt(mode === 'login' ? 'authLogin' : 'authRegister')}
              </button>
            </form>
          )}

          {/* OTP step (phone only) */}
          {config.phoneEmailAuthEnabled && method === 'phone' && step === 'otp' && (
            <form onSubmit={verifyOTP} className="flex flex-col gap-4" noValidate>
              <div className="text-center">
                <p className="text-[13px] text-pmuted mb-1">
                  {tt('authSmsCodeSent')}
                </p>
                <p className="text-[15px] font-semibold text-pfg">{phone.value}</p>
              </div>

              <OTPInput
                value={otpCode}
                onChange={setOtpCode}
                disabled={busy}
                error={!!error}
              />

              {error && (
                <p role="alert" className="text-[12px] font-semibold text-pdanger text-center animate-fadeIn">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={otpCode.length !== 6 || busy}
                className="bg-pprimary text-ponprimary font-semibold hover:brightness-[1.06] active:scale-[0.98] disabled:opacity-[0.42] disabled:pointer-events-none transition-[transform,filter] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary focus-visible:ring-offset-2 w-full py-3.5 rounded-2xl font-semibold text-[15px] flex items-center justify-center gap-2 shadow-md"
              >
                {busy && <span className="w-4 h-4 border-2 border-[rgb(var(--p-on-primary-rgb)/0.6)] border-t-transparent rounded-full animate-spin" />}
                {tt(mode === 'login' ? 'authLogin' : 'authRegister')}
              </button>

              <button
                type="button"
                onClick={() => { setStep('form'); setOtpCode(''); setError(null) }}
                className="min-h-11 inline-flex items-center justify-center text-[13px] text-pmuted hover:text-pfg transition-colors text-center"
              >
                {tt('authBack')}
              </button>
            </form>
          )}

          {/* Telegram Login */}
          {method !== 'forgot' && step === 'form' && showTelegramLogin && (
            <>
              {/* "YOKI" ajratgichi — faqat yuqorida phone/email formalar ko'rinib turganda kerak */}
              <div className="flex items-center gap-3 my-4">
                <span className="flex-1 h-px bg-plineStrong" />
                <span className="text-xs font-medium text-pmuted">{tt('authOr')}</span>
                <span className="flex-1 h-px bg-plineStrong" />
              </div>
              {telegramBlock}
            </>
          )}
        </div>
      </div>
      </div>
    </div>
  )
}
