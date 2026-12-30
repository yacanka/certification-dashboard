import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  workers: 1,
  reporter: 'list',
  use: {
    browserName: 'chromium',
    channel: process.env.DASHBOARD_BROWSER_CHANNEL,
    actionTimeout: 5000
  }
})
