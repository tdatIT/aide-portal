import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useScreen } from './useScreen'

interface ResponsiveColumn {
  key: string
  width: number
  denseWidth: number
}

/** Picks column widths for the current screen; the actions column also narrows on phones, where it shows icons only. */
export const useResponsiveTable = <T extends ResponsiveColumn>(source: MaybeRefOrGetter<T[]>) => {
  const { isDense, isLaptop } = useScreen()
  const columns = computed(() =>
    toValue(source).map(({ denseWidth, ...column }) => {
      const isNarrow = column.key === 'actions' ? isLaptop.value : isDense.value
      return { ...column, width: isNarrow ? denseWidth : column.width }
    })
  )
  const scroll = computed(() => ({ x: columns.value.reduce((total, { width }) => total + width, 0) }))
  const size = computed(() => (isDense.value ? 'small' : 'large'))
  return { columns, scroll, size }
}
