import { test, expect } from '@playwright/test'
import { injectTelegramWebApp } from './helpers/telegram'

async function expectDocumentToFitViewport(page: import('@playwright/test').Page) {
  const dimensions = await page.evaluate(() => ({
    viewportHeight: document.documentElement.clientHeight,
    documentHeight: document.documentElement.scrollHeight,
    bodyHeight: document.body.scrollHeight,
  }))
  expect(dimensions.documentHeight).toBeLessThanOrEqual(dimensions.viewportHeight + 1)
  expect(dimensions.bodyHeight).toBeLessThanOrEqual(dimensions.viewportHeight + 1)
}

async function expectControlInViewport(control: import('@playwright/test').Locator) {
  const box = await control.boundingBox()
  expect(box).not.toBeNull()
  const viewport = control.page().viewportSize()
  expect(viewport).not.toBeNull()
  expect(box!.y).toBeGreaterThanOrEqual(0)
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewport!.height)
}

test.describe('Onboarding (Yangi Foydalanuvchi) E2E', () => {
  test.use({ viewport: { width: 360, height: 640 } })

  test.beforeEach(async ({ page }) => {
    await injectTelegramWebApp(page, {}, { onboarded: false })
  })

  test('kichik ekranda document scrollsiz onboarding oqimini yakunlaydi', async ({ page }) => {
    await page.goto('/app.html?previewOnboarding#/')
    const continueButton = page.getByRole('button', { name: /Davom etish/i })
    const learnerButton = page.getByRole('button', { name: /O‘quvchiman/i })
    await expect(learnerButton).toBeVisible()
    await expectDocumentToFitViewport(page)
    await expectControlInViewport(learnerButton)

    // Hero -> Welcome -> Subject
    await page.getByRole('button', { name: /O‘quvchiman/i }).click()
    await expect(page.getByText('Salom, men Koji!')).toBeVisible()
    await continueButton.click()

    await expect(page.getByText('Avval nimani o‘rganmoqchisiz?')).toBeVisible()
    await page.getByRole('radio', { name: /^Matematika$/i }).click()
    await continueButton.click()

    // Motivation -> 4 interstitials + educators (assert each screen to sync with 110ms step transition)
    await expect(page.getByText('O‘qishga sizni nima ruhlantiradi?')).toBeVisible()
    await page.getByRole('radio', { name: /Aql charxlash/i }).click()
    await continueButton.click()

    for (const heading of [
      /shaxsiy reja tuzaman/i,
      /qadam-baqadam tushuntiraman/i,
      /haqiqiy ta’lim faniga asoslangan/i,
      /Bo‘shliqlarni topib/i,
      /shunchaki so‘rang/i,
    ]) {
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
      await continueButton.click()
    }

    // Voice -> Age -> Level -> Goal
    await expect(page.getByText('Qanday ovozda gaplashay?')).toBeVisible()
    await page.getByRole('radio', { name: /Mayin/i }).click()
    await continueButton.click()

    await expect(page.getByLabel('Yoshingiz')).toBeVisible()
    await page.getByLabel('Yoshingiz').fill('15')
    await continueButton.click()

    await expect(page.getByText('Hozirgi matematika darajangiz qaysi?')).toBeVisible()
    await page.getByRole('radio', { name: /Funksiyalar va grafiklar/i }).click()
    await continueButton.click()

    await expect(page.getByText('Yana qaysi mavzu ustida birga ishlashimizni xohlaysiz?')).toBeVisible()
    await page.getByRole('button', { name: /Hozircha o‘tkazib yuborish/i }).click() // Goal skip
    await expect(page.getByText(/keyingi uchta misolni yecha olasizmi/i)).toBeVisible()
    await continueButton.click() // Diagnostic intro

    // 3 adaptive diagnostic questions (rungs 3 -> 4 -> 5 for Algebra + all "Ha")
    for (const question of [
      /Ikki nuqta orasidagi masofani topa olasizmi/i,
      /Nuqtalar orasidagi to‘g‘ri masofani topa olasizmi/i,
      /Bu funksiyaning aniqlanish sohasini topa olasizmi/i,
    ]) {
      await expect(page.getByRole('heading', { level: 1, name: question })).toBeVisible()
      await page.getByRole('radio', { name: /^Ha$/i }).click()
    }

    await expect(page.getByText('Yaxshi, javoblarni ko‘rib chiqay.')).toBeVisible()
    await expect(page.getByRole('button', { name: /Davom etish/i })).toHaveCount(0)
    await expect(page.getByText(/Javoblaringizga asosan/i)).toBeVisible()
    await continueButton.click()
    await expect(page.getByText('Siz uchun hamma narsa tayyor.')).toBeVisible()
    await continueButton.click()

    await expect(page.getByText('Kunlik o‘qish maqsadingiz qancha?')).toBeVisible()
    await page.getByRole('radio', { name: /20 daq/i }).click()
    await continueButton.click()
    await expect(page.getByText('O‘qish kuningizga qanday mos tushadi?')).toBeVisible()
    await page.getByRole('radio', { name: /Kechki odat/i }).click()
    await continueButton.click()

    // Authed Telegram WebApp finishes directly after the notification prompt.
    await expect(page.getByText('Eslatmalar bilan o‘qishda qoling')).toBeVisible()
    await expect(page.getByRole('button', { name: /Ovozni o‘chirish/i })).toBeVisible()
    await expectControlInViewport(page.getByRole('button', { name: /Keyinroq/i }))
    await page.getByRole('button', { name: /Keyinroq/i }).click()

    await expect(page.locator('main.first-launch-screen')).toHaveCount(0)
  })

  test('qisqa ota-ona tarmog‘i 7 ekranda yakunlanadi', async ({ page }) => {
    await page.goto('/app.html?previewOnboarding#/')
    const continueButton = page.getByRole('button', { name: /Davom etish/i })

    await page.getByRole('button', { name: /Ota-ona yoki ustozman/i }).click()
    await continueButton.click()
    await page.getByRole('radio', { name: /Ota-onaman/i }).click()
    await continueButton.click()
    await expect(page.getByText('To‘g‘ri joydasiz')).toBeVisible()
    await continueButton.click()
    await expect(page.getByText(/eng yaxshi vositalarni beradi/i)).toBeVisible()
    await continueButton.click()
    await expect(page.getByText('Keling, farzandingizni o‘qitishni boshlaymiz!')).toBeVisible()
    await expect(page.getByRole('progressbar')).toHaveCount(0)
    await continueButton.click()

    await expect(page.locator('main.first-launch-screen')).toHaveCount(0)
  })
})

