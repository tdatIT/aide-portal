import { expect, test } from './support/test'

test.beforeEach(({ signedIn: _, api }) => {
  api.db.exams.forEach((exam, index) => {
    exam.sessId = `1949431646327${411000 + index}`
    exam.username = `nguyenvan.anh${index}@student.example.test`
  })
})

const TABLE_PAGES = ['/patient/cases', '/patient/categories', '/exam/executions', '/user/list']

for (const width of [992, 1024, 1200, 1280, 1366, 1440, 1536, 1920, 2560]) {
  test(`màn hình ${width}px thấy đủ cột, không phải cuộn ngang`, async ({ page }) => {
    // Classic Windows scrollbars take 17px that headless Chromium does not reserve.
    await page.addInitScript(() => {
      addEventListener('DOMContentLoaded', () => (document.documentElement.style.paddingRight = '17px'))
    })
    await page.setViewportSize({ width, height: 800 })
    for (const path of TABLE_PAGES) {
      await page.goto(path)
      await expect(page.locator('tbody tr.ant-table-row').first()).toBeVisible()
      const overflows = await page.locator('.ant-table-content').evaluateAll(tables =>
        tables.map(table => table.scrollWidth - table.clientWidth)
      )
      expect(Math.max(...overflows), path).toBeLessThanOrEqual(0)
    }
  })
}

test('cột hành động chỉ hiện icon trên màn hình nhỏ và hiện chữ khi đủ rộng', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/patient/cases')
  const detail = page.getByRole('button', { name: 'Xem chi tiết' }).first()
  await expect(detail).toHaveText('')
  await expect(detail).toHaveAttribute('title', 'Xem chi tiết')

  await page.setViewportSize({ width: 1440, height: 800 })
  await expect(detail).toHaveText('Xem chi tiết')
})

test('cỡ chữ đổi theo bề rộng màn hình', async ({ page }) => {
  await page.goto('/user/list')
  const cell = page.locator('tbody tr.ant-table-row td').first()
  for (const [width, size] of [[1024, '12px'], [1280, '13px'], [1920, '14px'], [2560, '16px']] as const) {
    await page.setViewportSize({ width, height: 800 })
    await expect(cell).toHaveCSS('font-size', size)
  }
})

test('chế độ tối: trình soạn thảo, trang lỗi và chữ đen dán từ Word đều đọc được', async ({ page, api }) => {
  api.db.detail.instruction = '<p><span style="color: rgb(0, 0, 0);">Dán từ Word</span></p>'
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'))
  await page.goto('/patient/cases/1')
  await expect(page.getByText('Dán từ Word')).toHaveCSS('color', 'rgba(255, 255, 255, 0.85)')
  await page.goto('/patient/cases/1/edit')
  await expect(page.locator('.ql-toolbar')).toHaveCSS('background-color', 'rgb(31, 31, 31)')
  await page.goto('/403')
  await expect(page.locator('.error-page')).toHaveCSS('background-image', 'none')
})

test('nhãn menu bên trái không bị cắt', async ({ page }) => {
  for (const width of [1200, 1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/patient/categories', '/user/list']) {
      await page.goto(path)
      const labels = page.locator('.ant-menu-sub .ant-menu-title-content')
      await expect(page.locator('.ant-menu-item-selected')).toBeVisible()
      const cut = await labels.evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth).map(node => node.textContent))
      expect(cut, `${width}px`).toEqual([])
    }
  }
})
