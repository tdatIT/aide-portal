import { expect, test } from './support/test'

test.beforeEach(({ signedIn: _ }) => {})

const rows = (page: import('@playwright/test').Page) => page.locator('tbody tr.ant-table-row')

test('danh sách, tìm kiếm và chuyển sang phân quyền', async ({ page, api: _api }) => {
  await page.goto('/user/list')
  await expect(rows(page)).toHaveCount(10)
  await page.getByPlaceholder('Tìm kiếm người dùng').fill('Dùng 23')
  await page.keyboard.press('Enter')
  await expect(rows(page)).toHaveCount(1)
  await page.getByRole('button', { name: /Phân quyền/ }).click()
  await expect(page.getByText('Phân quyền cho: Người Dùng 23')).toBeVisible()
})

test('lọc người dùng theo trạng thái', async ({ page, api: _api }) => {
  await page.goto('/user/list')
  await expect(rows(page)).toHaveCount(10)
  await page.locator('.table-toolbar .ant-select').click()
  await page.locator('.ant-select-item-option').last().click()
  await expect(rows(page)).toHaveCount(5)
})

test('sắp xếp gửi đúng tham số mà máy chủ hiểu', async ({ page, api }) => {
  await page.goto('/user/list')
  await expect(rows(page)).toHaveCount(10)
  await page.getByRole('columnheader', { name: 'Email' }).click()
  await expect.poll(() => api.sent('GET', /iam\/users$/).at(-1)?.query).toMatchObject({
    sort_field: 'email', sort_direction: 'asc'
  })
})

test('đổi trạng thái lỗi thì công tắc trở lại như cũ', async ({ page, api }) => {
  api.fail('PATCH', /iam\/users/)
  await page.goto('/user/list')
  const toggle = rows(page).nth(1).getByRole('switch')
  await expect(toggle).toHaveAttribute('aria-checked', 'true')
  await toggle.click()
  await expect(page.locator('.ant-message-error').first()).toBeVisible()
  await expect(toggle).toHaveAttribute('aria-checked', 'true')
})

test('lưu phân quyền gửi đúng id vai trò', async ({ page, api }) => {
  const user = api.db.users[0]
  await page.goto(`/user/permissions?userId=${user.id}`)
  await page.getByRole('checkbox', { name: /ROLE_ADMIN/ }).check()
  await page.getByRole('button', { name: /Lưu thay đổi/ }).click()
  await expect(page.getByText('Cập nhật phân quyền thành công!')).toBeVisible()
  expect(api.sent('PATCH', /role-mapping/)[0].body).toEqual({ userId: user.id, roleIds: [12, 11] })
})

test('không tải được vai trò thì không hiện vai trò giả', async ({ page, api }) => {
  api.fail('GET', /iam\/roles/)
  await page.goto(`/user/permissions?userId=${api.db.users[0].id}`)
  await expect(page.getByText(`Phân quyền cho: ${api.db.users[0].fullname}`)).toBeVisible()
  await expect(page.getByRole('checkbox')).toHaveCount(0)
})
