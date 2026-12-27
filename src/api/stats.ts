import { EXAM_API, getData, USER_API } from './http'

const getCount = async (path: string) => (await getData<{ count: number }>(`${USER_API}/stats/${path}`)).count

export const statsApi = {
  totalUsers: () => getCount('all-user'),
  newUsers: () => getCount('new-user'),
  onlineUsers: () => getCount('online-user'),
  runningExams: async () =>
    (await getData<{ total: number }>(`${EXAM_API}/stats/exam-session/count-all-processing`)).total
}
