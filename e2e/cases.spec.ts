import { expect, test } from './support/test'

test.beforeEach(({ signedIn: _ }) => {})

const rows = (page: import('@playwright/test').Page) => page.locator('tbody tr.ant-table-row')

test('danh sách phân trang và tìm kiếm được', async ({ page, api: _api }) => {
  await page.goto('/patient/cases')
  await expect(rows(page)).toHaveCount(10)
  await page.locator('.ant-pagination-item-2').click()
  await expect(rows(page)).toHaveCount(2)
  await page.getByPlaceholder('Tìm kiếm ca bệnh').fill('Swollen')
  await page.keyboard.press('Enter')
  await expect(rows(page)).toHaveCount(1)
})

test('lọc theo ngôn ngữ và sắp xếp theo lượt thực hiện', async ({ page, api: _api }) => {
  await page.goto('/patient/cases')
  await page.getByRole('columnheader', { name: 'Lượt TH' }).click()
  await expect(rows(page).first()).toContainText('Swollen gum')
  await page.locator('.ant-table-filter-trigger').first().click()
  await page.locator('.ant-table-filter-dropdown').getByText('Tiếng Anh').click()
  await page.locator('.ant-table-filter-dropdown .ant-btn-primary').click()
  await expect(rows(page)).toHaveCount(1)
})

test('đổi trạng thái lỗi thì công tắc giữ nguyên', async ({ page, api }) => {
  api.fail('PATCH', /patients\/\d+\/status/)
  await page.goto('/patient/cases')
  const toggle = rows(page).filter({ hasText: 'Đau răng hàm dưới' }).getByRole('switch')
  await toggle.click()
  await expect(page.locator('.ant-message-error').first()).toBeVisible()
  await expect(toggle).toHaveAttribute('aria-checked', 'true')
})

test('trang chi tiết hiện đủ các mục và hướng dẫn đã lọc mã độc', async ({ page, api }) => {
  api.db.detail.instruction = '<p>Đọc kỹ hồ sơ</p><img src=x onerror="window.__xss = true">'
  await page.goto('/patient/cases/1')
  await expect(page.getByText('Đọc kỹ hồ sơ')).toBeVisible()
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => (window as any).__xss)).toBeUndefined()
  for (const [tab, text] of [
    ['Lâm sàng', 'Sưng nhẹ'],
    ['Cận lâm sàng', 'Thấu quang'],
    ['Chẩn đoán', 'Viêm tủy không hồi phục'],
    ['Điều trị', 'Nội nha'],
    ['Lịch sử', 'Ca bệnh được tạo']
  ]) {
    await page.getByRole('tab', { name: tab, exact: true }).click()
    await expect(page.getByText(text)).toBeVisible()
  }
})

test('ca bệnh không tồn tại thì có thông báo thay vì trang trống', async ({ page, api: _api }) => {
  await page.goto('/patient/cases/404')
  await expect(page.getByText('Không tìm thấy ca bệnh')).toBeVisible()
  await page.goto('/patient/cases/404/edit')
  await expect(page.getByText('Không tìm thấy ca bệnh')).toBeVisible()
})

test('tạo ca bệnh qua hai bước', async ({ page, api }) => {
  await page.goto('/patient/cases')
  await page.getByRole('button', { name: /Thêm mới/ }).click()
  await page.getByRole('button', { name: 'Tiếp tục' }).click()
  await expect(page.getByText('Vui lòng nhập tên ca bệnh')).toBeVisible()
  expect(api.sent('POST', /patients$/)).toHaveLength(0)

  await page.getByPlaceholder('Nhập tên ca bệnh').fill('Ca mới')
  await page.getByRole('button', { name: 'Tiếp tục' }).click()
  await expect(page).toHaveURL(/patientId=99/)

  await page.getByRole('button', { name: 'Thêm mục khám' }).first().click()
  await page.getByPlaceholder('Nhập kết quả khám').fill('Bình thường')
  await page.getByRole('button', { name: 'Thêm chẩn đoán' }).click()
  await page.getByPlaceholder('Nhập chẩn đoán phân biệt').fill('Viêm nướu')
  await page.getByPlaceholder('Nhập chẩn đoán cuối cùng').fill('Viêm nướu cấp')
  await page.getByRole('button', { name: 'Hoàn thành' }).click()
  await expect(page).toHaveURL(/\/patient\/cases$/)

  const [request] = api.sent('POST', /patients\/99\/examination/)
  expect(request.body).toMatchObject({
    clinicalRs: [{ cateId: 1, textResult: 'Bình thường', imageIds: [] }],
    diffDiagnosis: [{ name: 'Viêm nướu', score: false }],
    finalDiagnosis: 'Viêm nướu cấp'
  })
})

test('mở thẳng bước 2 khi chưa có ca bệnh thì quay lại bước 1', async ({ page, api: _api }) => {
  await page.goto('/patient/cases/create?step=step_2')
  await expect(page.getByPlaceholder('Nhập tên ca bệnh')).toBeVisible()
})

