<script setup lang="ts">
import { caseApi, resultApi } from '@/api/cases'
import { RESULT_KINDS } from '@/constants/case'
import type { CaseDetail, Category, ExamResultDraft, ResultKind } from '@/types'
import { createResultDraft, toPersistedImages, toResultDraft } from '@/utils/case'
import { notifyError } from '@/utils/notify'
import { message } from 'ant-design-vue'
import { ref } from 'vue'
import ItemActions from './ItemActions.vue'
import ResultFields from './ResultFields.vue'
import SectionCard from './SectionCard.vue'

const props = defineProps<{ kind: ResultKind; caseData: CaseDetail; categories: Category[] }>()

const { label } = RESULT_KINDS[props.kind]
const readResults = (detail: CaseDetail) =>
  (props.kind === 'clinical' ? detail.clinicalResult : detail.paraclinicalResult) ?? []

const results = ref<ExamResultDraft[]>(readResults(props.caseData).map(toResultDraft))
const draft = ref<ExamResultDraft>(createResultDraft())
const isModalOpen = ref(false)
const creating = ref(false)
const categoryError = ref<string>()

const openModal = () => {
  draft.value = createResultDraft()
  categoryError.value = undefined
  isModalOpen.value = true
}

const appendNewResults = async () => {
  const known = new Set(results.value.map(({ id }) => id))
  const latest = readResults(await caseApi.get(props.caseData.id))
  results.value.push(...latest.filter(({ id }) => !known.has(id)).map(toResultDraft))
}

const create = async () => {
  categoryError.value = draft.value.cateId ? undefined : 'Vui lòng chọn danh mục khám'
  if (categoryError.value) return
  creating.value = true
  try {
    await resultApi.create(props.kind, props.caseData.id, draft.value)
    isModalOpen.value = false
    message.success(`Thêm kết quả ${label} thành công`)
    await appendNewResults()
  } catch (error) {
    notifyError(error, `Lỗi khi thêm kết quả ${label}`)
  } finally {
    creating.value = false
  }
}

const save = async (result: ExamResultDraft) => {
  result.saving = true
  try {
    await resultApi.update(props.kind, result)
    result.images = toPersistedImages(result.images)
    message.success(`Lưu kết quả ${label} thành công`)
  } catch (error) {
    notifyError(error, `Lỗi khi lưu kết quả ${label}`)
  } finally {
    result.saving = false
  }
}

const remove = async (result: ExamResultDraft) => {
  try {
    await resultApi.remove(props.kind, result.id!)
    results.value = results.value.filter(({ key }) => key !== result.key)
    message.success(`Xóa kết quả ${label} thành công`)
  } catch (error) {
    notifyError(error, `Lỗi khi xóa kết quả ${label}`)
  }
}
</script>

<template>
  <SectionCard
    :title="`Kết quả ${label}`"
    add-label="Thêm mục khám"
    :is-empty="!results.length"
    :empty-text="`Chưa có mục ${label} nào.`"
    @add="openModal"
  >
    <a-form v-for="(result, index) in results" :key="result.key" layout="vertical" class="result-item">
      <ResultFields
        v-model="results[index]"
        :kind="kind"
        :language="caseData.language"
        :categories="categories"
        is-category-locked
      />
      <ItemActions savable :saving="result.saving" @save="save(result)" @remove="remove(result)" />
    </a-form>
  </SectionCard>

  <a-modal
    v-model:open="isModalOpen"
    :title="`Thêm kết quả ${label}`"
    :confirm-loading="creating"
    width="800px"
    destroy-on-close
    @ok="create"
  >
    <a-form layout="vertical">
      <ResultFields
        v-model="draft"
        :kind="kind"
        :language="caseData.language"
        :categories="categories"
        :category-error="categoryError"
      />
    </a-form>
  </a-modal>
</template>
