import type { PageParams, Role, User } from '@/types'
import { fetchAll, getData, getPage, http, USER_API } from './http'

export interface UserQuery {
  search?: string
  sort_field?: string
  sort_direction?: 'asc' | 'desc'
}

export const userApi = {
  list: (params: UserQuery & PageParams) => getPage<User>(`${USER_API}/iam/users`, params),
  listAll: (query: UserQuery) => fetchAll(params => userApi.list({ ...query, ...params })),
  get: (id: string) => getData<User>(`${USER_API}/iam/users/${encodeURIComponent(id)}`),
  setActive: (id: string, isActive: boolean) => http.patch(`${USER_API}/iam/users/${id}/status`, { isActive }),
  listRoles: () => fetchAll(params => getPage<Role>(`${USER_API}/iam/roles`, params)),
  setRoles: (userId: string, roleIds: number[]) => http.patch(`${USER_API}/iam/role-mapping`, { userId, roleIds })
}
