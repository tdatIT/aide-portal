import i18n from '@/locales'
import type { Language, ThemeMode } from '@/types'
import { defineStore } from 'pinia'

const applyTheme = (theme: ThemeMode) => document.documentElement.setAttribute('data-theme', theme)

export const useAppStore = defineStore('app', {
  state: () => {
    const theme: ThemeMode = localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'
    applyTheme(theme)
    return { theme, language: i18n.global.locale.value as Language }
  },
  getters: {
    isDark: state => state.theme === 'dark'
  },
  actions: {
    toggleTheme() {
      this.theme = this.isDark ? 'light' : 'dark'
      localStorage.setItem('theme', this.theme)
      applyTheme(this.theme)
    },
    setLanguage(language: Language) {
      this.language = language
      localStorage.setItem('language', language)
      i18n.global.locale.value = language
      document.documentElement.lang = language
    }
  }
})
