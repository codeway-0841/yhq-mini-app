import { useEffect, lazy, Suspense, useRef, useState } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import PageLoader from './shared/components/PageLoader'
import SplashScreen from './features/onboarding/SplashScreen'
import { t } from './shared/i18n'
import { closeMiniApp } from './platform/telegram'
import { useAppBootstrap } from './features/app/hooks/useAppBootstrap'
import ThemeEffect from './features/app/components/ThemeEffect'
import StreakSaveToast from './features/app/components/StreakSaveToast'
import ReviewPromptSheet from './shared/components/ReviewPromptSheet'
import ForceUpdateScreen from './features/app/components/ForceUpdateScreen'
import { MobileAppShell } from './features/app'
import AchievementCelebrationModal from './shared/components/AchievementCelebrationModal'
import AchievementDetailSheet from './shared/components/AchievementDetailSheet'
import { checkAppUpdate, useUpdateStore, type UpdateStatus, type AppVersionInfo } from './platform/version-check'
import { config } from './shared/config'
import { useAppStore } from './shared/store/useAppStore'
import { todayStr, useDailyStore } from './shared/store/useDailyStore'
import {
  getReturningAbsenceTier,
  markRuxShownToday,
  readRuxState,
  touchRuxActivity,
  type RuxAbsenceTier,
} from './features/onboarding'
import { canUseWebViewOnboarding } from './features/onboarding/bridge/BrilliantOnboardBridge'
import { BrilliantWebViewOnboarding } from './features/onboarding/bridge/BrilliantWebViewOnboarding'
import { isOriginalOnboardingRequested } from './features/onboarding/original/original-nux'
import { OriginalOnboarding } from './features/onboarding/original/OriginalOnboarding'

// Lazy-loaded pages — each becomes its own chunk (code splitting)
// Dashboard — 100% userlar ko'radigan yagona sahifa. Uning chunk'i splash
// KO'RINIB TURGANDA (init so'rovlariga parallel) yuklanadi, aks holda splash
// tugagach yana bitta round-trip + PageLoader miltillashi bo'lardi.
const dashboardChunk = () => import('./features/dashboard/Dashboard')
void dashboardChunk()
const Dashboard       = lazy(dashboardChunk)

// Har sahifa chunk'i NOMLANGAN loader orqali — boot'dan keyin idle prefetch
// (pastda) shu loader'larni qayta ishlatadi (import() modul keshi tufayli
// ikki marta yuklanmaydi — lazy bilan bir xil modul).
const testPageChunk        = () => import('./features/test/TestRoutePage')
const testlarChunk         = () => import('./features/testlar/TestlarPage')
const darslikChunk         = () => import('./features/lessons/Darslik')
const courseMapChunk       = () => import('./features/darslik-rustili/RussianCourseHome')
const literatureMapChunk   = () => import('./features/darslik-rusadabiyot/LiteratureCourseHome')
const biletlarChunk        = () => import('./features/tickets/Biletlar')
const belgilarChunk        = () => import('./features/signs/Belgilar')
const signsGameChunk       = () => import('./features/signs-game/SignsGamePage')
const profilChunk          = () => import('./features/profile/Profil')
const topicsChunk          = () => import('./features/topics/TopicsPage')
const octagonChunk         = () => import('./features/octagon/OctagonPage')
const royaleChunk          = () => import('./features/royale/BattleRoyalePage')
const adminChunk           = () => import('./features/admin/AdminPage')
const leaderboardChunk     = () => import('./features/leaderboard/LeaderboardPage')
const xatolarChunk         = () => import('./features/mistakes/XatolarPage')
const streakChunk          = () => import('./features/streak/StreakPage')
const premiumChunk         = () => import('./features/premium/PremiumPage')
const shopChunk            = () => import('./features/shop/ShopPage')
const statistikaChunk      = () => import('./features/stats/StatistikaPage')

const flashcardsChunk      = () => import('./features/flashcards/FlashcardsPage')
const searchChunk           = () => import('./features/search/SearchPage')
const aiTestHubChunk        = () => import('./features/ai-test/AiTestHub')
const aiTestSessionChunk    = () => import('./features/ai-test/AiTestSession')