test.describe('Login first-launch layout', () => {
  test.use({ viewport: { width: 360, height: 640 } })

  test.beforeEach(async ({ page }) => {
    await page.route('https://telegram.org/js/telegram-web-app.js', (route) =>
      route.fulfill({ status: 200, contentType: 'application/javascript', body: '' }),
    )
    await page.route(
      (url) => url.pathname.startsWith('/api/') && !url.pathname.includes('/src/'),
      async (route) => {
        const pathname = new URL(route.request().url()).pathname
        const body = pathname.includes('/questions') || pathname.includes('/topics') ? [] : { ok: true }
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) })
      },
    )
    await page.addInitScript(() => {
      localStorage.clear()
      localStorage.setItem('yhq-onboarded', '1')
      delete (window as { Telegram?: unknown }).Telegram
    })
  })

  test('kichik ekranda login document scroll yaratmaydi', async ({ page }) => {
    await page.goto('/app.html?auth#/')
    // Responsive split: sarlavha/matnnisbat mobil (lg:hidden) va desktop
    // (hidden lg:flex) variantlarda takrorlanadi — kichik viewport'da MOBIL
    // nusxa ko'rinadi (telegram-login-title faqat mobil h1'da, max-w-[320px]
    // faqat mobil sub'da, telegram-login-trust faqat mobil ishonch qatorida).
    await expect(page.locator('h1.telegram-login-title')).toBeVisible()
    await expect(page.locator('section p.max-w-\\[320px\\]')).toContainText(/Progressingiz xavfsiz saqlanishi uchun/i)
    await expect(page.locator('p.telegram-login-trust')).toContainText(/Xavfsiz kirish · parol talab qilinmaydi/i)
    await expect(page.getByRole('button', { name: /Telegram orqali kirish/i })).toBeVisible()
    await expectDocumentToFitViewport(page)
  })
})
