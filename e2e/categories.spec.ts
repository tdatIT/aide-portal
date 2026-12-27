import { expect, test } from './support/test'

test.beforeEach(async ({ page, signedIn: _ }) => {
  await page.goto('/patient/categories')
  await expect(page.getByText('Khám ngoài mặt', { exact: true })).toBeVisible()
})

const clinicalCard = (page: import('@playwright/test').Page) => page.locator('.ant-card').first()

test('thêm danh mục lâm sàng', async ({ page, api }) => {
  await clinicalCard(page).getByRole('button', { name: 'Thêm mới' }).click()
  const modal = page.getByRole('dialog')
  await modal.getByPlaceholder('Tên danh mục [VI]').fill('Khám khớp')
  await modal.getByPlaceholder('Tên danh mục [EN]').fill('TMJ exam')
  await modal.getByPlaceholder('Mô tả').fill('Khớp thái dương hàm')
  await modal.locator('.ant-btn-primary').click()
  await expect(page.getByText('Thêm mới thành công!')).toBeVisible()
  await expect(page.getByText('Khám khớp', { exact: true })).toBeVisible()
  expect(api.sent('POST', /clinical-cates/)).toHaveLength(1)
})

test('thiếu tên thì không gửi lên máy chủ', async ({ page, api }) => {
  await clinicalCard(page).getByRole('button', { name: 'Thêm mới' }).click()
  await page.getByRole('dialog').locator('.ant-btn-primary').click()
  await expect(page.getByText('Vui lòng nhập tên danh mục').first()).toBeVisible()
  expect(api.sent('POST', /clinical-cates/)).toHaveLength(0)
})

test('lưu thất bại thì báo lỗi, không báo thành công', async ({ page, api }) => {
  api.fail('PATCH', /clinical-cates/)
  await clinicalCard(page).locator('tbody .anticon-edit').first().click()
  const modal = page.getByRole('dialog')
  await modal.getByPlaceholder('Tên danh mục [VI]').fill('Tên mới')
  await modal.locator('.ant-btn-primary').click()
  await expect(page.locator('.ant-message-error').first()).toBeVisible()
  await expect(page.getByText('Cập nhật thành công!')).toHaveCount(0)
  await expect(modal).toBeVisible()
})

test('xóa thất bại thì báo lỗi, không báo thành công', async ({ page, api }) => {
  api.fail('DELETE', /clinical-cates/)
  await clinicalCard(page).locator('tbody .anticon-delete').first().click()
  await page.locator('.ant-popconfirm .ant-btn-primary').click()
  await expect(page.locator('.ant-message-error').first()).toBeVisible()
  await expect(page.getByText('Xóa thành công!')).toHaveCount(0)
})

test('ô tìm kiếm lọc được danh mục', async ({ page }) => {
  const card = clinicalCard(page)
  await card.locator('input[type="text"], input[type="search"]').first().fill('trong miệng')
  await page.keyboard.press('Enter')
  await expect(card.locator('tbody tr.ant-table-row')).toHaveCount(1)
  await expect(card.getByText('Khám trong miệng', { exact: true })).toBeVisible()
})

test('bấm tiêu đề cột thì bảng được sắp xếp', async ({ page }) => {
  const card = clinicalCard(page)
  const names = card.locator('tbody tr.ant-table-row td:nth-child(2)')
  const header = card.getByRole('columnheader', { name: 'Tên danh mục [VI]' })
  await header.click()
  await expect(names).toHaveText(['Khám ngoài mặt', 'Khám trong miệng'])
  await header.click()
  await expect(names).toHaveText(['Khám trong miệng', 'Khám ngoài mặt'])
})
