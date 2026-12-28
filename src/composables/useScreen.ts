import { computed, readonly, ref } from 'vue'

const useMedia = (query: string) => {
  const media = window.matchMedia(query)
  const matches = ref(media.matches)
  media.addEventListener('change', event => (matches.value = event.matches))
  return readonly(matches)
}

const isMobile = useMedia('(max-width: 991.98px)')
const isCompact = useMedia('(max-width: 1199.98px)')
const isLaptop = useMedia('(max-width: 1439.98px)')
const isWide = useMedia('(min-width: 2560px)')
const isUltraWide = useMedia('(min-width: 3840px)')

const isDense = computed(() => isLaptop.value && !isMobile.value)
const fontSize = computed(() => {
  if (isUltraWide.value) return 18
  if (isWide.value) return 16
  if (!isDense.value) return 14
  return isCompact.value ? 12 : 13
})

/** Shared screen tiers. `isDense` covers laptop widths, where text and columns shrink. */
export const useScreen = () => ({ isMobile, isCompact, isLaptop, isDense, isWide, fontSize })
