import { message } from 'ant-design-vue'
import { isAxiosError } from 'axios'

const showError = (content: string) => message.error({ content, key: content })

export const notifyError = (error: unknown, fallback: string) => {
  if (isAxiosError(error)) {
    // The HTTP client already redirects on these.
    if ([401, 403].includes(error.response?.status ?? 0)) return
    if (!error.response) return showError('Lỗi kết nối mạng')
  }
  showError(fallback)
}

export const isFormInvalid = (error: unknown) =>
  typeof error === 'object' && error !== null && 'errorFields' in error
