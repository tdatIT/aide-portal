<script setup lang="ts">
import { useScreen } from '@/composables/useScreen'
import { useAppStore } from '@/stores/app'
import type { ExamDayStats } from '@/types'
import { CategoryScale, Chart, type ChartOptions, Legend, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Legend, Tooltip)

const props = defineProps<{ days: ExamDayStats[] }>()

const SERIES = [
  { label: 'Tổng số', key: 'totalCount', color: '#1890ff' },
  { label: 'Hoàn thành', key: 'completedCount', color: '#52c41a' },
  { label: 'Đang thực hiện', key: 'processingCount', color: '#fa8c16' },
  { label: 'Hết hạn', key: 'expiredCount', color: '#ff4d4f' }
] as const

const appStore = useAppStore()
const { fontSize } = useScreen()
const canvas = ref<HTMLCanvasElement>()
let chart: Chart | undefined

const buildData = () => ({
  labels: props.days.map(({ date }) => date.slice(5, 10).split('-').reverse().join('/')),
  datasets: SERIES.map(({ label, key, color }) => ({
    label,
    data: props.days.map(day => day[key]),
    borderColor: color,
    backgroundColor: color
  }))
})

const buildOptions = (): ChartOptions<'line'> => {
  const color = appStore.isDark ? 'rgba(255, 255, 255, 0.65)' : '#666'
  const grid = { color: appStore.isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.1)' }
  const font = { size: fontSize.value - 1 }
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: { legend: { labels: { color, font } } },
    scales: {
      x: { grid, ticks: { color, font } },
      y: { grid, beginAtZero: true, ticks: { color, font, precision: 0 } }
    }
  }
}

onMounted(() => {
  chart = new Chart(canvas.value!, {
    type: 'line',
    data: buildData(),
    options: buildOptions()
  })
})

watch(() => props.days, () => {
  chart!.data = buildData()
  chart!.update()
})

watch([() => appStore.isDark, fontSize], () => {
  chart!.options = buildOptions()
  chart!.update()
})

onBeforeUnmount(() => chart?.destroy())
</script>

<template>
  <div class="chart">
    <canvas ref="canvas" role="img" aria-label="Biểu đồ số bài kiểm tra theo ngày" />
  </div>
</template>

<style scoped>
.chart {
  position: relative;
  height: clamp(260px, 36vh, 720px);
}
</style>
