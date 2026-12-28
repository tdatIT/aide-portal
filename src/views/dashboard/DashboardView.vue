<script setup lang="ts">
import { examApi } from '@/api/exams'
import { statsApi } from '@/api/stats'
import PageHeader from '@/components/common/PageHeader.vue'
import ExamStatsChart from '@/components/dashboard/ExamStatsChart.vue'
import type { ExamDayStats } from '@/types'
import { toLocalTime } from '@/utils/date'
import { notifyError } from '@/utils/notify'
import { ExperimentOutlined, PlusOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons-vue'
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

const CHART_DAYS = 7

const cards = reactive([
  { title: 'dashboard.totalUsers', icon: () => TeamOutlined, color: 'var(--series-total)', load: statsApi.totalUsers },
  { title: 'dashboard.onlineUsers', icon: () => UserOutlined, color: 'var(--series-completed)', load: statsApi.onlineUsers },
  { title: 'dashboard.runningExams', icon: () => ExperimentOutlined, color: 'var(--purple)', load: statsApi.runningExams },
  { title: 'dashboard.newUsers', icon: () => PlusOutlined, color: 'var(--series-processing)', load: statsApi.newUsers }
].map(card => ({ ...card, value: '—' as number | string, loading: true })))

const examDays = ref<ExamDayStats[]>([])
const hasExams = computed(() => examDays.value.some(day => day.totalCount > 0))
const isChartLoading = ref(true)

const loadCard = async (card: (typeof cards)[number]) => {
  try {
    card.value = await card.load()
  } catch (error) {
    notifyError(error, 'Lỗi khi tải số liệu tổng quan')
  } finally {
    card.loading = false
  }
}

const loadExamDays = async () => {
  const dates = Array.from({ length: CHART_DAYS }, (_, index) =>
    toLocalTime().subtract(CHART_DAYS - 1 - index, 'day').format('YYYY-MM-DD')
  )
  try {
    const stats = await examApi.dailyStats({ from_date: dates[0], to_date: dates[CHART_DAYS - 1] })
    examDays.value = dates.map(date => {
      const day = stats.find(item => item.date.startsWith(date))
      const { totalCount = 0, completedCount = 0, processingCount = 0, expiredCount = 0 } = day ?? {}
      // The API counts expired sessions as processing too.
      return { date, totalCount, completedCount, expiredCount, processingCount: processingCount - expiredCount }
    })
  } catch (error) {
    notifyError(error, 'Lỗi khi tải thống kê bài kiểm tra')
  } finally {
    isChartLoading.value = false
  }
}

const getClock = () => `Thời gian hiện tại: ${toLocalTime().format('HH:mm:ss')} UTC+7`
const clock = ref(getClock())
const timer = setInterval(() => (clock.value = getClock()), 1000)

onMounted(() => {
  cards.forEach(loadCard)
  loadExamDays()
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <PageHeader :title="$t('menu.dashboard')" :description="clock" />
  <a-row :gutter="[16, 16]">
    <a-col v-for="card in cards" :key="card.title" :xs="24" :sm="12" :lg="6">
      <a-card class="surface-card" :aria-busy="card.loading">
        <a-statistic :title="$t(card.title)" :value="card.value" :value-style="{ color: card.color }">
          <template #prefix><component :is="card.icon()" /></template>
          <template v-if="card.loading" #formatter><span class="value-placeholder" /></template>
        </a-statistic>
      </a-card>
    </a-col>
    <a-col :span="24">
      <a-card class="surface-card" title="Thống kê bài kiểm tra (7 ngày gần đây)">
        <div class="chart-area" :aria-busy="isChartLoading">
          <div v-if="isChartLoading" class="chart-placeholder" />
          <ExamStatsChart v-else-if="hasExams" :days="examDays" />
          <a-empty v-else description="Không có dữ liệu thống kê" />
        </div>
      </a-card>
    </a-col>
  </a-row>
</template>

<style scoped>
.value-placeholder {
  display: inline-block;
  width: 2.5em;
  height: 0.8em;
}

.value-placeholder,
.chart-placeholder {
  background: var(--border);
  border-radius: 4px;
  animation: pulse 1.4s ease-in-out infinite;
}

.chart-area {
  display: grid;
  align-items: center;
  height: clamp(260px, 36vh, 720px);
}

.chart-placeholder {
  height: 100%;
  opacity: 0.4;
}

@keyframes pulse {
  50% {
    opacity: 0.3;
  }
}

@media (prefers-reduced-motion: reduce) {
  .value-placeholder,
  .chart-placeholder {
    animation: none;
  }
}
</style>
