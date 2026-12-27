<script setup lang="ts">
import ImageGrid from '@/components/common/ImageGrid.vue'
import { RESULT_KINDS } from '@/constants/case'
import type { ExamResult, Language, ResultKind } from '@/types'
import { localizedName } from '@/utils/case'

defineProps<{ kind: ResultKind; language: Language; results: ExamResult[] | null }>()
</script>

<template>
  <a-empty v-if="!results?.length" :description="RESULT_KINDS[kind].empty" />
  <a-card
    v-for="result in results"
    v-else
    :key="result.id"
    type="inner"
    size="small"
    class="result-card"
    :title="localizedName(language, { nameVi: result.testNameVi, nameEn: result.testNameEn })"
  >
    <p class="pre-line"><strong>Kết quả:</strong> {{ result.textResult || 'N/A' }}</p>
    <p v-if="result.notes" class="pre-line"><strong>Ghi chú:</strong> {{ result.notes }}</p>
    <p v-if="kind === 'paraclinical'">
      <strong>Tính điểm:</strong>
      <a-tag :color="result.score ? 'green' : 'red'">{{ result.score ? 'Có' : 'Không' }}</a-tag>
    </p>
    <ImageGrid v-if="result.images?.length" :images="result.images" />
  </a-card>
</template>

<style scoped>
.result-card {
  margin-bottom: 16px;
}

p {
  margin-bottom: 8px;
}
</style>
