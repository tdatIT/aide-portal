import type { Page } from '@playwright/test'
import { expect, test } from './support/test'

const MIN_CONTRAST = 4.5

test.beforeEach(async ({ page, signedIn: _, api: _api }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'))
})

/** Text on the page whose contrast with the backgrounds stacked behind it is too low. */
const findDimText = (page: Page) => page.evaluate(minimum => {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  context.canvas.width = context.canvas.height = 1
  const paint = (colors: string[]) => {
    context.clearRect(0, 0, 1, 1)
    for (const color of colors) {
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
    }
    return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
  }
  const luminance = (rgb: number[]) => {
    const [r, g, b] = rgb.map(value => value / 255).map(value => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const dim = new Set<string>()
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const text = walker.currentNode.textContent!.trim()
    const element = walker.currentNode.parentElement!
    if (!text || !element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
    if (element.closest('.ant-picker-cell:not(.ant-picker-cell-in-view), [disabled], style, script')) continue
    const layers: string[] = []
    for (let node: Element | null = element; node; node = node.parentElement) layers.unshift(getComputedStyle(node).backgroundColor)
    const back = luminance(paint(layers))
    const ink = luminance(paint([...layers, getComputedStyle(element).color]))
    const ratio = (Math.max(back, ink) + 0.05) / (Math.min(back, ink) + 0.05)
    if (ratio < minimum) dim.add(`${text.slice(0, 40)} (${ratio.toFixed(2)})`)
  }
  return [...dim]
}, MIN_CONTRAST)

for (const path of [
  '/dashboard', '/patient/cases', '/patient/categories', '/patient/cases/1', '/patient/cases/1/edit',
  '/patient/cases/create', '/exam/executions', '/user/list', '/user/permissions?userId=1949431646327410610', '/403'
]) {
  test(`chế độ tối: chữ ở ${path} đủ tương phản`, async ({ page }) => {
    await page.goto(path)
    await expect(page.locator('h1, .ant-page-header-heading-title').first()).toBeVisible()
    await expect(page.locator('.ant-spin-spinning, .ant-skeleton')).toHaveCount(0)
    await expect.poll(() => findDimText(page)).toEqual([])
  })
}

test('chế độ tối: hộp thoại chi tiết lượt kiểm tra đủ tương phản', async ({ page }) => {
  await page.goto('/exam/executions')
  await page.getByRole('button', { name: 'Chi tiết' }).first().click()
  await expect(page.getByText('Phản hồi từ AI')).toBeVisible()
  await expect.poll(() => findDimText(page)).toEqual([])
})

test('chế độ tối: trình soạn thảo, trang lỗi và chữ đen dán từ Word đều đọc được', async ({ page, api }) => {
  api.db.detail.instruction = '<p><span style="color: rgb(0, 0, 0);">Dán từ Word</span></p>'
  await page.goto('/patient/cases/1')
  await expect(page.getByText('Dán từ Word')).toHaveCSS('color', 'rgb(232, 236, 241)')
  await page.goto('/patient/cases/1/edit')
  await expect(page.locator('.ql-toolbar')).toHaveCSS('background-color', 'rgb(37, 44, 55)')
  await page.goto('/403')
  await expect(page.locator('.error-page')).toHaveCSS('background-image', 'none')
})
