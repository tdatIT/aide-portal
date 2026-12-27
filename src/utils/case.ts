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
