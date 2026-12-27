<script setup lang="ts">
import { examApi } from '@/api/exams'
import RichTextContent from '@/components/common/RichTextContent.vue'
import type { ExamSession } from '@/types'
import { formatDateTime } from '@/utils/date'
import { getExamStatus, getOverallScore } from '@/utils/exam'
import { notifyError } from '@/utils/notify'
import { computed, ref, watch } from 'vue'

const exam = defineModel<ExamSession | null>({ required: true })
const loading = ref(false)

const isOpen = computed({
  get: () => exam.value !== null,
  set: open => {
    if (!open) exam.value = null
  }
})

const scores = computed(() => exam.value && [
  { label: 'Giao tiếp', value: exam.value.commScore },
  { label: 'Lâm sàng/cận lâm sàng', value: exam.value.clinicalSelectScore },
  { label: 'Chẩn đoán phân biệt', value: exam.value.diffDiagScore },
  { label: 'Chẩn đoán cuối', value: exam.value.finalDiagScore },
  { label: 'Điều trị', value: exam.value.treatmentScore },
  { label: 'Tổng điểm', value: getOverallScore(exam.value).toFixed(2) }
])

// The list endpoint leaves the feedback out, so it is loaded when a row is opened.
watch(() => exam.value?.sessId, async sessId => {
  if (!sessId) return
  loading.value = true
  try {
    const detail = await examApi.get(sessId)
    if (exam.value?.sessId === sessId) exam.value = detail
  } catch (error) {
    notifyError(error, 'Không tải được phản hồi của lượt kiểm tra')
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <a-modal v-model:open="isOpen" title="Chi tiết lượt kiểm tra" width="900px" :footer="null">
    <a-spin v-if="exam" :spinning="loading">
      <a-descriptions :column="{ xs: 1, md: 2 }" bordered>
        <a-descriptions-item label="SessionID"><a-tag color="blue">{{ exam.sessId }}</a-tag></a-descriptions-item>
        <a-descriptions-item label="PatientID">{{ exam.patientId }}</a-descriptions-item>
        <a-descriptions-item label="Email">{{ exam.username || 'N/A' }}</a-descriptions-item>
        <a-descriptions-item label="Trạng thái">
          <a-tag :color="getExamStatus(exam).color">{{ getExamStatus(exam).text }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="Thời gian bắt đầu">{{ formatDateTime(exam.startedAt) }}</a-descriptions-item>
        <a-descriptions-item label="Thời gian hết hạn">{{ formatDateTime(exam.expiresAt) }}</a-descriptions-item>
        <a-descriptions-item label="Thời gian hoàn thành">
          {{ formatDateTime(exam.finishedAt, 'Chưa hoàn thành') }}
        </a-descriptions-item>
        <a-descriptions-item label="Thời gian tạo">{{ formatDateTime(exam.createdAt) }}</a-descriptions-item>
      </a-descriptions>

      <a-divider>Điểm số chi tiết</a-divider>
      <a-descriptions :column="{ xs: 1, md: 2 }" bordered>
        <a-descriptions-item v-for="score in scores" :key="score.label" :label="score.label">
          {{ score.value }}
        </a-descriptions-item>
      </a-descriptions>

      <template v-if="exam.aiFeedback">
        <a-divider>Phản hồi từ AI</a-divider>
        <RichTextContent :html="exam.aiFeedback" />
      </template>
      <template v-if="exam.selectionFeedback">
        <a-divider>Phản hồi lựa chọn</a-divider>
        <RichTextContent :html="exam.selectionFeedback" />
      </template>
    </a-spin>
  </a-modal>
</template>
