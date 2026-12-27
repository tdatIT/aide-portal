<script setup lang="ts">
const finalDiagnosis = defineModel<string>('finalDiagnosis', { required: true })
const treatment = defineModel<string>('treatment', { required: true })
</script>

<template>
  <a-row :gutter="16">
    <a-col :xs="24" :md="12">
      <a-form-item label="Chẩn đoán cuối cùng">
        <a-textarea v-model:value="finalDiagnosis" :rows="3" :maxlength="150" show-count placeholder="Nhập chẩn đoán cuối cùng" />
      </a-form-item>
    </a-col>
    <a-col :xs="24" :md="12">
      <a-form-item label="Điều trị">
        <a-textarea v-model:value="treatment" :rows="3" :maxlength="1000" show-count placeholder="Nhập phương pháp điều trị" />
      </a-form-item>
    </a-col>
  </a-row>
</template>
