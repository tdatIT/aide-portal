<script setup lang="ts">
import PageHeader from '@/components/common/PageHeader.vue'
import CategoryTable from '@/components/patient/CategoryTable.vue'
</script>

<template>
  <PageHeader :title="$t('menu.medicalCategories')" description="Quản lý danh mục khám bệnh/xét nghiệm" />
  <a-space direction="vertical" size="large" class="tables">
    <CategoryTable kind="clinical" />
    <CategoryTable kind="paraclinical" />
  </a-space>
</template>

<style scoped>
.tables {
  width: 100%;
}
</style>
