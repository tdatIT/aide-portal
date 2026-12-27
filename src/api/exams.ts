import type { ExamDayStats, ExamSession, PageParams } from '@/types'
import { EXAM_API, fetchAll, getData, getPage } from './http'

export interface DateRange {
  from_date?: string
  to_date?: string
}

const SESSIONS = `${EXAM_API}/admin/exam-session`

export const examApi = {
  list: (params: DateRange & PageParams) => getPage<ExamSession>(SESSIONS, params),
  listAll: (range: DateRange) => fetchAll(params => examApi.list({ ...range, ...params })),
  get: (sessId: string) => getData<ExamSession>(`${SESSIONS}/${sessId}`),
  dailyStats: async (range: DateRange) => {
    const data = await getData<{ items: ExamDayStats[] | null } | null>(
      `${EXAM_API}/stats/exam-session/count-by-status`, range
    )
    return data?.items ?? []
  }
}
