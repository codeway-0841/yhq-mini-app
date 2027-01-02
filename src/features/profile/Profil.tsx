import { useState, useEffect, useSyncExternalStore, useMemo, type CSSProperties } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { goBack } from '../../shared/lib/navigation'
import { config } from '../../shared/config'
import { PageHeader } from '../../shared/components/ui/page-header'
import {
  Phone, Lock, Globe, CreditCard,
  RotateCcw, MessageCircle,
  Radio, Star, Share2, Download, ChevronLeft, ChevronRight, Check, Pencil,
  CloudUpload, Ticket, Award, X, SlidersHorizontal, ShoppingBag,
  Settings, ShieldCheck, Trash2,
} from 'lucide-react'
import AppearanceModal from '../../shared/components/AppearanceModal'
import { CoinIcon } from '../../shared/components/CoinIcon'
import { PremiumIcon } from '../../shared/components/PremiumIcon'
import { useAppStore } from '../../shared/store/useAppStore'
import { selectDailyStreak, todayStr, useDailyStore } from '../../shared/store/useDailyStore'
import { useSubjectStore } from '../../shared/store/useSubjectStore'
import { useQuestionsStore } from '../../shared/store/useQuestionsStore'
import { api, avatarSrcFor, type AchievementStats } from '../../shared/api'
import { fetchAchievements, getAchievementsCache } from '../../shared/lib/achievements-cache'
import { fetchDailyBestStreak, peekDailyBestStreak } from '../../shared/lib/dashboard-cache'
import { useT } from '../../shared/i18n'
import { flushOutbox, getOutboxCount, onOutboxChange } from '../../shared/lib/outbox'
import { openTelegramLink, shareUrl, promptAddToHomeScreen } from '../../platform/telegram'
import { openExternalLink } from '../../platform/open-link'
import { clearSessionToken } from '../../shared/lib/session'
import { resetAccountToLoggedOut } from '../../shared/store/account'
import ModalShell from '../../shared/components/ModalShell'
import PickerSheet, { UzFlag, RuFlag } from '../../shared/components/PickerSheet'
import { Button } from '../../shared/components/ui/button'
import { useToast } from '../../shared/components/ToastContainer'
import { Section, Item } from './components/Section'
import { Avatar } from './components/Avatar'
import { ProfileRedMatrixHalo } from './components/ProfileRedMatrixHalo'
import { getProfileGlowPalette } from './config/profile-glow'
import { ProfileDetailsView } from './components/ProfileDetailsView'
import { PhotoEditSheet, NameEditSheet, PhoneEditSheet } from './components/EditSheets'
import { PaymentHistorySheet } from './components/PaymentHistorySheet'
import { ClosedGroupSheet } from './components/ClosedGroupSheet'
import type { PlanKey } from '../../../shared/premium-plans'
import PromoCodeModal from '../../shared/components/PromoCodeModal'
import { CertificateModal } from '../test'
import AchievementsScreen, { type TabKey } from './components/AchievementsScreen'
import { LinkAccountSection } from './components/LinkAccountSection'
import { MilestonesPreviewSection } from './components/MilestonesPreviewSection'
import { LeagueLeaderboardCard } from './components/LeagueLeaderboardCard'
import { BrilliantStreakIcon, BrilliantXpIcon } from './components/BrilliantStatsIcons'
import { useAvatarUpload } from './hooks/useAvatarUpload'
import { usePhoneContact } from './hooks/usePhoneContact'
import { OTPInput } from '../auth'
import { SubscriptionModal } from '../premium'
import { haptics } from '../../platform/haptics'
import { cn } from '../../shared/lib/cn'

/** Bot havolasi — barcha profil linklari shu bazadan quriladi */
const BOT_URL = `https://t.me/${config.botUsername}`
const PRIVACY_URL = 'https://yhq-mini-app.vercel.app/privacy.html'

