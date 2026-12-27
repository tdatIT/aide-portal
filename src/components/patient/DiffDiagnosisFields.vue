<script setup lang="ts">
import type { DiffDiagnosisDraft } from '@/types'

const diagnosis = defineModel<DiffDiagnosisDraft>({ required: true })
</script>

<template>
  <a-row :gutter="16">
    <a-col :xs="24" :md="20">
      <a-form-item label="Chẩn đoán">
        <a-input v-model:value="diagnosis.name" :maxlength="100" placeholder="Nhập chẩn đoán phân biệt" />
      </a-form-item>
    </a-col>
    <a-col :xs="24" :md="4">
      <a-form-item label="Tính điểm">
        <a-checkbox v-model:checked="diagnosis.score">Có</a-checkbox>
      </a-form-item>
    </a-col>
  </a-row>
</template>
