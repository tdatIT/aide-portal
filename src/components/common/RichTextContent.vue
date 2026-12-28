<script setup lang="ts">
import DOMPurify from 'dompurify'
import 'quill/dist/quill.snow.css'
import { computed } from 'vue'

const props = defineProps<{ html?: string | null }>()
const safeHtml = computed(() => DOMPurify.sanitize(props.html || 'N/A'))
</script>

<template>
  <div class="ql-snow">
    <div class="ql-editor rich-text" v-html="safeHtml" />
  </div>
</template>

<style scoped>
.rich-text {
  height: auto;
  padding: 0;
  font-size: var(--font-size);
  overflow-wrap: anywhere;
}

.rich-text :deep(img) {
  max-width: 100%;
}
</style>
