import { categoryApi } from '@/api/categories'
import type { Category, ResultKind } from '@/types'
import { notifyError } from '@/utils/notify'
import { onMounted, reactive } from 'vue'

export const useCategories = () => {
  const categories = reactive<Record<ResultKind, Category[]>>({ clinical: [], paraclinical: [] })

  onMounted(async () => {
    try {
      const [clinical, paraclinical] = await Promise.all([
        categoryApi.listAll('clinical'),
        categoryApi.listAll('paraclinical')
      ])
      Object.assign(categories, { clinical, paraclinical })
    } catch (error) {
      notifyError(error, 'Lỗi khi tải danh sách danh mục')
    }
  })

  return categories
}
