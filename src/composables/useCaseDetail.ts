import { caseApi } from '@/api/cases'
import type { CaseDetail } from '@/types'
import { notifyError } from '@/utils/notify'
import { isAxiosError } from 'axios'
import { onMounted, ref } from 'vue'

export const useCaseDetail = (id: string) => {
  const caseData = ref<CaseDetail | null>(null)
  const loading = ref(true)
  const notFound = ref(false)

  const load = async () => {
    loading.value = true
    notFound.value = false
    try {
      caseData.value = await caseApi.get(id)
    } catch (error) {
      notFound.value = isAxiosError(error) && error.response?.status === 404
      if (!notFound.value) notifyError(error, 'Lỗi khi tải thông tin ca bệnh')
    } finally {
      loading.value = false
    }
  }

  onMounted(load)
  return { caseData, loading, notFound, load }
}
