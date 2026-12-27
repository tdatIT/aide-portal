import { readFile } from 'node:fs/promises'
import { expect, test } from './support/test'

test.beforeEach(({ signedIn: _ }) => {})

const rows = (page: import('@playwright/test').Page) => page.locator('tbody tr.ant-table-row')

test('danh sách hiện điểm tổng và trạng thái', async ({ page, api: _api }) => {
  await page.goto('/exam/executions')
  await expect(rows(page)).toHaveCount(15)
  await expect(rows(page).first()).toContainText('60.00')
  await expect(rows(page).first()).toContainText('Hoàn thành')
})

test('chi tiết tải phản hồi AI từ API và lọc mã độc', async ({ page, api: _api }) => {
  await page.goto('/exam/executions')
  await rows(page).first().getByRole('button', { name: /Chi tiết/ }).click()
  const modal = page.getByRole('dialog')
  await expect(modal.getByText('Tổng điểm')).toBeVisible()
  await expect(modal.getByText('Giao tiếp tốt')).toBeVisible()
  await expect(modal.getByText('Lựa chọn phù hợp')).toBeVisible()
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => (window as any).__xss)).toBeUndefined()
})

test('danh sách rỗng (items null) không báo lỗi', async ({ page, api }) => {
  api.db.exams.length = 0
  await page.goto('/exam/executions')
  await expect(page.locator('.ant-empty').first()).toBeVisible()
  await expect(page.locator('.ant-message-error')).toHaveCount(0)
})

test('xuất Excel gồm toàn bộ bản ghi khớp bộ lọc', async ({ page, api: _api }) => {
  await page.goto('/exam/executions')
  await expect(rows(page)).toHaveCount(15)
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: /Xuất Excel/ }).click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/^exam-executions-.*\.xlsx$/)
  expect((await readFile(await file.path())).subarray(0, 2).toString()).toBe('PK')
  await expect(page.getByText(/Đã xuất thành công 32 bản ghi/)).toBeVisible()
})

test('lọc ngày bao gồm cả ngày kết thúc', async ({ page, api }) => {
  await page.goto('/exam/executions')
  await expect(rows(page)).toHaveCount(15)
  await page.getByPlaceholder('Từ ngày').click()
  await page.getByPlaceholder('Từ ngày').fill('20/12/2026')
  await page.keyboard.press('Enter')
  await page.getByPlaceholder('Đến ngày').fill('25/12/2026')
  await page.keyboard.press('Enter')
  await expect.poll(() => api.sent('GET', /exam-session$/).at(-1)?.query).toMatchObject({
    from_date: '2026-12-20', to_date: '2026-12-26'
  })
})
