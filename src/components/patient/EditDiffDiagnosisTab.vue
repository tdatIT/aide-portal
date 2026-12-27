<script setup lang="ts">
import { caseApi, diffDiagnosisApi } from '@/api/cases'
import type { CaseDetail, DiffDiagnosisDraft } from '@/types'
import { createDiffDraft, toDiffDraft } from '@/utils/case'
import { notifyError } from '@/utils/notify'
import { message } from 'ant-design-vue'
import { ref } from 'vue'
import DiffDiagnosisFields from './DiffDiagnosisFields.vue'
import ItemActions from './ItemActions.vue'
import SectionCard from './SectionCard.vue'

const props = defineProps<{ caseData: CaseDetail }>()
const diagnoses = ref<DiffDiagnosisDraft[]>((props.caseData.diffDiagnosis ?? []).map(toDiffDraft))

const assignCreatedId = async (diagnosis: DiffDiagnosisDraft) => {
  const known = new Set(diagnoses.value.map(({ id }) => id))
  const { diffDiagnosis } = await caseApi.get(props.caseData.id)
  diagnosis.id = diffDiagnosis?.find(({ id, name }) => !known.has(id) && name === diagnosis.name)?.id
}

const save = async (diagnosis: DiffDiagnosisDraft) => {
  if (!diagnosis.name.trim()) {
    message.warning('Vui lòng nhập tên chẩn đoán')
    return
  }
  diagnosis.saving = true
  try {
    if (diagnosis.id) {
      await diffDiagnosisApi.update(diagnosis)
    } else {
      await diffDiagnosisApi.create(props.caseData.id, diagnosis)
      await assignCreatedId(diagnosis)
    }
    message.success('Lưu chẩn đoán phân biệt thành công')
  } catch (error) {
    notifyError(error, 'Lỗi khi lưu chẩn đoán phân biệt')
  } finally {
    diagnosis.saving = false
  }
}

const remove = async (diagnosis: DiffDiagnosisDraft) => {
  try {
    if (diagnosis.id) {
      await diffDiagnosisApi.remove(diagnosis.id)
      message.success('Xóa chẩn đoán phân biệt thành công')
    }
    diagnoses.value = diagnoses.value.filter(({ key }) => key !== diagnosis.key)
  } catch (error) {
    notifyError(error, 'Lỗi khi xóa chẩn đoán phân biệt')
  }
}
</script>

<template>
  <SectionCard
    title="Danh sách chẩn đoán phân biệt"
    add-label="Thêm chẩn đoán"
    :is-empty="!diagnoses.length"
    empty-text="Chưa có chẩn đoán phân biệt nào."
    @add="diagnoses.push(createDiffDraft())"
  >
    <a-form v-for="(diagnosis, index) in diagnoses" :key="diagnosis.key" layout="vertical" class="result-item">
      <DiffDiagnosisFields v-model="diagnoses[index]" />
      <ItemActions savable :saving="diagnosis.saving" @save="save(diagnosis)" @remove="remove(diagnosis)" />
    </a-form>
  </SectionCard>
</template>
