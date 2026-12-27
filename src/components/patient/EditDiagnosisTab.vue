<script setup lang="ts">
import { caseApi } from '@/api/cases'
import type { CaseDetail } from '@/types'
import { notifyError } from '@/utils/notify'
import { message } from 'ant-design-vue'
import { reactive, ref } from 'vue'
import DiagnosisFields from './DiagnosisFields.vue'
import SectionCard from './SectionCard.vue'

const props = defineProps<{ caseData: CaseDetail }>()

const form = reactive({
  finalDiagnosis: props.caseData.finalDiagnosis?.name ?? '',
  treatment: props.caseData.treatment?.treatmentNotes ?? ''
})
const submitting = ref(false)

const save = async () => {
  submitting.value = true
  try {
    await caseApi.updateDiagnosis(props.caseData.id, form)
    message.success('Cập nhật chẩn đoán thành công')
  } catch (error) {
    notifyError(error, 'Lỗi khi cập nhật chẩn đoán')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <SectionCard title="Thông tin chẩn đoán">
    <a-form layout="vertical">
      <DiagnosisFields v-model:final-diagnosis="form.finalDiagnosis" v-model:treatment="form.treatment" />
      <a-space>
        <a-button type="primary" :loading="submitting" @click="save">Cập nhật chẩn đoán</a-button>
        <a-button @click="$router.push(`/patient/cases/${caseData.id}`)">Hủy</a-button>
      </a-space>
    </a-form>
  </SectionCard>
</template>
