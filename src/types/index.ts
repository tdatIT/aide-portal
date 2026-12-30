export type ThemeMode = 'light' | 'dark'
export type Language = 'vi' | 'en'
export type ResultKind = 'clinical' | 'paraclinical'
export type CaseStatus = 'VISIBLE' | 'HIDDEN'

export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export interface Page<T> {
  items: T[]
  total: number
}

export interface PageParams {
  page: number
  size: number
}

export interface SessionUser {
  username: string
  fullName: string
  email?: string
}

export interface AuthData {
  accessToken: string
  refreshToken: string
  user?: SessionUser
}

export interface Role {
  id: number
  name: string
  description: string
}

export interface User {
  id: string
  username: string
  fullname: string
  email: string
  isActive: boolean
  createdAt: string
  roles?: Role[]
  statusLoading?: boolean
}

export interface Category {
  id: number
  nameVi: string
  nameEn: string
  description: string
  createdAt: string
}

export type CategoryPayload = Pick<Category, 'nameVi' | 'nameEn' | 'description'>

export interface CaseImage {
  id: number
  url: string
  persisted?: boolean
}

export interface CaseListItem {
  id: number
  name: string
  reasonForVisit: string
  language: Language
  requestCount: number
  status: CaseStatus
  createdAt: string
  updatedBy: string
  deletedAt?: string
  accessCode?: string
  statusLoading?: boolean
}

export interface CaseProfile {
  language: Language
  name: string
  gender: string
  age: number | null
  occupation: string
  reasonForVisit: string
  medicalHistory: string
  dentalHistory: string
  clinicalHistory: string
}

export type ProfilePayload = CaseProfile & { imageIds: number[] }

export interface ExamResult {
  id: number
  testNameVi: string
  testNameEn: string
  textResult: string
  notes: string
  images?: CaseImage[] | null
  clinicalCateId?: number
  paraclinicalCateId?: number
  score?: boolean
}

export interface ExamResultDraft {
  key: number
  id?: number
  cateId?: number
  textResult: string
  notes: string
  score: boolean
  images: CaseImage[]
  saving?: boolean
}

export interface DiffDiagnosis {
  id: number
  name: string
  score: boolean
}

export interface DiffDiagnosisDraft {
  key: number
  id?: number
  name: string
  score: boolean
  saving?: boolean
}

export interface CaseDetail extends CaseProfile {
  id: number
  requestCount: number
  status: CaseStatus
  aiContext: string
  instruction: string
  accessCode?: string
  images: CaseImage[] | null
  clinicalResult: ExamResult[] | null
  paraclinicalResult: ExamResult[] | null
  diffDiagnosis: DiffDiagnosis[] | null
  finalDiagnosis: { name: string } | null
  treatment: { treatmentNotes: string } | null
  createdAt: string
  updatedAt: string
  createdBy: string
  updatedBy: string
}

export interface ExaminationPayload {
  clinicalRs: { cateId?: number; textResult: string; imageIds: number[] }[]
  paraclinicalRs: { cateId?: number; textResult: string; score: boolean; imageIds: number[] }[]
  diffDiagnosis: { name: string; score: boolean }[]
  finalDiagnosis: string
  treatment: string
  instruction: string
  aiContext: string
}

export interface ExamSession {
  sessId: string
  patientId: number
  userId: string
  username: string
  startedAt: string
  expiresAt: string
  finishedAt: string | null
  commScore: number
  clinicalSelectScore: number
  diffDiagScore: number
  finalDiagScore: number
  treatmentScore: number
  aiFeedback: string | null
  selectionFeedback: string | null
  createdAt: string
}

export interface ExamDayStats {
  date: string
  totalCount: number
  completedCount: number
  processingCount: number
  expiredCount: number
}
