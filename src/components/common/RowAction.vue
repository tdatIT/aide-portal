<script setup lang="ts">
import { useScreen } from '@/composables/useScreen'
import type { Component } from 'vue'

defineProps<{ label: string; icon: Component }>()
const { isLaptop } = useScreen()
</script>

<template>
  <a-button type="text" size="small" :aria-label="label" :title="isLaptop ? label : undefined">
    <template #icon><component :is="icon" /></template>
    <template v-if="!isLaptop" #default>{{ label }}</template>
  </a-button>
</template>
