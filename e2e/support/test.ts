import { test as base, expect } from '@playwright/test'
import { createToken, MockApi } from './mock-api'

const TEN_YEARS = 10 * 365 * 24 * 3600

interface Fixtures {
  api: MockApi
  signedIn: void
  pageErrors: string[]
}

export const test = base.extend<Fixtures>({
  api: async ({ page }, use) => {
    const api = new MockApi()
    await api.install(page)
    await use(api)
  },
  signedIn: async ({ page, api: _api }, use) => {
    const token = createToken(TEN_YEARS)
    await page.addInitScript(accessToken => {
      if (sessionStorage.getItem('seeded')) return
      sessionStorage.setItem('seeded', '1')
      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', 'refresh-1')
      localStorage.setItem('user', JSON.stringify({ username: 'admin', fullName: 'Quản Trị' }))
    }, token)
    await use()
  },
  pageErrors: [async ({ page }, use) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await use(errors)
    expect(errors, 'uncaught errors on the page').toEqual([])
  }, { auto: true }]
})

export { createToken, expect }
