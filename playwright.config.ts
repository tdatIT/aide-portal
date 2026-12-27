import { defineConfig, devices } from '@playwright/test'

const PORT = 4173

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx vite --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: false,
    // Unroutable hosts: a request that escapes the mock can never reach the live APIs.
    env: {
      VITE_USER_API_URL: 'http://user.api.test',
      VITE_PATIENT_API_URL: 'http://patient.api.test',
      VITE_EXAM_API_URL: 'http://exam.api.test',
      VITE_GOOGLE_CLIENT_ID: 'e2e-client-id'
    }
  }
})
