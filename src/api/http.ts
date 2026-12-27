import type { ApiResponse, AuthData, Page, PageParams } from '@/types'
import { clearSession, getAccessToken, getRefreshToken, saveSession } from '@/utils/session'
import axios, { isAxiosError, type AxiosRequestConfig } from 'axios'

export const USER_API = `${import.meta.env.VITE_USER_API_URL}/api/v1`
export const PATIENT_API = `${import.meta.env.VITE_PATIENT_API_URL}/api/v1/admin`
export const EXAM_API = `${import.meta.env.VITE_EXAM_API_URL}/api/v1`

const EXPIRED_TOKEN_CODE = 108
const FETCH_ALL_SIZE = 100

type AuthFailure = 'expired' | 'forbidden'
type RetriableConfig = AxiosRequestConfig & { retried?: boolean }

let onAuthFailure: (reason: AuthFailure) => void = () => {}
export const setAuthFailureHandler = (handler: typeof onAuthFailure) => {
  onAuthFailure = handler
}

export const http = axios.create({ timeout: 10000 })

http.interceptors.request.use(config => {
  const token = getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

const requestNewToken = async () => {
  try {
    const { data } = await axios.post<ApiResponse<AuthData>>(
      `${USER_API}/auth/token/refresh`,
      { token: getRefreshToken() },
      { timeout: 10000 }
    )
    saveSession(data.data)
  } catch (error) {
    if (isAxiosError(error) && error.response) clearSession()
    throw error
  }
}

let pendingRefresh: Promise<void> | null = null
export const refreshSession = () => {
  pendingRefresh ??= requestNewToken().finally(() => {
    pendingRefresh = null
  })
  return pendingRefresh
}

http.interceptors.response.use(undefined, async error => {
  const config: RetriableConfig | undefined = error.config
  const status = error.response?.status

  if (status === 403) onAuthFailure('forbidden')
  if (status !== 401 || !config) throw error

  if (error.response.data?.code === EXPIRED_TOKEN_CODE && !config.retried && getRefreshToken()) {
    try {
      await refreshSession()
    } catch (refreshError) {
      if (isAxiosError(refreshError) && refreshError.response) onAuthFailure('expired')
      throw refreshError
    }
    config.retried = true
    return http(config)
  }

  onAuthFailure('expired')
  throw error
})

export const getData = async <T>(url: string, params?: object) =>
  (await http.get<ApiResponse<T>>(url, { params })).data.data

export const getPage = async <T>(url: string, params: object): Promise<Page<T>> => {
  const data = await getData<{ items: T[] | null; total: number } | null>(url, params)
  return { items: data?.items ?? [], total: data?.total ?? 0 }
}

export const fetchAll = async <T>(load: (params: PageParams) => Promise<Page<T>>) => {
  const all: T[] = []
  for (let page = 1; ; page++) {
    const { items, total } = await load({ page, size: FETCH_ALL_SIZE })
    all.push(...items)
    if (!items.length || all.length >= total) return all
  }
}
