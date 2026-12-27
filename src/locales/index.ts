import { createI18n } from 'vue-i18n'
import en from './en.json'
import vi from './vi.json'

const locale = localStorage.getItem('language') === 'en' ? 'en' : 'vi'
document.documentElement.lang = locale

export default createI18n({ legacy: false, locale, fallbackLocale: 'vi', messages: { vi, en } })
