<script setup lang="ts">
import { imageApi } from '@/api/cases'
import { MAX_IMAGES } from '@/constants/case'
import type { CaseImage } from '@/types'
import { notifyError } from '@/utils/notify'
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { computed, ref } from 'vue'

const images = defineModel<CaseImage[]>({ required: true })

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
const MAX_SIZE_MB = 5

const uploading = ref(false)
const isDisabled = computed(() => uploading.value || images.value.length >= MAX_IMAGES)

const findProblem = (files: File[]) => {
  if (files.some(file => !ACCEPTED_TYPES.includes(file.type))) return 'Chỉ có thể tải lên ảnh JPG, PNG, GIF hoặc WEBP!'
  if (files.some(file => file.size > MAX_SIZE_MB * 1024 * 1024)) return `Kích thước ảnh phải nhỏ hơn ${MAX_SIZE_MB}MB!`
  if (images.value.length + files.length > MAX_IMAGES) {
    return `Chỉ có thể tải lên tối đa ${MAX_IMAGES} ảnh! Hiện tại: ${images.value.length}, đang chọn: ${files.length}`
  }
}

const upload = async (files: File[]) => {
  const problem = findProblem(files)
  if (problem) {
    message.error(problem)
    return
  }
  uploading.value = true
  try {
    const uploaded = await imageApi.upload(files)
    images.value = [...images.value, ...uploaded]
    message.success(`Tải lên thành công ${uploaded.length} ảnh!`)
  } catch (error) {
    notifyError(error, 'Lỗi khi tải ảnh lên')
  } finally {
    uploading.value = false
  }
}

const handleBeforeUpload = (file: File, selection: File[]) => {
  // Called once per file; the whole selection goes up in a single request.
  if (file === selection[selection.length - 1]) upload(selection)
  return false
}

const removeImage = async (image: CaseImage) => {
  try {
    if (image.persisted) await imageApi.remove(image.id)
    images.value = images.value.filter(({ id }) => id !== image.id)
    message.success('Đã xóa ảnh')
  } catch (error) {
    notifyError(error, 'Lỗi khi xóa ảnh')
  }
}
</script>

<template>
  <div class="image-uploader">
    <div v-for="image in images" :key="image.id" class="image-item">
      <img :src="image.url" alt="Ảnh đã tải lên" />
      <a-popconfirm title="Xóa ảnh này?" @confirm="removeImage(image)">
        <a-button class="image-remove" type="primary" danger size="small" aria-label="Xóa ảnh">
          <template #icon><DeleteOutlined /></template>
        </a-button>
      </a-popconfirm>
    </div>
    <a-upload
      :before-upload="handleBeforeUpload"
      :show-upload-list="false"
      :accept="ACCEPTED_TYPES.join(',')"
      :disabled="isDisabled"
      multiple
    >
      <a-button class="upload-button" type="dashed" :disabled="isDisabled" :loading="uploading">
        <template #icon><PlusOutlined /></template>
        {{ uploading ? 'Đang tải lên...' : 'Tải ảnh' }}
      </a-button>
    </a-upload>
  </div>
  <p class="upload-hint">Tối đa {{ MAX_IMAGES }} ảnh, mỗi ảnh dưới {{ MAX_SIZE_MB }}MB. Định dạng: JPG, PNG, GIF, WEBP</p>
</template>

<style scoped>
.image-uploader {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.image-item {
  position: relative;
  width: 100px;
  height: 100px;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 6px;
}

.image-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-remove {
  position: absolute;
  top: 4px;
  right: 4px;
  background: #c93c3c;
}

.upload-button {
  height: 100px;
}

.upload-hint {
  margin-top: 8px;
  font-size: max(12px, calc(var(--font-size) - 2px));
  color: var(--text-secondary);
}
</style>
