import type { AuthData, SessionUser } from '@/types'

interface JwtPayload {
  username: string
  roles: string[] | null
  exp: number
}

const ACCESS_TOKEN = 'accessToken'
const REFRESH_TOKEN = 'refreshToken'
const USER = 'user'

export const getAccessToken = () => localStorage.getItem(ACCESS_TOKEN)
export const getRefreshToken = () => localStorage.getItem(REFRESH_TOKEN)

export const saveSession = ({ accessToken, refreshToken, user }: AuthData) => {
  localStorage.setItem(ACCESS_TOKEN, accessToken)
  localStorage.setItem(REFRESH_TOKEN, refreshToken)
  if (user) localStorage.setItem(USER, JSON.stringify(user))
}

export const clearSession = () => {
  [ACCESS_TOKEN, REFRESH_TOKEN, USER].forEach(key => localStorage.removeItem(key))
}

const decodeJwt = (token: string): JwtPayload | null => {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(base64), char => char.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}

export const hasValidToken = () => {
  const payload = decodeJwt(getAccessToken() ?? '')
  return Boolean(payload && payload.exp * 1000 > Date.now())
}

export const hasRole = (role: string) =>
  decodeJwt(getAccessToken() ?? '')?.roles?.includes(role) ?? false

export const getSessionUser = (): SessionUser | null => {
  try {
    const user = JSON.parse(localStorage.getItem(USER) ?? 'null')
    if (user) return user
  } catch {
    localStorage.removeItem(USER)
  }
  const username = decodeJwt(getAccessToken() ?? '')?.username
  return username ? { username, fullName: username } : null
}
