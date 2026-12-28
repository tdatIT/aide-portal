<script setup lang="ts">
import { useScreen } from '@/composables/useScreen'
import { useAppStore } from '@/stores/app'
import type { ExamDayStats } from '@/types'
import { CategoryScale, Chart, type ChartOptions, Legend, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Legend, Tooltip)

const props = defineProps<{ days: ExamDayStats[] }>()

const SERIES = [
  { label: 'Tổng số', key: 'totalCount', color: '--series-total' },
  { label: 'Hoàn thành', key: 'completedCount', color: '--series-completed' },
  { label: 'Đang thực hiện', key: 'processingCount', color: '--series-processing' },
  { label: 'Hết hạn', key: 'expiredCount', color: '--series-expired' }
] as const

const appStore = useAppStore()
const { fontSize } = useScreen()
const canvas = ref<HTMLCanvasElement>()
let chart: Chart | undefined

const readColor = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

const buildData = () => ({
  labels: props.days.map(({ date }) => date.slice(5, 10).split('-').reverse().join('/')),
  datasets: SERIES.map(({ label, key, color }) => ({
    label,
    data: props.days.map(day => day[key]),
    borderColor: readColor(color),
    backgroundColor: readColor(color),
    borderWidth: 2,
    pointRadius: 4
  }))
})

const buildOptions = (): ChartOptions<'line'> => {
  const color = readColor('--chart-text')
  const grid = { color: readColor('--chart-grid') }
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
  chart!.data = buildData()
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