const notFoundChunk        = () => import('./shared/components/NotFound')
// Onboarding — FAQAT birinchi kirishda ko'rinadi, lekin statik import bo'lgani
// uchun har bir userning entry bundle'ida yotardi.
const onboardingChunk      = () => import('./features/onboarding/Onboarding')
const returningUserChunk   = () => import('./features/onboarding/ReturningUserFlow')
// Auth (telefon+parol / TG Login Widget) — faqat initData'siz muhitda ko'rinadi
const loginChunk           = () => import('./features/auth/LoginPage')
const verifyEmailChunk     = () => import('./features/auth/pages/VerifyEmailPage')
const resetPasswordChunk   = () => import('./features/auth/pages/ResetPasswordPage')
const modesChunk           = () => import('./features/dashboard/ModesPage')
const libraryChunk         = () => import('./features/library/LibraryPage')
const libraryReaderChunk   = () => import('./features/library/LibraryReaderPage')

const liveListChunk        = () => import('./features/live/LivePages')
const coursesCatalogChunk  = () => import('./features/courses/CoursesCatalogPage')
const courseDetailChunk    = () => import('./features/courses/CourseDetailPage')
const courseLessonChunk    = () => import('./features/courses/CourseLessonPage')
const brilliantCatalogChunk = () => import('./features/courses/BrilliantCatalogPage')
const brilliantChapterChunk = () => import('./features/courses/BrilliantChapterPage')
const reviewsChunk         = () => import('./features/reviews/ReviewsPage')
const mascotStudioChunk = () => import('./features/mascot-studio/MascotStudioPage')
const riveMvpChunk         = () => import('./features/rive-mvp/BrilliantMvpPage')
const widgetsMvpChunk      = () => import('./features/widgets-mvp/WidgetsMvpPage')
const jumboqChunk          = () => import('./features/jumboq/JumboqPage')
const lessonTransitionHostChunk = () => import('./features/lessons/LessonTransitionHost')

const TestPage        = lazy(testPageChunk)
const TestlarPage     = lazy(testlarChunk)
const Darslik         = lazy(darslikChunk)
const CourseMapPage      = lazy(courseMapChunk)
const LiteratureCoursePage = lazy(literatureMapChunk)
const Biletlar        = lazy(biletlarChunk)
const Belgilar        = lazy(belgilarChunk)
const SignsGamePage   = lazy(signsGameChunk)
const Profil          = lazy(profilChunk)
const TopicsPage      = lazy(topicsChunk)
const OctagonPage    = lazy(octagonChunk)
const BattleRoyalePage = lazy(royaleChunk)
const AdminPage      = lazy(adminChunk)
const LessonTransitionHost = lazy(lessonTransitionHostChunk)
const LeaderboardPage = lazy(leaderboardChunk)
const XatolarPage     = lazy(xatolarChunk)
const StreakPage      = lazy(streakChunk)
const PremiumPage     = lazy(premiumChunk)
const ShopPage        = lazy(shopChunk)
const StatistikaPage  = lazy(statistikaChunk)

const FlashcardsPage  = lazy(flashcardsChunk)
const SearchPage      = lazy(searchChunk)
const AiTestHub       = lazy(aiTestHubChunk)
const AiTestSession   = lazy(aiTestSessionChunk)
const NotFound        = lazy(notFoundChunk)
const Onboarding      = lazy(onboardingChunk)
const ReturningUserFlow = lazy(returningUserChunk)
const LoginPage       = lazy(loginChunk)
const VerifyEmailPage = lazy(verifyEmailChunk)
const ResetPasswordPage = lazy(resetPasswordChunk)
const ModesPage        = lazy(modesChunk)
const LibraryPage      = lazy(libraryChunk)
const LibraryReaderPage = lazy(libraryReaderChunk)

