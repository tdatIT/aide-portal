import { ACCESS_CODE_LENGTH } from '@/constants/case'
import type { Category, DiffDiagnosis, DiffDiagnosisDraft, ExamResult, ExamResultDraft, Language } from '@/types'

let lastKey = 0
const nextKey = () => ++lastKey

export const localizedName = (language: Language, item: { nameVi: string; nameEn: string }) =>
  (language === 'vi' ? item.nameVi : item.nameEn) || item.nameVi || item.nameEn || 'Untitled'

export const createResultDraft = (categories: Category[] = []): ExamResultDraft => ({
  key: nextKey(),
  cateId: categories[0]?.id,
  textResult: '',
  notes: '',
  score: false,
  images: []
})

export const toResultDraft = (result: ExamResult): ExamResultDraft => ({
  key: nextKey(),
  id: result.id,
  cateId: result.clinicalCateId ?? result.paraclinicalCateId,
  textResult: result.textResult,
  notes: result.notes,
  score: result.score ?? false,
  images: toPersistedImages(result.images)
})

export const toPersistedImages = (images?: { id: number; url: string }[] | null) =>
  (images ?? []).map(({ id, url }) => ({ id, url, persisted: true }))

export const createDiffDraft = (): DiffDiagnosisDraft => ({ key: nextKey(), name: '', score: false })

export const toDiffDraft = ({ id, name, score }: DiffDiagnosis): DiffDiagnosisDraft => ({ key: nextKey(), id, name, score })

// Leaves out characters that look alike when read aloud or written on a board: 0/O, 1/I/L.
const CODE_CHARACTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

export const createAccessCode = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(ACCESS_CODE_LENGTH)), value => CODE_CHARACTERS[value % CODE_CHARACTERS.length]).join('')
