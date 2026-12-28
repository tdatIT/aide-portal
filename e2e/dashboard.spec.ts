import { expect, test } from './support/test'

test.beforeEach(({ signedIn: _ }) => {})

test('hiện bốn số liệu và biểu đồ', async ({ page, api: _api }) => {
  await page.goto('/dashboard')
  const values = page.locator('.ant-statistic-content-value')
  await expect(values).toHaveText(['120', '4', '3', '7'])
  await expect(page.locator('canvas')).toBeVisible()
})

test('khoảng ngày thống kê đúng 7 ngày theo giờ Việt Nam', async ({ page, api }) => {
  await page.clock.setFixedTime(new Date('2026-12-27T20:00:00Z'))
  await page.goto('/dashboard')
  await expect.poll(() => api.sent('GET', /count-by-status/).length).toBe(1)
  expect(api.sent('GET', /count-by-status/)[0].query).toEqual({ from_date: '2026-12-22', to_date: '2026-12-28' })
})

test('không có dữ liệu thống kê (items null) thì trang không vỡ', async ({ page, api }) => {
  api.db.examStats = null
  await page.goto('/dashboard')
  await expect(page.locator('.ant-statistic-content-value').first()).toHaveText('120')
  await expect(page.getByText('Không có dữ liệu thống kê')).toBeVisible()
})

test('API số liệu lỗi thì chỉ báo một lần', async ({ page, api }) => {
  api.fail('GET', /stats\/all-user/)
  await page.goto('/dashboard')
  await expect(page.locator('.ant-message-error')).toHaveCount(1)
})

test('đang tải thì các thẻ giữ nguyên kích thước và vẫn hiện tiêu đề', async ({ page, api: _api }) => {
  let release = () => {}
  const released = new Promise<void>(resolve => (release = resolve))
  await page.route(/online-user|count-by-status/, async route => {
    await released
    await route.fallback()
  })
  await page.goto('/dashboard')
  await expect(page.locator('.ant-statistic-content-value').first()).toHaveText('120')
  const heights = () => page.locator('.surface-card').evaluateAll(cards => cards.map(card => Math.round(card.getBoundingClientRect().height)))
  const loading = await heights()
  await expect(page.getByText('Người dùng online')).toBeVisible()
  expect(new Set(loading.slice(0, 4)).size).toBe(1)

  release()
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.locator('.ant-statistic-content-value')).toHaveText(['120', '4', '3', '7'])
  expect(await heights()).toEqual(loading)
})
