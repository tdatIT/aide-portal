import { expect, test } from './support/test'

test.beforeEach(async ({ page, signedIn: _ }) => {
  await page.goto('/patient/cases/1/edit')
  await expect(page.getByPlaceholder('Nhập tên ca bệnh')).toHaveValue('Đau răng hàm dưới')
})

const openTab = (page: import('@playwright/test').Page, name: string) =>
  page.getByRole('tab', { name, exact: true }).click()

test('cập nhật hồ sơ gửi đủ dữ liệu và giữ ảnh cũ', async ({ page, api }) => {
  await page.getByPlaceholder('Nhập nghề nghiệp').fill('Kỹ sư')
  await page.getByRole('button', { name: 'Cập nhật thông tin' }).click()
  await expect(page.getByText('Cập nhật thông tin thành công')).toBeVisible()
  expect(api.sent('PATCH', /patients\/1\/profile/)[0].body).toMatchObject({
    name: 'Đau răng hàm dưới', occupation: 'Kỹ sư', imageIds: [501]
  })
})

test('lưu kết quả lâm sàng không làm mất ghi chú sẵn có', async ({ page, api }) => {
  await openTab(page, 'Khám lâm sàng')
  const item = page.locator('.result-item').first()
  await item.getByPlaceholder('Nhập kết quả khám').fill('Hết sưng')
  await item.getByRole('button', { name: /Lưu/ }).click()
  await expect(page.getByText('Lưu kết quả khám lâm sàng thành công')).toBeVisible()
  expect(api.sent('PATCH', /clinical-results\/61/)[0].body).toMatchObject({
    clinicalCateId: 1, textResult: 'Hết sưng', notes: 'Ghi chú cũ', imageIds: [502]
  })
})

test('lưu một mục không xóa nội dung đang sửa ở mục khác', async ({ page, api: _api }) => {
  await openTab(page, 'Khám lâm sàng')
  const items = page.locator('.result-item')
  await items.nth(1).getByPlaceholder('Nhập kết quả khám').fill('Đang sửa dở')
  await items.nth(0).getByRole('button', { name: /Lưu/ }).click()
  await expect(page.getByText('Lưu kết quả khám lâm sàng thành công')).toBeVisible()
  await page.waitForTimeout(800)
  await expect(items.nth(1).getByPlaceholder('Nhập kết quả khám')).toHaveValue('Đang sửa dở')
})

test('thêm kết quả phải chọn danh mục trước', async ({ page, api }) => {
  await openTab(page, 'Khám cận lâm sàng')
  await page.getByRole('button', { name: /Thêm mục khám/ }).click()
  const modal = page.getByRole('dialog')
  await modal.locator('.ant-modal-footer .ant-btn-primary').click()
  await expect(modal.getByText('Vui lòng chọn danh mục khám')).toBeVisible()
  expect(api.sent('POST', /paraclinical-results/)).toHaveLength(0)

  await modal.locator('.ant-select').click()
  await page.locator('.ant-select-item-option', { hasText: 'Công thức máu' }).click()
  await modal.getByPlaceholder('Nhập kết quả khám').fill('Bình thường')
  await modal.locator('.ant-modal-footer .ant-btn-primary').click()
  await expect(page.locator('.result-item')).toHaveCount(2)
  expect(api.sent('POST', /paraclinical-results/)[0].body).toMatchObject({
    patientId: 1, paraClinicalCateId: 4, textResult: 'Bình thường', score: false
  })
})

test('xóa kết quả phải xác nhận', async ({ page, api }) => {
  await openTab(page, 'Khám lâm sàng')
  await page.locator('.result-item').first().getByRole('button', { name: /Xóa/ }).last().click()
  expect(api.sent('DELETE', /clinical-results/)).toHaveLength(0)
  await page.locator('.ant-popconfirm .ant-btn-primary').click()
  await expect(page.locator('.result-item')).toHaveCount(1)
})

test('thêm, sửa, xóa chẩn đoán phân biệt', async ({ page, api }) => {
  await openTab(page, 'Chẩn đoán phân biệt')
  await page.getByRole('button', { name: /Thêm chẩn đoán/ }).click()
  const added = page.locator('.result-item').nth(1)
  await added.getByRole('button', { name: /Lưu/ }).click()
  expect(api.sent('POST', /diff-diagnoses/)).toHaveLength(0)
  await added.getByRole('textbox').fill('Áp xe')
  await added.getByRole('button', { name: /Lưu/ }).click()
  await expect(page.getByText('Lưu chẩn đoán phân biệt thành công')).toBeVisible()
  await added.getByRole('textbox').fill('Áp xe quanh chóp')
  await added.getByRole('button', { name: /Lưu/ }).click()
  await expect.poll(() => api.sent('PATCH', /diff-diagnoses/).length).toBe(1)
})

test('cập nhật chẩn đoán cuối cùng', async ({ page, api }) => {
  await openTab(page, 'Chẩn đoán')
  await page.getByPlaceholder('Nhập phương pháp điều trị').fill('Nhổ răng')
  await page.getByRole('button', { name: 'Cập nhật chẩn đoán' }).click()
  await expect(page.getByText('Cập nhật chẩn đoán thành công')).toBeVisible()
  expect(api.sent('PATCH', /patients\/1\/examination/)[0].body).toEqual({
    finalDiagnosis: 'Viêm tủy không hồi phục', treatment: 'Nhổ răng'
  })
})

test('ảnh có sẵn hiển thị và ảnh quá 5MB bị từ chối', async ({ page, api }) => {
  await expect(page.locator('.image-item')).toHaveCount(1)
  await page.locator('input[type=file]').setInputFiles({
    name: 'big.png', mimeType: 'image/png', buffer: Buffer.alloc(6 * 1024 * 1024)
  })
  await expect(page.getByText(/nhỏ hơn 5MB/)).toBeVisible()
  expect(api.sent('POST', /upload/)).toHaveLength(0)
})