const LiveListPage     = lazy(async () => ({ default: (await liveListChunk()).default }))
const LiveRoomPage     = lazy(async () => ({ default: (await liveListChunk()).LiveRoomRoute }))
const CoursesCatalogPage = lazy(coursesCatalogChunk)
const CourseDetailPage   = lazy(courseDetailChunk)
const CourseLessonPage   = lazy(courseLessonChunk)
const BrilliantCatalogPage = lazy(brilliantCatalogChunk)
const BrilliantChapterPage = lazy(brilliantChapterChunk)
const ReviewsPage      = lazy(reviewsChunk)
const MascotStudioPage = lazy(mascotStudioChunk)
const BrilliantMvpPage    = lazy(riveMvpChunk)
const WidgetsMvpPage      = lazy(widgetsMvpChunk)
const JumboqPage          = lazy(jumboqChunk)

// NAVIGATSIYA "FLASH" FIX (2026-09-01): react-router v7 joylashuv
// yangilanishini React.startTransition ichida bajaradi — lazy chunk hali
// yuklanmagan bo'lsa Suspense fallback (PageLoader) EMAS, ESKI sahifa
// (Dashboard) chunk kelguncha ekranda qolib ketardi. Boot tugagach
// IDLE vaqtda barcha sahifa chunk'larini oldindan yuklab qo'yamiz.
const CORE_PREFETCH_COUNT = 6
const PREFETCH_BATCH_SIZE = 6

const routeChunkPrefetchers = [
  // 1-to'lqin (Core tab-root va birlamchi oqimlar — Data Saver / 2G da faqat shular tortiladi):
  testlarChunk, octagonChunk, modesChunk, testPageChunk, profilChunk, biletlarChunk,
  // 2-to'lqin (Asosiy ta'lim va iqtisodiyot sahifalari):
  topicsChunk, darslikChunk, coursesCatalogChunk, courseDetailChunk, courseLessonChunk, brilliantCatalogChunk, brilliantChapterChunk, lessonTransitionHostChunk, xatolarChunk, belgilarChunk, shopChunk, premiumChunk, royaleChunk,
  streakChunk, leaderboardChunk, statistikaChunk, flashcardsChunk,
  searchChunk, signsGameChunk, courseMapChunk, literatureMapChunk, libraryChunk, libraryReaderChunk,
  reviewsChunk,
  // 3-to'lqin (Og'ir AI/Studio vositalar va kam kiriladigan auth/admin sahifalar):
  aiTestHubChunk, aiTestSessionChunk,
  liveListChunk, mascotStudioChunk, riveMvpChunk, widgetsMvpChunk, jumboqChunk, notFoundChunk, onboardingChunk, returningUserChunk, loginChunk,
  verifyEmailChunk, resetPasswordChunk, adminChunk,
]

function isConstrainedConnection(): boolean {
  if (typeof navigator === 'undefined') return false
  const conn = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string }
  }).connection
  if (!conn) return false
  return Boolean(conn.saveData || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g')
}

function prefetchRouteChunks() {
  const constrained = isConstrainedConnection()
  const queue = constrained
    ? routeChunkPrefetchers.slice(0, CORE_PREFETCH_COUNT)
    : routeChunkPrefetchers

  let index = 0
  const loadNextBatch = () => {
    const batch = queue.slice(index, index + PREFETCH_BATCH_SIZE)
    index += PREFETCH_BATCH_SIZE
    for (const load of batch) void load()

    if (index < queue.length) {
      if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(loadNextBatch, { timeout: 2500 })
      } else {
        setTimeout(loadNextBatch, 180)
      }
    } else if (!constrained) {
      // Achievement badge'lar asosiy sahifa chunk'laridan SO'NG keshga olinadi —
      // Profil'ga birinchi kirishda rasmlar bir zumda chiqadi va JS yuklanishiga xalaqit bermaydi.
      void import('./shared/lib/badge-preload').then((m) => m.preloadAchievementImages())
      void import('./shared/lib/rive-preload').then((m) => m.preloadSecondaryRiveAssets())
    }
  }

  loadNextBatch()
}


