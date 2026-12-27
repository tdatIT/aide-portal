<script setup lang="ts">
import ImageUploader from '@/components/form/ImageUploader.vue'
import type { Category, ExamResultDraft, Language, ResultKind } from '@/types'
import { localizedName } from '@/utils/case'
import { computed } from 'vue'

const props = defineProps<{
  kind: ResultKind
  language: Language
  categories: Category[]
  isCategoryLocked?: boolean
  categoryError?: string
}>()
const result = defineModel<ExamResultDraft>({ required: true })

const options = computed(() =>
  props.categories.map(category => ({ value: category.id, label: localizedName(props.language, category) }))
)
const lockedName = computed(
  () => options.value.find(option => option.value === result.value.cateId)?.label ?? 'Không xác định'
)
</script>

<template>
  <a-row :gutter="16">
    <a-col :xs="24" :md="8">
      <a-form-item
        label="Mục khám"
        :required="!isCategoryLocked"
        :validate-status="categoryError && 'error'"
        :help="categoryError"
      >
        <a-input v-if="isCategoryLocked" :value="lockedName" disabled />
        <a-select
          v-else
          v-model:value="result.cateId"
          :options="options"
          show-search
          option-filter-prop="label"
          placeholder="Chọn danh mục khám"
        />
      </a-form-item>
    </a-col>
    <a-col :xs="24" :md="kind === 'paraclinical' ? 13 : 16">
      <a-form-item label="Kết quả">
        <a-textarea v-model:value="result.textResult" auto-size placeholder="Nhập kết quả khám" />
      </a-form-item>
    </a-col>
    <a-col v-if="kind === 'paraclinical'" :xs="24" :md="3">
      <a-form-item label="Tính điểm">
        <a-checkbox v-model:checked="result.score">Có</a-checkbox>
      </a-form-item>
    </a-col>
  </a-row>
  <a-form-item label="Hình ảnh">
    <ImageUploader v-model="result.images" />
  </a-form-item>
</template>
