import type { Category, CategoryPayload, ResultKind } from '@/types'
import { fetchAll, getPage, http, PATIENT_API } from './http'

const endpoint = (kind: ResultKind) => `${PATIENT_API}/${kind}-cates`

export const categoryApi = {
  listAll: (kind: ResultKind) => fetchAll(params => getPage<Category>(endpoint(kind), params)),
  create: (kind: ResultKind, data: CategoryPayload) => http.post(endpoint(kind), data),
  update: (kind: ResultKind, id: number, data: CategoryPayload) => http.patch(`${endpoint(kind)}/${id}`, data),
  remove: (kind: ResultKind, id: number) => http.delete(`${endpoint(kind)}/${id}`)
}
