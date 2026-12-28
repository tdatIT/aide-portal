<script setup lang="ts">
import { examApi, type DateRange } from '@/api/exams'
import PageHeader from '@/components/common/PageHeader.vue'
import RowAction from '@/components/common/RowAction.vue'
import ExamDetailModal from '@/components/exam/ExamDetailModal.vue'
import { usePagination } from '@/composables/usePagination'
import { useResponsiveTable } from '@/composables/useResponsiveTable'
import type { ExamSession } from '@/types'
import { formatDateTime, toLocalTime } from '@/utils/date'
import { exportExams, getExamStatus, getOverallScore } from '@/utils/exam'
import { notifyError } from '@/utils/notify'
import { DownloadOutlined, EyeOutlined, ReloadOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import type { Dayjs } from 'dayjs'
import { onMounted, ref } from 'vue'

const exams = ref<ExamSession[]>([])
const loading = ref(false)
const exporting = ref(false)
const range = ref<[Dayjs, Dayjs] | null>(null)
const selectedExam = ref<ExamSession | null>(null)
const pagination = usePagination('lượt kiểm tra', 15)

const { columns, scroll, size } = useResponsiveTable([
  { title: 'SessionID', dataIndex: 'sessId', key: 'sessId', width: 175, denseWidth: 160 },
  { title: 'PatientID', dataIndex: 'patientId', key: 'patientId', width: 100, denseWidth: 80 },
  { title: 'Email', dataIndex: 'username', key: 'username', width: 220, denseWidth: 180 },
  { title: 'Bắt đầu', key: 'startedAt', width: 165, denseWidth: 125 },
  { title: 'Trạng thái', key: 'status', width: 120, denseWidth: 105 },
  { title: 'Điểm tổng', key: 'overallScore', width: 110, denseWidth: 85 },
  { title: 'Hành động', key: 'actions', width: 120, denseWidth: 85, fixed: 'right' }
])

// The API compares timestamps with midnight of to_date, so the day after is sent to include the last day.
const getDateRange = (): DateRange =>
  range.value
    ? { from_date: range.value[0].format('YYYY-MM-DD'), to_date: range.value[1].add(1, 'day').format('YYYY-MM-DD') }
    : {}

const load = async () => {
  loading.value = true
  try {
    const { items, total } = await examApi.list({
      ...getDateRange(), page: pagination.current, size: pagination.pageSize
    })
    exams.value = items
    pagination.total = total
  } catch (error) {
    notifyError(error, 'Có lỗi xảy ra khi tải dữ liệu')
  } finally {
    loading.value = false
  }
}

const reloadFromStart = () => {
  pagination.current = 1
  load()
}

const handleTableChange = ({ current, pageSize }: { current: number; pageSize: number }) => {
  Object.assign(pagination, { current, pageSize })
  load()
}

const handleExport = async () => {
  exporting.value = true
  try {
    const all = await examApi.listAll(getDateRange())
    if (!all.length) {
      message.warning('Không có dữ liệu để xuất')
      return
    }
    await exportExams(all, `exam-executions-${toLocalTime().format('YYYY-MM-DD-HH-mm-ss')}.xlsx`)
    message.success(`Đã xuất thành công ${all.length} bản ghi`)
  } catch (error) {
    notifyError(error, 'Có lỗi xảy ra khi xuất file Excel')
  } finally {
    exporting.value = false
  }
}

onMounted(load)
</script>

<template>
  <PageHeader :title="$t('menu.examExecutions')" description="Theo dõi và quản lý các lượt thực hiện kiểm tra của người dùng" />
  <a-card class="surface-card">
    <div class="table-toolbar">
      <a-range-picker
        v-model:value="range"
        :placeholder="['Từ ngày', 'Đến ngày']"
        format="DD/MM/YYYY"
        allow-clear
        @change="reloadFromStart"
      />
      <a-space>
        <a-button type="primary" :loading="exporting" @click="handleExport">
          <template #icon><DownloadOutlined /></template>
          Xuất Excel
        </a-button>
        <a-button :loading="loading" @click="load">
          <template #icon><ReloadOutlined /></template>
          Tải lại
        </a-button>
      </a-space>
    </div>
    <a-table
      :columns="columns"
      :data-source="exams"
      :loading="loading"
      :pagination="pagination"
      :scroll="scroll"
      :size="size"
      row-key="sessId"
      @change="handleTableChange"
    >
      <template #bodyCell="{ column, record }">
        <a-tag v-if="column.key === 'status'" :color="getExamStatus(record as ExamSession).color">
          {{ getExamStatus(record as ExamSession).text }}
        </a-tag>
        <template v-else-if="column.key === 'overallScore'">{{ getOverallScore(record as ExamSession).toFixed(2) }}</template>
        <template v-else-if="column.key === 'startedAt'">{{ formatDateTime(record.startedAt) }}</template>
        <RowAction
          v-else-if="column.key === 'actions'"
          label="Chi tiết"
          :icon="EyeOutlined"
          @click="selectedExam = record as ExamSession"
        />
      </template>
    </a-table>
  </a-card>
  <ExamDetailModal v-model="selectedExam" />
</template>