test('xóa một mục khám không làm lẫn ảnh của mục khác', async ({ page, api }) => {
  await page.goto('/patient/cases/create?step=step_2&patientId=99&language=vi')
  const add = page.getByRole('button', { name: 'Thêm mục khám' }).first()
  await add.click()
  await add.click()
  await page.locator('input[type=file]').first().setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('a') })
  await expect(page.locator('.image-item')).toHaveCount(1)
  await page.locator('.result-item').first().locator('.anticon-delete').last().click()
  await expect(page.locator('.result-item')).toHaveCount(1)
  await expect(page.locator('.image-item')).toHaveCount(0)
  await page.getByRole('button', { name: 'Hoàn thành' }).click()
  await expect.poll(() => api.sent('POST', /examination/).length).toBe(1)
  expect(api.sent('POST', /examination/)[0].body.clinicalRs[0].imageIds).toEqual([])
})

test('xóa ca bệnh, thấy trong mục Đã xóa rồi khôi phục về trạng thái ẩn', async ({ page, api }) => {
  await page.goto('/patient/cases')
  const row = rows(page).filter({ hasText: 'Đau răng hàm dưới' })
  await row.getByRole('button', { name: 'Xóa' }).click()
  await page.getByRole('button', { name: 'Hủy' }).click()
  expect(api.sent('DELETE', /patients/)).toHaveLength(0)

  await row.getByRole('button', { name: 'Xóa' }).click()
  await page.locator('.ant-popconfirm-buttons .ant-btn-primary').click()
  await expect(row).toHaveCount(0)
  expect(api.sent('DELETE', /patients\/1$/)).toHaveLength(1)

  await page.getByText('Đã xóa', { exact: true }).click()
  await expect(rows(page)).toHaveCount(1)
  await expect(row).toContainText('09:00 28/12/2026')
  await expect(row).toContainText('admin')
  await row.getByRole('button', { name: 'Khôi phục' }).click()
  await expect(rows(page)).toHaveCount(0)

  await page.getByText('Đang dùng', { exact: true }).click()
  await page.getByPlaceholder('Tìm kiếm ca bệnh').fill('Đau răng')
  await expect(row.getByRole('switch')).toHaveAttribute('aria-checked', 'false')
})

test('xóa ca bệnh lỗi thì ca vẫn còn trong danh sách', async ({ page, api }) => {
  api.fail('DELETE', /patients\/\d+$/)
  await page.goto('/patient/cases')
  const row = rows(page).filter({ hasText: 'Đau răng hàm dưới' })
  await row.getByRole('button', { name: 'Xóa' }).click()
  await page.locator('.ant-popconfirm-buttons .ant-btn-primary').click()
  await expect(page.getByText('Không xóa được ca bệnh')).toBeVisible()
  await expect(row).toBeVisible()
})

test('đặt rồi bỏ mật khẩu của ca bệnh ngay ở danh sách', async ({ page, api }) => {
  await page.goto('/patient/cases')
  const row = rows(page).filter({ hasText: 'Đau răng hàm dưới' })
  await row.getByRole('button', { name: 'Mật khẩu' }).click()
  const dialog = page.getByRole('dialog')
  const input = dialog.getByLabel('Mật khẩu ca bệnh')
  await input.fill('ab-1')
  await expect(input).toHaveValue('AB1')
  await expect(dialog.getByRole('button', { name: 'Lưu' })).toBeDisabled()
  await input.fill('ab12cd')
  await dialog.getByRole('button', { name: 'Lưu' }).click()
  await expect(dialog).toBeHidden()
  expect(api.sent('PATCH', /patients\/1\/access-code$/)[0].body).toEqual({ accessCode: 'AB12CD' })
  await expect(row.getByRole('button', { name: 'Mật khẩu' })).toHaveAttribute('title', 'Mật khẩu: AB12CD')
  await expect(row.getByRole('switch')).toHaveAttribute('aria-checked', 'true')

  await row.getByRole('button', { name: 'Mật khẩu' }).click()
  await expect(input).toHaveValue('AB12CD')
  await dialog.getByRole('button', { name: 'Bỏ mật khẩu' }).click()
  await expect(row.getByRole('button', { name: 'Mật khẩu' })).toHaveAttribute('title', 'Đặt mật khẩu')
  expect(api.sent('PATCH', /access-code$/)[1].body).toEqual({ accessCode: '' })
})

test('tạo mật khẩu ngẫu nhiên ở trang chi tiết, lỗi thì hộp thoại vẫn mở', async ({ page, api }) => {
  await page.goto('/patient/cases/1')
  await expect(page.getByText('Không đặt')).toBeVisible()
  await page.getByRole('button', { name: 'Đặt mật khẩu' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Tạo ngẫu nhiên' }).click()
  const code = await dialog.getByLabel('Mật khẩu ca bệnh').inputValue()
  expect(code).toMatch(/^[A-HJKMNP-Z2-9]{6}$/)
  await dialog.getByRole('button', { name: 'Lưu' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText(code, { exact: true })).toBeVisible()

  api.fail('PATCH', /access-code$/)
  await page.getByRole('button', { name: 'Đổi mật khẩu' }).click()
  await dialog.getByRole('button', { name: 'Bỏ mật khẩu' }).click()
  await expect(page.getByText('Không lưu được mật khẩu ca bệnh')).toBeVisible()
  await expect(dialog).toBeVisible()
})
