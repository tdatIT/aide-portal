<script setup lang="ts">
import type { CaseImage } from '@/types'

withDefaults(defineProps<{ images: CaseImage[]; size?: number }>(), { size: 80 })
</script>

<template>
  <a-image-preview-group>
    <a-space wrap>
      <a-image v-for="image in images" :key="image.id" :src="image.url" :width="size" :height="size" class="thumbnail" />
    </a-space>
  </a-image-preview-group>
</template>

<style scoped>
:deep(.thumbnail) {
  object-fit: cover;
  border-radius: 4px;
}
</style>
