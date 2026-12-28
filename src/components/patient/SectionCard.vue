<script setup lang="ts">
import { PlusOutlined } from '@ant-design/icons-vue'
import type { Component } from 'vue'

defineProps<{ title: string; icon?: Component; addLabel?: string; isEmpty?: boolean; emptyText?: string }>()
defineEmits<{ add: [] }>()
</script>

<template>
  <a-card class="surface-card section-card">
    <template #title>
      <a-space>
        <component :is="icon" v-if="icon" class="section-icon" />
        <span>{{ title }}</span>
      </a-space>
    </template>
    <template v-if="addLabel" #extra>
      <a-button type="primary" size="small" @click="$emit('add')">
        <template #icon><PlusOutlined /></template>
        {{ addLabel }}
      </a-button>
    </template>
    <p v-if="isEmpty" class="empty-section">{{ emptyText }} Nhấn "{{ addLabel }}" để bắt đầu.</p>
    <slot />
  </a-card>
</template>

<style scoped>
.section-card {
  margin-bottom: var(--space);
}

.section-icon {
  font-size: calc(var(--font-size) * 1.3);
  color: var(--primary);
}

.empty-section {
  padding: 40px 20px;
  text-align: center;
  color: var(--text-secondary);
  background: var(--bg-muted);
  border: 1px dashed var(--border);
  border-radius: 4px;
}
</style>
