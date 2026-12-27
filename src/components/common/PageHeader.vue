<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>

<template>
  <header class="page-header">
    <h1>{{ title }} <slot name="tags" /></h1>
    <p v-if="description">{{ description }}</p>
  </header>
</template>

<style scoped>
.page-header {
  margin-bottom: 24px;
}

h1 {
  margin-bottom: 8px;
  font-size: 28px;
  font-weight: 600;
  color: var(--primary);
}

p {
  font-size: 16px;
  color: var(--text-secondary);
}

@media (max-width: 767px) {
  h1 {
    font-size: 22px;
  }
}
</style>