// ── Main Profil ─────────────────────────────────────────────────────────
export default function Profil() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const isSettingsView = searchParams.get('view') === 'settings'
  const isDetailsView  = searchParams.get('view') === 'details'
  // Selector'li obuna — whole-store EMAS (har counter o'zgarishida re-render bo'lmasligi uchun)
  const user           = useAppStore((s) => s.user)
  const settings       = useAppStore((s) => s.settings)
  const updateSettings = useAppStore((s) => s.updateSettings)
  const resetProgress  = useAppStore((s) => s.resetProgress)
  const tariff         = useAppStore((s) => s.tariff)
  const displayName    = useAppStore((s) => s.displayName)
  const setDisplayName = useAppStore((s) => s.setDisplayName)
  const customAvatar   = useAppStore((s) => s.customAvatar)
  const coins          = useAppStore((s) => s.coins)
  const xp             = useAppStore((s) => s.xp)
  const subjectId      = useSubjectStore((s) => s.subject.id)
  const cachedDailyStreak = useDailyStore((s) => selectDailyStreak(s, subjectId))
  const tt = useT(settings.language)

  // ── Yutuqlar (Achievements & Stats) — SWR keshdan 0ms da ochiladi ─────
  const [achStats, setAchStats] = useState<AchievementStats | null>(
    () => (user?.id && user.id !== '0' ? getAchievementsCache(user.id).peek() : null),
  )
  const [dailyBestStreak, setDailyBestStreak] = useState<number>(
    () => peekDailyBestStreak(user?.id),
  )
  const [showAchievementsModal, setShowAchievementsModal] = useState(false)
  const [achievementsInitialTab, setAchievementsInitialTab] = useState<TabKey>('all')

  useEffect(() => {
    const uid = user?.id
    if (!uid || uid === '0') return
    const cachedAch = getAchievementsCache(uid).peek()
    if (cachedAch) setAchStats(cachedAch)
    const cachedBest = peekDailyBestStreak(uid)
    if (cachedBest > 0) setDailyBestStreak(cachedBest)

    let alive = true
    fetchAchievements(uid).then((stats) => { if (alive) setAchStats(stats) }).catch(() => {})
    fetchDailyBestStreak(uid, todayStr(), subjectId)
      .then((best) => { if (alive) setDailyBestStreak(best) })
      .catch(() => {})
    return () => { alive = false }
  }, [user?.id, settings.language, subjectId])

  const maxStreak = Math.max(achStats?.bestStreak ?? 0, dailyBestStreak, cachedDailyStreak)

  const handleOpenAchievements = (tab: TabKey = 'all') => {
    setAchievementsInitialTab(tab)
    setShowAchievementsModal(true)
  }

  // ── Referal statistikasi (Profil kartasidagi "N do'st · +M kun" qatori) ──
  const [refStats, setRefStats] = useState<{ invited: number; rewarded: number; pending: number; rewardDays: number } | null>(null)
  useEffect(() => {
    const uid = user?.id
    if (!uid || uid === '0') return
    api.getReferrals(uid).then(setRefStats).catch(() => {})
  }, [user?.id])

  // Backend warmUp
  useEffect(() => { api.warmUp() }, [])

  // Offline Sync Center: serverga yetmagan mutation'lar soni
  const syncUserId = user?.id ?? ''
  const syncPending = useSyncExternalStore(onOutboxChange, () => getOutboxCount(syncUserId))

  const [showNameEdit, setShowNameEdit]   = useState(false)
  const [showPhotoEdit, setShowPhotoEdit] = useState(false)
  const [showLangPicker, setShowLangPicker]   = useState(false)
  const [showAppearance, setShowAppearance] = useState(false)
  const [showPromoModal, setShowPromoModal]   = useState(false)
  const [showCertModal, setShowCertModal]     = useState(false)
  const [showPhoneSheet, setShowPhoneSheet]   = useState(false)
  const [showPayHistory, setShowPayHistory]   = useState(false)
  const [showGroupSheet, setShowGroupSheet]   = useState(false)
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false)
  const [subInitialPlan, setSubInitialPlan]   = useState<PlanKey | undefined>(undefined)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteBusy, setDeleteBusy]           = useState(false)
  const [deleteError, setDeleteError]         = useState<string | null>(null)

  const { info } = useToast()
  const showToast = info

  const { fileRef, avatarBusy, handleAvatarFile, removeAvatar } = useAvatarUpload({
    showToast,
    closeSheet: () => setShowPhotoEdit(false),
  })
  const {
    phoneLoading, otpPhone, phoneError, phoneNotice,
    handleAddPhone, startManualPhone, submitPhoneOtp, cancelPhoneOtp,
  } = usePhoneContact()
  // OTP bosqichi (SMS egalik isboti) lokal holati
  const [otpCode, setOtpCode] = useState('')
  const [otpBusy, setOtpBusy] = useState(false)
  const [otpErrorKey, setOtpErrorKey] = useState<Parameters<typeof tt>[0] | null>(null)

  const onSubmitPhoneOtp = async (code: string) => {
    setOtpBusy(true)
    setOtpErrorKey(null)
    try {
      await submitPhoneOtp(code)
      setOtpCode('')
    } catch (err: any) {
      setOtpErrorKey(err?.status === 401 ? 'authInvalidOtp' : err?.status === 429 ? 'authRateLimited' : 'authGenericError')
      setOtpCode('')
    } finally {
      setOtpBusy(false)
    }
  }

  const setLanguage = (lang: 'uz' | 'ru') => {
    updateSettings({ language: lang })
    useQuestionsStore.getState().setLang(lang)
  }

  const name   = displayName
    ?? (user ? `${user.firstName} ${user.lastName ?? ''}`.trim() : tt('guestName'))

  const handleReset = () => {
    if (window.confirm(tt('resetProgressConfirm'))) resetProgress()
  }

  const handleDeleteAccount = async () => {
    if (!user?.id || user.id === '0' || deleteBusy) return
    setDeleteBusy(true)
    setDeleteError(null)
    try {
      await api.deleteAccount(user.id)
      clearSessionToken()
      resetAccountToLoggedOut()
      setShowDeleteModal(false)
      navigate('/login', { replace: true })
    } catch {
      setDeleteError(tt('deleteAccountFailed'))
    } finally {
      setDeleteBusy(false)
    }
  }

  const isPremiumUser = tariff === 'premium' || Boolean(user?.premiumUntil)
  const glowPalette = getProfileGlowPalette(settings.profileGlow)
  const premiumStatusText = useMemo(() => {
    if (!isPremiumUser) return tt('upgradeHint')
    if (user?.premiumUntil) {
      const days = Math.max(0, Math.ceil((new Date(user.premiumUntil).getTime() - Date.now()) / (24 * 60 * 60 * 1000)))
      if (days === 0) return settings.language === 'ru' ? 'Заканчивается сегодня' : 'Bugun tugaydi'
      return settings.language === 'ru' ? `Активна · осталось ${days} дн.` : `Faol · ${days} kun qoldi`
    }
    return settings.language === 'ru' ? 'Активна · Навсегда' : 'Faol · Umrbod'
  }, [isPremiumUser, user?.premiumUntil, settings.language, tt])

  return (
    <div className={cn('lg:mx-auto lg:w-full lg:max-w-2xl', isSettingsView ? 'pb-8' : isDetailsView ? 'pb-4' : 'pb-2')}>
      {isDetailsView ? (
        <ProfileDetailsView
          user={user}
          name={name}
          onBack={() => setSearchParams({})}
          onEditPhoto={() => setShowPhotoEdit(true)}
          onEditPhone={() => setShowPhoneSheet(true)}
          lang={settings.language}
        />
      ) : isSettingsView ? (
        <>
          <PageHeader
            title={settings.language === 'ru' ? 'Настройки' : 'Sozlamalar'}
            size="md"
            onBack={() => setSearchParams({})}
            backLabel={tt('profile')}
            className="mb-2 shrink-0"
          />

          {/* ── SIZNING TARIFINGIZ ── */}
          <Section title={tt('yourTariff')}>
            {/* Tariff card */}
            <div className="px-4 py-3.5 flex items-center gap-3.5">
              <PremiumIcon size={22} className="shrink-0 text-pmuted" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="text-[14.5px] font-semibold text-pfg">
                    {isPremiumUser ? tt('premiumTariff') : tt('freeTariff')}
                  </p>
                  {isPremiumUser && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[rgb(var(--p-success-rgb)/0.12)] px-2 py-0.5 text-[10.5px] font-semibold text-psuccess">
                      <Check size={11} strokeWidth={2.5} />
                      {settings.language === 'ru' ? 'Активен' : 'Faol'}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] leading-tight text-pmuted">
                  {premiumStatusText}
                </p>
              </div>
              <Button
                size="sm"
                variant="secondary"
                className="flex-shrink-0 font-bold tracking-tight text-[12.5px] px-3.5 py-1.5 shadow-sm active:scale-95 transition-transform cursor-pointer"
                onClick={() => {
                  haptics.impact('light')
                  setShowSubscriptionModal(true)
                }}
              >
                {isPremiumUser
                  ? (settings.language === 'ru' ? 'Тарифы' : 'Tariflar')
                  : tt('subscribe')}
              </Button>
            </div>

            {/* Phone */}
            <Item
              icon={Phone}
              label={tt('addPhone')}
              right={
                user?.phone
                  ? <span className="text-[12px] text-psuccess">{user.phone}</span>
                  : phoneLoading
                    ? <span aria-hidden="true" className="size-4 rounded-full border-2 border-pmuted border-t-transparent motion-safe:animate-spin" />
                    : <span className="text-[12px] text-pmuted">{tt('profileAddPhoneCta')}</span>
              }
              onPress={otpPhone ? undefined : () => setShowPhoneSheet(true)}
              disabled={phoneLoading || !!otpPhone}
            />

            {/* SMS OTP bosqichi */}
            {phoneError && <p className="px-4 pb-1 text-[12px] text-pdanger">{tt(phoneError)}</p>}
            {phoneNotice && <p className="px-4 pb-1 text-[12px] text-psuccess">{tt(phoneNotice)}</p>}
            {otpPhone && (
              <div className="px-4 pb-3 animate-premiumIn">
                <p className="mb-2 text-[12px] text-pmuted">
                  {tt('authSmsCodeSent')}: <span className="font-semibold text-pfg">{otpPhone}</span>
                </p>
                <div className="flex items-center gap-3">
                  <OTPInput
                    value={otpCode}
                    onChange={setOtpCode}
                    onComplete={onSubmitPhoneOtp}
                    disabled={otpBusy}
                    error={!!otpErrorKey}
                  />
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={otpBusy}
                    disabled={otpCode.length !== 6}
                    onClick={() => onSubmitPhoneOtp(otpCode)}
                  >
                    {tt('authLinkPhoneConfirm')}
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon-sm"
                    aria-label={tt('backWord')}
                    disabled={otpBusy}
                    onClick={() => { cancelPhoneOtp(); setOtpCode(''); setOtpErrorKey(null) }}
                  >
                    <X strokeWidth={1.75} />
                  </Button>
                  {otpErrorKey && <span className="text-[12px] text-pdanger">{tt(otpErrorKey)}</span>}
                </div>
              </div>
            )}

            {/* Yopiq guruh */}
            <Item
              icon={Lock}
              label={tt('closedGroup')}
              right={
                <span className={`text-[12px] ${tariff === 'premium' ? 'font-medium text-psuccess' : 'text-pmuted'}`}>
                  {tariff === 'premium' ? tt('openWord') : tt('joinWord')}
                </span>
              }
              onPress={() => setShowGroupSheet(true)}
            />
          </Section>

          {/* ── HISOBNI BOG'LASH (multi-provider auth + logout) ── */}
          <LinkAccountSection />

          {/* ── ADMIN (faqat is_admin foydalanuvchilariga ko'rinadi) ── */}
          {user?.isAdmin && (
            <Section title="Admin">
              <Item
                icon={Pencil}
                label="Savollar boshqaruvi"
                right={<ChevronRight size={16} strokeWidth={1.75} className="text-psubtle" />}
                onPress={() => {
                  navigate('/admin')
                }}
              />
            </Section>
          )}

          {/* ── UMUMIY ── */}
          <Section title={tt('generalSection')}>
            {/* Do'kon (#40) — coin balansi + do'kon sahifasiga o'tish */}
            <Item
              icon={ShoppingBag}
              label={tt('shopMenuItem')}
              right={
                <span className="flex items-center gap-1.5 text-[13px] font-semibold tabular-nums text-pgold">
                  <CoinIcon size={15} />
                  {coins}
                  <ChevronRight size={16} strokeWidth={1.75} className="text-psubtle" />
                </span>
              }
              onPress={() => {
                navigate('/shop')
              }}
            />

            <Item icon={Globe} label={tt('langLabel')}
              right={<span className="text-[12px] text-pmuted">{settings.language === 'ru' ? 'Русский' : "O'zbekcha"}</span>}
              onPress={() => setShowLangPicker(true)} />

            <Item
              icon={Award}
              label={tt('certOfficialTitle')}
              right={<span className="text-[12px] text-pmuted">{tt('certSampleBadge')}</span>}
              onPress={() => setShowCertModal(true)}
            />

            <Item
              icon={Ticket}
              label={tt('promoCodeTitle')}
              right={<ChevronRight size={16} strokeWidth={1.75} className="text-psubtle" />}
              onPress={() => setShowPromoModal(true)}
            />

            <Item
              icon={Star}
              label={tt('reviewsTitle')}
              right={<ChevronRight size={16} strokeWidth={1.75} className="text-psubtle" />}
              onPress={() => {
                navigate('/sharhlar')
              }}
            />

            <Item icon={CreditCard} label={tt('payHistory')}
              onPress={() => setShowPayHistory(true)} />

            <Item icon={RotateCcw} label={tt('resetProgress')}
              onPress={handleReset} />

            {user?.id && user.id !== '0' && (
              <Item
                icon={Trash2}
                label={tt('deleteAccount')}
                onPress={() => {
                  setDeleteError(null)
                  setShowDeleteModal(true)
                }}
              />
            )}

            <Item icon={SlidersHorizontal} label={tt('appearanceTitle')}
              right={<span className="text-[12px] text-pmuted flex items-center gap-1">{settings.theme === 'dark' ? (settings.language === 'ru' ? 'Тёмная' : 'Dark') : (settings.language === 'ru' ? 'Светлая' : 'Light')} <ChevronRight size={13} /></span>}
              onPress={() => setShowAppearance(true)} />

            {syncPending > 0 && (
              <Item
                icon={CloudUpload}
                label={`${tt('syncPending')}: ${syncPending}`}
                right={<span className="text-[11px] text-pmuted">{tt('syncPendingDesc')}</span>}
                onPress={() => { if (user?.id) void flushOutbox(user.id) }}
              />
            )}
          </Section>

          {/* ── YORDAM ── */}
          <Section title={tt('helpSection')}>
            <Item icon={MessageCircle} label={tt('contactUs')}
              onPress={() => openTelegramLink(BOT_URL)} />
            <Item icon={Radio}      label={tt('tgChannel')}
              onPress={() => openTelegramLink(BOT_URL)} />
            <Item icon={Star}      label={tt('rateApp')}
              onPress={() => openTelegramLink(BOT_URL)} />

            {/* Referal: do'st taklif qilish */}
            <div className="px-4 py-3.5 flex items-center gap-3.5">
              <Share2 size={20} strokeWidth={1.75} className="shrink-0 text-pmuted" />
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold text-pfg">{tt('refTitle')}</p>
                <p className="mt-0.5 text-[10.5px] leading-snug text-pmuted">{tt('refDesc')}</p>
                {refStats && refStats.invited > 0 && (
                  <p className="mt-1 text-[10.5px] font-semibold leading-snug text-pprimary">
                    {refStats.rewarded} {tt('refStatFriends')} · +{refStats.rewarded * refStats.rewardDays} {tt('refStatDays')}
                    {refStats.pending > 0 ? ` · ${refStats.pending} ${tt('refStatPending')}` : ''}
                  </p>
                )}
              </div>
              <Button
                size="sm"
                variant="secondary"
                className="flex-shrink-0 font-bold tracking-tight text-[12.5px] px-3.5 py-1.5 shadow-sm active:scale-95 transition-transform cursor-pointer"
                onClick={() => {
                  if (!user) return
                  shareUrl(`${BOT_URL}?start=ref_${user.id}`, tt('refShareText'))
                }}
              >
                {tt('refBtn')}
              </Button>
            </div>

            <Item icon={Download}   label={tt('installApp')}
              onPress={() => showToast(promptAddToHomeScreen()
                ? tt('installAppPrompt')
                : tt('installAppUnsupported'))} />

            <Item icon={ShieldCheck} label={tt('privacyPolicy')}
              onPress={() => openExternalLink(PRIVACY_URL)} />
          </Section>
        </>
      ) : (
        <>
          {/* ── Profil Hero: Dinamik Rangli Suzuvchi Aurora + Nozik LED Nuqta-Matritsa Avatar ── */}
          <div
            data-static={settings.noAnimation ? 'true' : undefined}
            className="profile-red-hero relative overflow-hidden bg-pcanvas -mt-[var(--safe-top-body,0px)] pt-[calc(var(--safe-top,0px)+32px)] pb-5 mb-2 lg:mt-0 lg:pt-8 lg:rounded-t-2xl"
            style={{
              '--prof-aurora-dark': glowPalette.auroraDark,
              '--prof-aurora-light': glowPalette.auroraLight,
              '--prof-aurora-drift-dark': glowPalette.auroraDriftDark,
              '--prof-aurora-drift-light': glowPalette.auroraDriftLight,
            } as CSSProperties}
          >
            <div aria-hidden="true" className="profile-red-aurora pointer-events-none absolute -inset-6" />
            <div aria-hidden="true" className="profile-red-aurora-drift pointer-events-none absolute -inset-6" />
            <div aria-hidden="true" className="profile-red-fade pointer-events-none absolute inset-x-0 bottom-0 h-16" />

            {/* Tepa burchak tugmalari — avatar ustida suzuvchi (bo'sh header chizig'isiz) */}
            <header className="pointer-events-none absolute inset-x-4 top-[calc(var(--safe-top,0px)+10px)] lg:top-3 z-20 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  haptics.impact('light')
                  goBack(navigate)
                }}
                aria-label={tt('backWord')}
                className="profile-hero-btn pointer-events-auto inline-flex size-10 items-center justify-center rounded-full transition-transform active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary cursor-pointer touch-manipulation"
              >
                <ChevronLeft size={23} strokeWidth={2.3} />
              </button>
              <button
                type="button"
                onClick={() => {
                  haptics.impact('light')
                  setSearchParams({ view: 'settings' })
                }}
                className="profile-hero-btn pointer-events-auto inline-flex size-10 items-center justify-center rounded-full transition-transform active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pprimary cursor-pointer touch-manipulation"
                aria-label={settings.language === 'ru' ? 'Настройки' : 'Sozlamalar'}
              >
                <Settings size={20} strokeWidth={2} />
              </button>
            </header>

            {/* Markaziy Avatar + nozik LED halqa + ism */}
            <div className="relative z-10 mx-4 flex flex-col items-center text-center pt-5 pb-0.5">
              <div className="relative mb-6 flex items-center justify-center">
                <ProfileRedMatrixHalo glowId={glowPalette.id} />
                <div className="relative z-10">
                  <Avatar
                    name={name}
                    photoUrl={avatarSrcFor(user) ?? undefined}
                    size="lg"
                    glowPalette={glowPalette}
                    onEditPhoto={() => setShowPhotoEdit(true)}
                  />
                </div>
              </div>

              {/* Ism va o'ngga strelka */}
              <button
                type="button"
                onClick={() => {
                  haptics.impact('light')
                  setSearchParams({ view: 'details' })
                }}
                className="group inline-flex items-center justify-center gap-1.5 active:opacity-75 transition-opacity"
                aria-label={tt('editProfile')}
              >
                <h1 className="font-display text-[23px] font-extrabold tracking-tight text-pfg group-hover:text-pprimary transition-colors">
                  {name}
                </h1>
                <ChevronRight size={18} className="text-pmuted group-hover:text-pfg transition-colors" strokeWidth={2.4} />
              </button>
            </div>
          </div>

      {/* ── Max Streak & Lifetime XP Kartalari (Brilliant 1:1 Oq Karta Uslubi) ── */}
      <div className="mx-4 mb-3 grid grid-cols-2 gap-2.5">
        {/* Max streak */}
        <div
          onClick={() => {
            haptics.impact('light')
            navigate('/streak')
          }}
          className="cursor-pointer rounded-3xl bg-pcard border-2 border-plineStrong p-4 transition-[transform,background-color] duration-150 active:scale-[0.98] select-none shadow-xs hover:border-plineStrong"
        >
          <div className="flex items-center gap-2">
            <span className="font-display text-[26px] font-extrabold leading-none tracking-tight text-pfg tabular-nums">
              {maxStreak}
            </span>
            <BrilliantStreakIcon className="size-6 shrink-0 text-[#A8D31D]" />
          </div>
          <p className="mt-2 text-[12.5px] font-medium text-pmuted">
            {settings.language === 'ru' ? 'Макс. серия' : 'Maksimal seriya'}
          </p>
        </div>

        {/* Lifetime XP */}
        <div
          onClick={() => {
            haptics.impact('light')
            navigate('/statistika')
          }}
          className="cursor-pointer rounded-3xl bg-pcard border-2 border-plineStrong p-4 transition-[transform,background-color] duration-150 active:scale-[0.98] select-none shadow-xs hover:border-plineStrong"
        >
          <div className="flex items-center gap-2">
            <span className="font-display text-[26px] font-extrabold leading-none tracking-tight text-pfg tabular-nums">
              {xp?.toLocaleString() || 0}
            </span>
            <BrilliantXpIcon className="size-6 shrink-0 text-[#00A86B]" />
          </div>
          <p className="mt-2 text-[12.5px] font-medium text-pmuted">
            {settings.language === 'ru' ? 'Всего XP' : 'Umumiy XP'}
          </p>
        </div>
      </div>

      {/* ── REYTING / LIGA KARTASI (Brilliant uslubida) ── */}
      <LeagueLeaderboardCard />

      {/* ── NISHONLAR (MARRALAR) ── */}
      <MilestonesPreviewSection
        stats={achStats}
        tt={tt}
        onOpenAll={handleOpenAchievements}
      />
        </>
      )}

      {/* ── Modals & Sheets ── */}
      {/* Achievements Fullscreen Modal with Tabs */}
      {showAchievementsModal && achStats && (
        <AchievementsScreen
          stats={achStats}
          tt={tt}
          initialTab={achievementsInitialTab}
          onClose={() => setShowAchievementsModal(false)}
        />
      )}

      {/* Name edit sheet */}
      {showNameEdit && (
        <NameEditSheet
          current={name}
          onClose={() => setShowNameEdit(false)}
          onSave={(n) => { setDisplayName(n); showToast(tt('profileNameSaved')) }}
        />
      )}

      {/* Rasm tanlash — yashirin file input */}
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarFile} />

      {/* Photo edit sheet */}
      {showPhotoEdit && (
        <PhotoEditSheet
          hasCustom={!!customAvatar}
          busy={avatarBusy}
          onClose={() => setShowPhotoEdit(false)}
          onPick={() => fileRef.current?.click()}
          onRemove={() => void removeAvatar()}
        />
      )}

      {/* Telefon qo'shish/o'zgartirish */}
      {showPhoneSheet && (
        <PhoneEditSheet
          currentPhone={user?.phone ?? null}
          busy={phoneLoading}
          onClose={() => setShowPhoneSheet(false)}
          onTelegram={() => { setShowPhoneSheet(false); handleAddPhone() }}
          onSms={(p) => { setShowPhoneSheet(false); void startManualPhone(p) }}
        />
      )}

      {/* Ilova tili tanlash */}
      {showLangPicker && (
        <PickerSheet
          title={tt('langLabel')}
          titleIcon={<Globe size={18} />}
          value={settings.language}
          footnote={tt('languageFootnote')}
          options={[
            { value: 'uz', label: tt('uzLang'), leading: <UzFlag /> },
            { value: 'ru', label: tt('ruLang'), leading: <RuFlag /> },
          ]}
          onSelect={(v) => setLanguage(v as 'uz' | 'ru')}
          onClose={() => setShowLangPicker(false)}
        />
      )}

      {/* Tashqi ko'rinish (Appearance) — Apple 3-tab sheet */}
      {showAppearance && (
        <AppearanceModal onClose={() => setShowAppearance(false)} />
      )}

      {/* Promokod kiritish modali */}
      {showPromoModal && (
        <PromoCodeModal
          language={settings.language}
          onClose={() => setShowPromoModal(false)}
        />
      )}

      {/* Sertifikat NAMUNASI */}
      {showCertModal && (
        <CertificateModal
          sample
          score={38}
          total={40}
          percent={95}
          onClose={() => setShowCertModal(false)}
        />
      )}

      {/* To'lovlar tarixi sheet'i */}
      {showPayHistory && (
        <PaymentHistorySheet onClose={() => setShowPayHistory(false)} />
      )}

      {/* Yopiq guruh sheet'i */}
      {showGroupSheet && (
        <ClosedGroupSheet
          isSubscribed={tariff === 'premium'}
          onClose={() => setShowGroupSheet(false)}
          onGetPlan={(planKey) => {
            setShowGroupSheet(false)
            setSubInitialPlan(planKey)
            setShowSubscriptionModal(true)
          }}
        />
      )}

      {/* Obuna bo'lish modali */}
      {showSubscriptionModal && (
        <SubscriptionModal
          initialPlanKey={subInitialPlan}
          onClose={() => setShowSubscriptionModal(false)}
        />
      )}

      {/* Hisobni o'chirish tasdiqlash modali */}
      {showDeleteModal && (
        <ModalShell
          title={tt('deleteAccountTitle')}
          onClose={() => { if (!deleteBusy) setShowDeleteModal(false) }}
          labelId="delete-account-title"
          closeLabel={tt('cancel')}
        >
          <div className="px-5 pb-2 space-y-4">
            <p className="text-[13.5px] leading-relaxed text-pmuted">
              {tt('deleteAccountBody')}
            </p>
            {deleteError && (
              <p role="alert" className="rounded-xl bg-[rgb(var(--p-danger-rgb)/0.1)] px-3.5 py-2.5 text-[12.5px] font-semibold text-pdanger">
                {deleteError}
              </p>
            )}
            <div className="flex flex-col gap-2.5 pt-1">
              <Button
                type="button"
                variant="secondary"
                block
                size="lg"
                loading={deleteBusy}
                onClick={handleDeleteAccount}
              >
                {tt('deleteAccountConfirmBtn')}
              </Button>
              <Button
                type="button"
                variant="secondary"
                block
                size="default"
                disabled={deleteBusy}
                onClick={() => setShowDeleteModal(false)}
              >
                {tt('cancel')}
              </Button>
            </div>
          </div>
        </ModalShell>
      )}


    </div>
  )
}
