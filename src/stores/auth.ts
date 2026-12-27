import { authApi } from '@/api/auth'
import type { AuthData } from '@/types'
import { clearSession, getSessionUser, saveSession } from '@/utils/session'
import { defineStore } from 'pinia'

export const useAuthStore = defineStore('auth', {
  state: () => ({ user: getSessionUser() }),
  actions: {
    signIn(data: AuthData) {
      saveSession(data)
      this.user = getSessionUser()
    },
    signOut() {
      clearSession()
      this.user = null
    },
    async logout() {
      try {
        await authApi.logout()
      } catch {
        // The local session ends even when the server cannot be reached.
      } finally {
        this.signOut()
      }
    }
  }
})
