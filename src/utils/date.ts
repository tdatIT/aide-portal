import dayjs, { type ConfigType } from 'dayjs'
import 'dayjs/locale/vi'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.locale('vi')

const TIME_ZONE = 'Asia/Ho_Chi_Minh'

export const toLocalTime = (value?: ConfigType) => dayjs(value).tz(TIME_ZONE)

export const formatDateTime = (value?: string | null, fallback = 'N/A') =>
  value ? toLocalTime(value).format('HH:mm DD/MM/YYYY') : fallback
