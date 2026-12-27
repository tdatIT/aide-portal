import { createToken, expect, test } from './support/test'

const signIn = async (page: import('@playwright/test').Page, username: string, password: string) => {
  await page.goto('/login')
  await page.getByPlaceholder('Tên đăng nhập').fill(username)
  await page.getByPlaceholder('Mật khẩu').fill(password)
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click()
}

test('đăng nhập đúng thì vào trang chủ và không ghi token ra console', async ({ page, api: _api }) => {
  const logs: string[] = []
  page.on('console', entry => entry.type() === 'log' && logs.push(entry.text()))
  await signIn(page, 'admin', 'secret123')
  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByText('Quản Trị')).toBeVisible()
  expect(logs).toEqual([])
})

test('đăng nhập sai thì báo lỗi và ở lại trang đăng nhập', async ({ page, api: _api }) => {
  await signIn(page, 'admin', 'wrong-password')
  await expect(page.getByText('Tên đăng nhập hoặc mật khẩu không chính xác')).toBeVisible()
  await expect(page).toHaveURL(/\/login/)
})

test('tài khoản không phải admin bị chuyển sang trang 403', async ({ page, api: _api }) => {
  await signIn(page, 'student', 'secret123')
  await expect(page).toHaveURL(/\/403$/)
  await page.getByRole('button', { name: 'Đăng nhập lại' }).click()
  await expect(page).toHaveURL(/\/login/)
})

test('chưa đăng nhập thì bị đưa về trang đăng nhập', async ({ page, api: _api }) => {
  await page.goto('/user/list')
  await expect(page).toHaveURL(/\/login/)
})

test('tên người dùng còn hiển thị sau khi tải lại trang', async ({ page, signedIn: _ }) => {
  await page.goto('/dashboard')
  await page.reload()
  await expect(page.getByText('Quản Trị')).toBeVisible()
})

test('đăng xuất gọi API kèm token rồi về trang đăng nhập', async ({ page, api, signedIn: _ }) => {
  await page.goto('/dashboard')
  await page.locator('.user-profile').click()
  await page.getByRole('menuitem', { name: 'Đăng xuất' }).click()
  await expect(page).toHaveURL(/\/login/)
  await expect.poll(() => api.sent('GET', /logout/).length).toBe(1)
  expect(api.sent('GET', /logout/)[0].token).toBeTruthy()
  await expect(page.getByText('Phiên đăng nhập đã hết hạn')).toHaveCount(0)
})

test('token bị máy chủ báo hết hạn thì làm mới một lần và trang vẫn có dữ liệu', async ({ page, api, signedIn: _ }) => {
  const stale = createToken(3600, ['ROLE_ADMIN'], 'stale')
  api.expiredTokens.add(stale)
  await page.addInitScript(token => {
    if (!sessionStorage.getItem('stale')) localStorage.setItem('accessToken', token)
    sessionStorage.setItem('stale', '1')
  }, stale)
  await page.goto('/dashboard')
  await expect(page.locator('.ant-statistic-content-value').first()).toHaveText('120')
  await expect(page.locator('.ant-message-error')).toHaveCount(0)
  expect(api.sent('POST', /refresh/)).toHaveLength(1)
})

test('access token quá hạn nhưng refresh token còn thì không phải đăng nhập lại', async ({ page, api, signedIn: _ }) => {
  await page.addInitScript(token => {
    if (!sessionStorage.getItem('stale')) localStorage.setItem('accessToken', token)
    sessionStorage.setItem('stale', '1')
  }, createToken(-60))
  await page.goto('/patient/cases')
  await expect(page.getByText('Đau răng hàm dưới')).toBeVisible()
  expect(api.sent('POST', /refresh/)).toHaveLength(1)
})

test('refresh token hỏng thì về trang đăng nhập', async ({ page, api: _api, signedIn: _ }) => {
  await page.addInitScript(token => {
    localStorage.setItem('accessToken', token)
    localStorage.setItem('refreshToken', 'revoked')
  }, createToken(-60))
  await page.goto('/patient/cases')
  await expect(page).toHaveURL(/\/login/)
})