export default function App() {
  const {
    initialized,
    initDataDead,
    isAuthed,
    lang,
  } = useAppBootstrap()

  // LAUNCH ANIMATSIYASI KO'RINISHI VA SILLIQ CHIQISH (pirpirashsiz in-place cross-fade)
  const isSplashPreview = typeof window !== 'undefined'
    && (new URLSearchParams(window.location.search).has('splash') || window.location.hash.includes('splash'))

  useEffect(() => {
    if (!initialized) return
    if (typeof window !== 'undefined' && typeof (window as any).__kivviSplashReady === 'function') {
      ;(window as any).__kivviSplashReady()
    }
  }, [initialized])

  // WebView onboarding xato bersa, standart React onboarding'ga tushish uchun
  const [webViewFallback, setWebViewFallback] = useState(false)

  // Onboarding faqat birinchi kirishda ko'rsatiladi
  const [onboarded, setOnboarded] = useState(() => {
    try {
      if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('previewOnboarding')) {
        return false
      }
      return localStorage.getItem('yhq-onboarded') === '1'
    } catch { return true }
  })

  // APK majburiy yangilash tekshiruvi — native APK'da boot'da chaqiriladi.
  // Telegram/brauzer'da updateStatus null qoladi (tekshiruv o'tkazib yuboriladi).
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus | null>(null)
  const [updateInfo, setUpdateInfo] = useState<AppVersionInfo | null>(null)
  const [currentVersion, setCurrentVersion] = useState('')

  useEffect(() => {
    // Lokal tekshirish uchun: ?previewUpdate=soft yoki ?previewUpdate=force
    const preview = new URLSearchParams(window.location.search).get('previewUpdate')
    if (preview === 'force' || preview === 'soft') {
      const data = {
        status: preview as UpdateStatus,
        info: {
          minVersion: '1.1.0',
          latestVersion: '1.2.0',
          updateUrl: 'https://play.google.com/store/apps/details?id=uz.kivvi.app',
        },
        currentVersion: '1.0.3',
      }
      setUpdateStatus(data.status)
      setUpdateInfo(data.info)
      setCurrentVersion(data.currentVersion)
      useUpdateStore.getState().setUpdate(data)
      return
    }

    checkAppUpdate(config.apiBaseUrl).then((result) => {
      if (result) {
        setUpdateStatus(result.status)
        setUpdateInfo(result.info)
        setCurrentVersion(result.currentVersion)
        useUpdateStore.getState().setUpdate(result)
      }
    }).catch(() => {}) // xato bo'lsa xavfsiz skip
  }, [])

  // Splash yopilgach — sahifa chunk'larini IDLE vaqtda prefetch.
  // Boot kritik yo'lidan tashqarida: faqat idle callback yoki kichik timeout.
  useEffect(() => {
    if (!initialized) return
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(prefetchRouteChunks, { timeout: 4000 })
      return () => window.cancelIdleCallback(id)
    }
    const t = setTimeout(prefetchRouteChunks, 1000)
    return () => clearTimeout(t)
  }, [initialized])

  const finishOnboarding = () => {
    try { localStorage.setItem('yhq-onboarded', '1') } catch { /* ignore */ }
    setOnboarded(true)
  }

  // Email verification/reset URLs normalization (hash routing redirection in useEffect)
  useEffect(() => {
    const p = window.location.pathname
    const h = window.location.hash
    const s = window.location.search
    if (p.startsWith('/verify-email') && !h.startsWith('#/verify-email')) {
      const token = new URLSearchParams(s).get('token')
      if (token && !h.includes('token=')) {
        window.location.hash = `#/verify-email?token=${encodeURIComponent(token)}`
      }
    } else if (p.startsWith('/reset-password') && !h.startsWith('#/reset-password')) {
      const token = new URLSearchParams(s).get('token')
      if (token && !h.includes('token=')) {
        window.location.hash = `#/reset-password?token=${encodeURIComponent(token)}`
      }
    }
  }, [])

  const [hash, setHash] = useState(() => (typeof window !== 'undefined' ? window.location.hash : ''))
  useEffect(() => {
    const onHash = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Qaytgan foydalanuvchi (RUX): 3+ kun ('short') yoki 7+ kun ('long') tanaffusdan
  // keyin qaytgan foydalanuvchiga kuniga bir marta Brilliant RUX ekrani chiqadi.
  const [ruxTier, setRuxTier] = useState<RuxAbsenceTier | null>(null)
  const ruxCheckedRef = useRef(false)
  useEffect(() => {
    if (!initialized || !isAuthed || !onboarded || ruxCheckedRef.current) return
    ruxCheckedRef.current = true
    const previewRux = typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('previewRux')
      : null
    if (previewRux === 'short' || previewRux === 'long') {
      setRuxTier(previewRux)
      return
    }
    const stored = readRuxState()
    const totalAnswered = useAppStore.getState().totalAnswered
    const lastExtendedDate = useDailyStore.getState().globalExtendedDate
    const today = todayStr()
    const tier = getReturningAbsenceTier({
      lastActiveAt: stored?.lastActiveAt ?? null,
      lastExtendedDate,
      lastShownDate: stored?.lastShownDate ?? null,
      today,
      totalAnswered,
    })
    if (tier) {
      markRuxShownToday(today)
      setRuxTier(tier)
    } else {
      touchRuxActivity()
    }
  }, [initialized, isAuthed, onboarded])

  // initData DEAD — reload Telegram'ni yangilamadi, yagona yechim: yopib-qayta ochish.
  // Bu ekran splash'dan ham OLDIN turadi (dead holatda boot'un davomi ma'nosiz).
  if (initDataDead) {
    return (
      <>
        <ThemeEffect />
        <div className="first-launch-screen bg-pcanvas text-pfg flex items-center justify-center overflow-y-auto overscroll-contain px-6 py-6">
          <div className="card-premium max-w-sm w-full text-center flex flex-col items-center gap-3">
            <div className="text-lg font-bold">{t(lang, 'sessionStaleTitle')}</div>
            <p className="text-sm text-pmuted leading-relaxed">{t(lang, 'sessionStaleBody')}</p>
            <button type="button" className="btn-premium w-full mt-1" onClick={() => closeMiniApp()}>
              {t(lang, 'sessionStaleClose')}
            </button>
          </div>
        </div>
      </>
    )
  }

  // APK versiyasi serverning minVersion'dan past — ilovani ishlatish MUMKIN EMAS.
  // Bu ekran splash/auth'dan OLDIN turadi (yangilanmagan app'da boot ma'nosiz).
  if (updateStatus === 'force' && updateInfo) {
    return (
      <>
        <ThemeEffect />
        <ForceUpdateScreen lang={lang} info={updateInfo} currentVersion={currentVersion} />
      </>
    )
  }



  // Email verification/reset pages — accessible without auth (user clicks link from email).
  // Links arrive as /#/verify-email?token=xxx or /verify-email?token=xxx
  const pathname = window.location.pathname
  const bypassLocalAuth =
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
    !new URLSearchParams(window.location.search).has('auth')

  let content: React.ReactNode
  if (pathname.startsWith('/verify-email') || hash.startsWith('#/verify-email')) {
    content = (
      <HashRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="*" element={<VerifyEmailPage />} />
          </Routes>
        </Suspense>
      </HashRouter>
    )
  } else if (pathname.startsWith('/reset-password') || hash.startsWith('#/reset-password')) {
    content = (
      <HashRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="*" element={<ResetPasswordPage />} />
          </Routes>
        </Suspense>
      </HashRouter>
    )
  } else if (pathname.startsWith('/maskotlar') || hash.startsWith('#/maskotlar')) {
    content = (
      <HashRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/maskotlar"   element={<MascotStudioPage />} />
            <Route path="/mvp"         element={<BrilliantMvpPage />} />
            <Route path="/rive-mvp"    element={<BrilliantMvpPage />} />
            <Route path="/widgets-mvp"      element={<WidgetsMvpPage />} />
            <Route path="/jumboq"           element={<JumboqPage />} />
            <Route path="*" element={<MascotStudioPage />} />
          </Routes>
        </Suspense>
      </HashRouter>
    )
  } else if (pathname.startsWith('/jumboq') || hash.startsWith('#/jumboq')) {
    content = (
      <HashRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/jumboq" element={<JumboqPage />} />
            <Route path="*" element={<JumboqPage />} />
          </Routes>
        </Suspense>
      </HashRouter>
    )
  } else if (
    pathname.startsWith('/rive-mvp') ||
    hash.startsWith('#/rive-mvp') ||
    pathname.startsWith('/mvp') ||
    hash.startsWith('#/mvp')
  ) {
    content = (
      <HashRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/mvp" element={<BrilliantMvpPage />} />
            <Route path="/rive-mvp" element={<BrilliantMvpPage />} />
            <Route path="/maskotlar" element={<MascotStudioPage />} />
            <Route path="*" element={<BrilliantMvpPage />} />
          </Routes>
        </Suspense>
      </HashRouter>
    )
  } else if (
    pathname.startsWith('/rux') ||
    hash.startsWith('#/rux')
  ) {
    const previewTier: RuxAbsenceTier = hash.includes('tier=short') ? 'short' : 'long'
    content = (
      <Suspense fallback={<PageLoader />}>
        <ReturningUserFlow
          tier={previewTier}
          preview
          onFinish={(dest) => {
            window.location.hash = dest === 'mistakes' ? '#/xatolar' : '#/rejimlar'
          }}
        />
      </Suspense>
    )
  } else if (ruxTier) {
    content = (
      <Suspense fallback={<PageLoader />}>
        <ReturningUserFlow
          tier={ruxTier}
          onFinish={(dest) => {
            setRuxTier(null)
            if (dest === 'mistakes') window.location.hash = '#/xatolar'
          }}
        />
      </Suspense>
    )
  } else if (
    pathname.startsWith('/onboarding') ||
    hash.startsWith('#/onboarding') ||
    (typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).has('onboarding'))
  ) {
    const exitOnboardingPreview = () => {
      if (window.location.hash.startsWith('#/onboarding')) {
        window.location.hash = '#/rejimlar'
      } else {
        finishOnboarding()
      }
    }
    content = (
      <Suspense fallback={<PageLoader />}>
        <Onboarding
          onDone={exitOnboardingPreview}
          onExitPreview={onboarded || isAuthed ? exitOnboardingPreview : undefined}
          authed={false}
        />
      </Suspense>
    )
  // IXTIYORIY: «Original 1:1 (English)» — 253 ta asl NUX matni + 9 savol sxemasi
  // (`?onboardMode=original` yoki VITE_ONBOARD_ORIGINAL=1). Standart o'zbekcha
  // onboarding o'zgarmaydi.
  } else if (!onboarded && isOriginalOnboardingRequested()) {
    content = <OriginalOnboarding onDone={finishOnboarding} />
  // IXTIYORIY: Brilliant Android 10.23.0 WebView + `brilliantBridge` rejimi
  // (`?onboardMode=webview` yoki VITE_ONBOARD_WEBVIEW=1, faqat nativ Capacitor).
  // Plugin bo'lmasa yoki xato bersa, standart React onboarding'ga qaytadi.
  } else if (
    !onboarded &&
    !webViewFallback &&
    canUseWebViewOnboarding() &&
    (bypassLocalAuth ||
      new URLSearchParams(window.location.search).has('previewOnboarding'))
  ) {
    content = (
      <BrilliantWebViewOnboarding
        onDone={finishOnboarding}
        onFallback={() => setWebViewFallback(true)}
      />
    )
  // ONBOARDING BIRINCHI (2026-10 oqim o'zgarishi): 3-qadam Telegram orqali
  // KIRISH. Shuning uchun auth'dan oldin ko'rsatiladi — login sahifasi faqat
  // onboarding tugagan, lekin sessiya yo'q holatda qoladi (fallback).
  } else if (
    (!bypassLocalAuth ||
      (typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).has('previewOnboarding'))) &&
    !onboarded
  ) {
    content = (
      <Suspense fallback={<PageLoader />}>
        <Onboarding onDone={finishOnboarding} authed={isAuthed} />
      </Suspense>
    )
  } else if (!bypassLocalAuth && !isAuthed) {
    content = (
      <Suspense fallback={<PageLoader />}>
        <LoginPage />
      </Suspense>
    )
  } else {
    content = (
      <HashRouter>
        <StreakSaveToast />
        <AchievementCelebrationModal />
        <AchievementDetailSheet />
        {/* Kontekstli sharh so'rovi — faqat boshqa modal yopilgach ko'rinadi */}
        <ReviewPromptSheet /><Suspense fallback={null}><LessonTransitionHost /></Suspense>
        <MobileAppShell>
          <Routes>
            <Route path="/"           element={<Dashboard />} />
            <Route path="/testlar"    element={<TestlarPage />} />
            <Route path="/test/yim"   element={<Navigate to="/testlar" replace />} />
            <Route path="/test/:id"   element={<TestPage />} />
            <Route path="/darslik"    element={<Darslik />} />
            <Route path="/darslik/rus-tili" element={<CourseMapPage />} />
            <Route path="/darslik/rus-adabiyot" element={<LiteratureCoursePage />} />
            <Route path="/darslik/literatura" element={<Navigate to="/darslik/rus-adabiyot" replace />} />
            <Route path="/darslik/xarita" element={<Navigate to="/darslik/rus-tili" replace />} />
            <Route path="/kutubxona"  element={<LibraryPage />} />
            <Route path="/kutubxona/kitob/:slug" element={<LibraryReaderPage />} />
            <Route path="/biletlar"   element={<Biletlar />} />
            <Route path="/belgilar"   element={<Belgilar />} />
            <Route path="/belgilar-oyini" element={<SignsGamePage />} />
            <Route path="/profil"     element={<Profil />} />
            <Route path="/mavzular"   element={<TopicsPage />} />
            <Route path="/octagon/:duelCode?" element={<OctagonPage />} />
            <Route path="/royale"     element={<BattleRoyalePage />} />
            <Route path="/reyting"    element={<LeaderboardPage />} />
            <Route path="/xatolar"    element={<XatolarPage />} />
            <Route path="/streak"     element={<StreakPage />} />
            <Route path="/rejimlar"   element={<ModesPage />} />
            <Route path="/premium"    element={<PremiumPage />} />
            <Route path="/shop"       element={<ShopPage />} />
            <Route path="/statistika" element={<StatistikaPage />} />

            <Route path="/flashcards" element={<FlashcardsPage />} />
            <Route path="/qidiruv"    element={<SearchPage />} />
            <Route path="/ai-test"    element={<AiTestHub />} />
            <Route path="/ai-test/:id" element={<AiTestSession />} />

            <Route path="/live" element={<LiveListPage />} />
            <Route path="/live/:id" element={<LiveRoomPage />} />
            <Route path="/kurslar" element={<CoursesCatalogPage />} />
            <Route path="/kurslar/:slug" element={<CourseDetailPage />} />
            <Route path="/kurslar/:slug/dars/:lessonId" element={<CourseLessonPage />} />
            <Route path="/brilliant" element={<BrilliantCatalogPage />} />
            <Route path="/brilliant/polygons" element={<BrilliantChapterPage />} />
            <Route path="/brilliant/:courseSlug" element={<BrilliantChapterPage />} />



            <Route path="/sharhlar"   element={<ReviewsPage />} />
            <Route path="/maskotlar"   element={<MascotStudioPage />} />
            <Route path="/mvp"         element={<BrilliantMvpPage />} />
            <Route path="/rive-mvp"    element={<BrilliantMvpPage />} />
            <Route path="/widgets-mvp"      element={<WidgetsMvpPage />} />
            <Route path="/jumboq"           element={<JumboqPage />} />
            <Route path="/admin"      element={<AdminPage />} />
            <Route path="*"           element={<NotFound />} />
          </Routes>
        </MobileAppShell>
      </HashRouter>
    )
  }

  const hasHtmlSplash = typeof document !== 'undefined' && Boolean(document.getElementById('kivvi-splash-screen'))
  if (isSplashPreview && !hasHtmlSplash) {
    return (
      <>
        <ThemeEffect />
        <SplashScreen />
      </>
    )
  }

  return (
    <>
      <ThemeEffect />
      {content}
      {!hasHtmlSplash && !initialized && (
        <SplashScreen />
      )}
    </>
  )
}
