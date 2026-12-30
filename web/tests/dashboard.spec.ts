import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import { readFileSync, writeFileSync } from 'node:fs'

const file = pathToFileURL('dist/certification-dashboard.html')
for (const width of [1440, 390]) {
  test('offline dashboard at ' + width + 'px', async ({ page, context }, testInfo) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('request', (request) => {
      if (/^https?:/.test(request.url())) errors.push('Unexpected network request')
    })
    await context.setOffline(true)
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ colorScheme: width === 390 ? 'dark' : 'light' })
    if (width === 390) {
      const html = readFileSync(file, 'utf8')
      const macro = html.slice(html.indexOf('<iframe'), html.indexOf('</body>'))
      // Navigate to real host markup instead of sending a megabyte through page.evaluate.
      const host = testInfo.outputPath('macro-host.html')
      writeFileSync(
        host,
        '<style>body{margin:0}button{display:none}</style><div id="host">Confluence</div>' + macro
      )
      await page.goto(pathToFileURL(host).href)
      await expect(page.locator('#host')).toHaveText('Confluence')
    } else await page.goto(file.href)
    const app = page.frameLocator('iframe')
    await expect(app.locator('.project-artwork img')).toHaveJSProperty('naturalWidth', 1)
    await app.getByRole('button', { name: 'Other Projects' }).click()
    await expect(app.getByText('Example </script>', { exact: false })).toBeVisible()
    expect(await app.locator('body').evaluate(() => Reflect.has(window, 'injected'))).toBe(false)
    await expect(app.getByText('Güncellendi 30.11.2026 01:30:00')).toBeVisible()
    await app.getByText('Empty Project', { exact: true }).click()
    await expect(app.locator('.summary .metric strong').first()).toHaveText('0')
    await app.getByRole('button', { name: 'Proje seçimi' }).click()
    await app.getByRole('button', { name: 'Aviation Demo' }).click()
    await expect(app.locator('.summary .metric strong')).toHaveText(['6', '2', '0', '4', '4'])
    await expect(app.locator('canvas')).toHaveCount(3)
    await expect(app.getByText('TC · 18.11.2026')).toBeVisible()
    await expect(app.locator('a')).toHaveCount(0)
    await expect(app.getByText(/risk|executive summary|proje dokümanları/i)).toHaveCount(0)
    await app.getByRole('tab', { name: 'Actual', exact: true }).first().click()
    await expect(app.getByText('Not issued by MoC')).toHaveCount(0)
    await app.getByRole('tab', { name: 'All', exact: true }).first().click()
    await app.getByText('Flight Controls', { exact: true }).first().dblclick()
    await expect(app.locator('.summary .metric strong')).toHaveText(['3', '1', '0', '2', '2'])
    await app.getByText('Cover Page Number', { exact: true }).first().click()
    await expect(app.locator('.summary .metric strong').first()).toHaveText('6')
    await app.getByText('ATA based', { exact: true }).first().click()
    await app.locator('tr[aria-label*="27-00"]').press('Enter')
    await expect(app.locator('.summary .metric strong').first()).toHaveText('3')
    await app.getByRole('button', { name: 'Ayarlar' }).click()
    await app.getByRole('switch').first().click()
    await page.keyboard.press('Escape')
    await expect(app.locator('.slice-labels').first()).toBeVisible()
    await app.getByRole('button', { name: 'Burndown grafiğini büyüt' }).click()
    await expect(app.locator('.burndown-modal')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(app.locator('.burndown-modal')).toHaveCount(0)
    expect(
      await app.locator('body').evaluate(() => document.documentElement.scrollWidth <= innerWidth)
    ).toBe(true)
    if (width === 1440) {
      await app.getByRole('button', { name: 'Tüm grafikleri indir (PNG)' }).click()
      const download = page.waitForEvent('download', { timeout: 12000 })
      await app.getByRole('button', { name: /PNG indir/ }).click()
      const result = await download
      expect(result.suggestedFilename()).toBe('dashboard-charts.png')
      expect(readFileSync(await result.path()).readUInt32BE(16)).toBe(3720)
    }
    expect(errors).toEqual([])
  })
}
