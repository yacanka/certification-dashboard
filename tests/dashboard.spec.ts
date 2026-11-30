import { expect, test } from '@playwright/test'
import { syntheticSnapshot } from './synthetic.ts'

const snapshotPath = '/certification-dashboard/data/certification-dashboard.json'

test('opens the published snapshot, switches projects and focuses on scoped data', async ({
  page
}) => {
  const errors: Error[] = []
  page.on('pageerror', (error) => errors.push(error))
  await page.route(snapshotPath, (route) => route.fulfill({ json: syntheticSnapshot() }))
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Certification Dashboard' })).toBeVisible()
  await expect(page.locator('time')).toHaveText('30.11.2026 04:30')
  await expect(page.getByLabel('Grafik kapsamı')).toHaveText('Tüm paneller · 5 belge')
  await expect(page.getByRole('img', { name: 'Burndown grafiği' })).toBeVisible()

  await page.getByRole('button', { name: 'Panel 01', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByLabel('Grafik kapsamı')).toHaveText('Panel 01 · 2 belge')
  await page.getByRole('button', { name: 'ATA bazlı' }).focus()
  await page.keyboard.press('Space')
  await expect(page.getByLabel('Grafik kapsamı')).toHaveText('Tüm paneller · 5 belge')
  await page.getByRole('button', { name: 'Panel 01 · ATA Grubu 01', exact: true }).click()
  await expect(page.getByLabel('Grafik kapsamı')).toHaveText('Panel 01 · ATA Grubu 01 · 2 belge')

  await page.getByRole('combobox', { name: 'Proje' }).selectOption({ label: 'Proje 02' })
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
  await expect(page.getByRole('img', { name: 'CAT dağılım grafiği' })).toBeVisible()
  await page.getByRole('button', { name: 'Panel 02', exact: true }).click()
  await expect(page.getByLabel('Grafik kapsamı')).toHaveText('Panel 02 · 3 belge')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})
