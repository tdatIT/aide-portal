import { reactive } from 'vue'

export const usePagination = (unit: string, pageSize = 10) =>
  reactive({
    current: 1,
    pageSize,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total: number, [from, to]: [number, number]) => `${from}-${to} của ${total} ${unit}`
  })
