import { expect, test } from '@playwright/test'
import { syntheticSnapshot } from './synthetic.ts'

const snapshotPath = '/certification-dashboard/data/certification-dashboard.json'

test('opens the published snapshot, switches projects and focuses on scoped data', async ({
  page
}) => {
  const errors: Error[] = []
  page.on('pageerror', (error) => errors.push(error))
  const snapshot = syntheticSnapshot()
  Object.assign(snapshot.projects[0], { display_name: 'Proje İspanya' })
  await page.route(snapshotPath, (route) => route.fulfill({ json: snapshot }))
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Certification Dashboard' })).toBeVisible()
  await expect(page.locator('time')).toHaveText('30.11.2026 04:30')
  const first = page.getByRole('link', { name: 'Proje İspanya', exact: true })
  await expect(first).toHaveAttribute('href', '#project-01')
  await expect(page.locator('.project-card')).toHaveCount(2)
  await expect
    .poll(() => first.locator('img').evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0)
  const artwork = await first.locator('img').getAttribute('src')
  await expect(page.getByRole('link', { name: 'Proje 02' }).locator('img')).toHaveAttribute(
    'src',
    artwork!
  )
  await first.press('Enter')
  await expect(
    page.getByRole('heading', { name: 'Proje İspanya · Certification Dashboard' })
  ).toBeFocused()
  await expect(page.getByLabel('Grafik kapsamı')).toHaveText('Tüm paneller · 5 belge')
  await expect(page.getByRole('img', { name: 'Burndown grafiği' })).toBeVisible()
  await expect(page.locator('.chart-section + .breakdown')).toBeVisible()

  await page.getByRole('button', { name: 'Panel 01', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Grafik kapsamı')).toHaveText('Panel 01 · 2 belge')
  await page.getByRole('button', { name: 'ATA bazlı' }).focus()
  await page.keyboard.press('Space')
  await expect(page.getByLabel('Grafik kapsamı')).toHaveText('Tüm paneller · 5 belge')
  await page.getByRole('button', { name: 'Panel 01 · ATA Grubu 01', exact: true }).click()
  await expect(page.getByLabel('Grafik kapsamı')).toHaveText('Panel 01 · ATA Grubu 01 · 2 belge')

  await page.getByRole('link', { name: 'Proje seçimi' }).click()
  await expect(first).toBeFocused()
  await page.getByRole('link', { name: 'Proje 02' }).click()
  await expect(page.getByLabel('Grafik kapsamı')).toHaveText('Tüm paneller · 1 belge')
  await expect(page.getByRole('button', { name: 'Atanmamış', exact: true })).toBeVisible()
  expect(errors).toEqual([])
})

test('shows a missing snapshot and can retry a failed load', async ({ page }) => {
  await page.route(snapshotPath, (route) => route.fulfill({ status: 404 }))
  await page.goto('./')
  await expect(page.getByText('Henüz yayımlanmış bir dashboard verisi yok.')).toBeVisible()

  await page.unroute(snapshotPath)
  await page.route(snapshotPath, (route) => route.fulfill({ status: 503 }))
  await page.reload()
  await expect(page.getByText('Dashboard verisi yüklenemedi.')).toBeVisible()

  await page.unroute(snapshotPath)
  await page.route(snapshotPath, (route) => route.fulfill({ json: syntheticSnapshot() }))
  await page.getByRole('button', { name: 'Tekrar dene' }).click()
  await page.getByRole('link', { name: 'Proje 01' }).click()
  await expect(page.getByLabel('Grafik kapsamı')).toHaveText('Tüm paneller · 5 belge')
})

test('rejects malformed data and unsupported versions', async ({ page }) => {
  await page.route(snapshotPath, (route) =>
    route.fulfill({ body: '{', contentType: 'application/json' })
  )
  await page.goto('./')
  await expect(page.getByText('Yayımlanan dashboard dosyası geçersiz.')).toBeVisible()

  await page.unroute(snapshotPath)
  await page.route(snapshotPath, (route) =>
    route.fulfill({
      json: { ...syntheticSnapshot(), schema_version: 42 }
    })
  )
  await page.reload()
  await expect(page.getByText('Bu dashboard dosyasının sürümü desteklenmiyor.')).toBeVisible()
})

test('preserves the layout and panel interaction in mobile dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.route(snapshotPath, (route) => route.fulfill({ json: syntheticSnapshot() }))
  await page.goto('./')
  await expect(page.locator('.site')).toHaveCSS('color-scheme', 'dark')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.getByRole('link', { name: 'Proje 01' }).click()
  await expect(page.getByRole('img', { name: 'CAT dağılım grafiği' })).toBeVisible()
  await expect(page.locator('.chart-section + .breakdown')).toBeVisible()
  await page.getByRole('button', { name: 'Panel 02', exact: true }).click()
  await expect(page.getByLabel('Grafik kapsamı')).toHaveText('Panel 02 · 3 belge')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})
