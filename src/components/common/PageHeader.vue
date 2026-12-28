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
  margin-bottom: var(--space);
}

h1 {
  margin-bottom: 8px;
  font-size: calc(var(--font-size) * 2);
  font-weight: 600;
  color: var(--primary);
}

p {
  font-size: calc(var(--font-size) * 1.15);
  color: var(--text-secondary);
}

@media (max-width: 767px) {
  h1 {
    font-size: 22px;
  }
}
</style>
