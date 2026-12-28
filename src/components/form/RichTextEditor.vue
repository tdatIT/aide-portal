<script setup lang="ts">
import DOMPurify from 'dompurify'
import Quill from 'quill'
import 'quill/dist/quill.snow.css'
import { onMounted, ref, watch } from 'vue'

const props = defineProps<{ placeholder?: string }>()
const model = defineModel<string>({ default: '' })

const TOOLBAR = [
  ['bold', 'italic', 'underline', 'strike'],
  ['blockquote', 'code-block'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  [{ script: 'sub' }, { script: 'super' }],
  [{ indent: '-1' }, { indent: '+1' }],
  [{ size: ['small', false, 'large', 'huge'] }],
  [{ header: [1, 2, 3, 4, 5, 6, false] }],
  [{ color: [] }, { background: [] }],
  [{ font: [] }],
  [{ align: [] }],
  ['clean'],
  ['link', 'image']
]

const container = ref<HTMLElement>()
let quill: Quill | undefined

const setContent = (html: string) => {
  quill!.setContents(quill!.clipboard.convert({ html: DOMPurify.sanitize(html) }), 'silent')
}

onMounted(() => {
  quill = new Quill(container.value!, {
    theme: 'snow',
    placeholder: props.placeholder,
    modules: { toolbar: TOOLBAR }
  })
  setContent(model.value ?? '')
  quill.on('text-change', () => {
    const isEmpty = quill!.getLength() <= 1
    model.value = isEmpty ? '' : quill!.root.innerHTML
  })
})

watch(model, html => {
  if (!quill || html === quill.root.innerHTML || (!html && quill.getLength() <= 1)) return
  setContent(html ?? '')
})
</script>

<template>
  <div class="rich-text-editor">
    <div ref="container" />
  </div>
</template>

<style scoped>
.rich-text-editor {
  border: 1px solid var(--border);
  border-radius: 6px;
}

.rich-text-editor:focus-within {
  border-color: var(--primary);
}

:deep(.ql-toolbar) {
  border: none;
  border-bottom: 1px solid var(--border);
  border-radius: 6px 6px 0 0;
  background: var(--bg-muted);
}

:deep(.ql-container) {
  border: none;
}

:deep(.ql-editor) {
  min-height: 200px;
  font-size: var(--font-size);
  line-height: 1.5;
}

:deep(.ql-editor.ql-blank::before) {
  font-style: normal;
  color: var(--text-secondary);
}
</style>
