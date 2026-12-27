import type { ApiResponse, AuthData } from '@/types'
import axios from 'axios'
import { http, USER_API } from './http'

const signIn = async (path: string, body: object) =>
  (await axios.post<ApiResponse<AuthData>>(`${USER_API}/auth/${path}`, body, { timeout: 10000 })).data.data

export const authApi = {
  login: (username: string, password: string) => signIn('login', { username, password }),
  loginWithGoogle: (token: string) => signIn('oauth2/google', { token }),
  logout: () => http.get(`${USER_API}/auth/logout`)
}
