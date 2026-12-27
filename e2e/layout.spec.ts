import { expect, test } from './support/test'

test.beforeEach(({ signedIn: _ }) => {})

test('menu đánh dấu đúng mục khi mở trang con', async ({ page, api: _api }) => {
  await page.goto('/patient/cases/1')
  await expect(page.locator('.ant-menu-item-selected')).toHaveText('Danh sách ca bệnh')
})

test('ngôn ngữ đã chọn còn nguyên sau khi tải lại', async ({ page, api: _api }) => {
  await page.goto('/dashboard')
  await page.getByRole('button', { name: /VI/ }).click()
  await page.getByText('English').click()
  await expect(page.locator('h1')).toHaveText('Dashboard')
  await page.reload()
  await expect(page.locator('h1')).toHaveText('Dashboard')
})

test('chế độ tối đổi màu cả các thẻ và còn nguyên sau khi tải lại', async ({ page, api: _api }) => {
  await page.goto('/patient/cases')
  await page.locator('.anticon-bulb').click()
  await page.reload()
  const cell = page.locator('.ant-table-thead th').first()
  await expect(cell).toBeVisible()
  const channel = await cell.evaluate(node => Number(getComputedStyle(node).backgroundColor.match(/\d+/)![0]))
  expect(channel).toBeLessThan(80)
})

test('màn hình điện thoại không bị thanh bên che nội dung', async ({ page, api: _api }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/dashboard')
  const box = await page.locator('h1').boundingBox()
  expect(box!.x).toBeLessThan(60)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})

test('đường dẫn lạ hiện trang 404', async ({ page, api: _api }) => {
  await page.goto('/khong-ton-tai')
  await expect(page.getByText('Trang không tìm thấy')).toBeVisible()
  await page.getByRole('button', { name: 'Về trang chủ' }).click()
  await expect(page).toHaveURL(/\/dashboard$/)
})
