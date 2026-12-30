import type {
  ApiResponse, CaseDetail, CaseListItem, CaseStatus, DiffDiagnosisDraft, ExaminationPayload,
  ExamResultDraft, ProfilePayload, ResultKind
} from '@/types'
import { fetchAll, getData, getPage, http, PATIENT_API } from './http'

const CASES = `${PATIENT_API}/patients`
const IMAGES = `${PATIENT_API}/images`
const DIFF_DIAGNOSES = `${PATIENT_API}/diff-diagnoses`
const UPLOAD_TIMEOUT = 60000

export const caseApi = {
  listAll: (deleted = false) =>
    fetchAll(params => getPage<CaseListItem>(CASES, deleted ? { ...params, deleted } : params)),
  get: (id: string | number) => getData<CaseDetail>(`${CASES}/${id}`),
  create: async (data: ProfilePayload) =>
    (await http.post<ApiResponse<{ patientId: number }>>(CASES, data)).data.data.patientId,
  createExamination: (id: number, data: ExaminationPayload) => http.post(`${CASES}/${id}/examination`, data),
  setStatus: (id: number, status: CaseStatus) => http.patch(`${CASES}/${id}/status`, { status }),
  setAccessCode: (id: number, accessCode: string) => http.patch(`${CASES}/${id}/access-code`, { accessCode }),
  remove: (id: number) => http.delete(`${CASES}/${id}`),
  restore: (id: number) => http.patch(`${CASES}/${id}/restore`),
  updateProfile: (id: number, data: ProfilePayload & { aiContext: string; instruction: string }) =>
    http.patch(`${CASES}/${id}/profile`, data),
  updateDiagnosis: (id: number, data: { finalDiagnosis: string; treatment: string }) =>
    http.patch(`${CASES}/${id}/examination`, data)
}

const resultsEndpoint = (kind: ResultKind) => `${PATIENT_API}/${kind}-results`

const toResultPayload = (kind: ResultKind, draft: ExamResultDraft) => ({
  textResult: draft.textResult,
  notes: draft.notes,
  imageIds: draft.images.map(image => image.id),
  ...(kind === 'clinical'
    ? { clinicalCateId: draft.cateId }
    : { paraClinicalCateId: draft.cateId, score: draft.score })
})

export const resultApi = {
  create: (kind: ResultKind, patientId: number, draft: ExamResultDraft) =>
    http.post(resultsEndpoint(kind), { patientId, ...toResultPayload(kind, draft) }),
  update: (kind: ResultKind, draft: ExamResultDraft) =>
    http.patch(`${resultsEndpoint(kind)}/${draft.id}`, toResultPayload(kind, draft)),
  remove: (kind: ResultKind, id: number) => http.delete(`${resultsEndpoint(kind)}/${id}`)
}

export const diffDiagnosisApi = {
  create: (patientId: number, { name, score }: DiffDiagnosisDraft) => http.post(DIFF_DIAGNOSES, { patientId, name, score }),
  update: ({ id, name, score }: DiffDiagnosisDraft) => http.patch(`${DIFF_DIAGNOSES}/${id}`, { name, score }),
  remove: (id: number) => http.delete(`${DIFF_DIAGNOSES}/${id}`)
}

export const imageApi = {
  upload: async (files: File[]) => {
    const form = new FormData()
    files.forEach(file => form.append('images', file))
    const { data } = await http.post<ApiResponse<{ images: { id: number; publicUrl: string }[] }>>(
      `${IMAGES}/upload`, form, { timeout: UPLOAD_TIMEOUT }
    )
    return data.data.images.map(({ id, publicUrl }) => ({ id, url: publicUrl }))
  },
  remove: (id: number) => http.delete(`${IMAGES}/${id}`)
}
