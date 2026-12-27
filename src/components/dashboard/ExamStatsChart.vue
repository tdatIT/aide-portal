<script setup lang="ts">
import type { ExamDayStats } from '@/types'
import { CategoryScale, Chart, Legend, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

Chart.register(CategoryScale, LinearScale, LineController, LineElement, PointElement, Legend, Tooltip)
Chart.defaults.color = '#8c8c8c'

const props = defineProps<{ days: ExamDayStats[] }>()

const SERIES = [
  { label: 'Tổng số', key: 'totalCount', color: '#1890ff' },
  { label: 'Hoàn thành', key: 'completedCount', color: '#52c41a' },
  { label: 'Đang thực hiện', key: 'processingCount', color: '#fa8c16' },
  { label: 'Hết hạn', key: 'expiredCount', color: '#ff4d4f' }
] as const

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

onMounted(() => {
  chart = new Chart(canvas.value!, {
    type: 'line',
    data: buildData(),
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
    }
  })
})

watch(() => props.days, () => {
  chart!.data = buildData()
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
  height: 300px;
}
</style>
