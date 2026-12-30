import type { CaseStatus, Language } from '@/types'

export const LANGUAGES: Record<Language, { text: string; color: string }> = {
  vi: { text: 'Tiếng Việt', color: 'blue' },
  en: { text: 'Tiếng Anh', color: 'gold' }
}

export const CASE_STATUSES: Record<CaseStatus, { text: string; color: string }> = {
  VISIBLE: { text: 'Hiển thị', color: 'green' },
  HIDDEN: { text: 'Ẩn', color: 'red' }
}

export const GENDERS: Record<string, string> = { MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' }

export const RESULT_KINDS = {
  clinical: { label: 'khám lâm sàng', empty: 'Chưa có kết quả lâm sàng' },
  paraclinical: { label: 'khám cận lâm sàng', empty: 'Chưa có kết quả cận lâm sàng' }
}

export const MAX_IMAGES = 5
export const ACCESS_CODE_LENGTH = 6
