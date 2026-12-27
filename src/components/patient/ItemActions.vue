<script setup lang="ts">
import { DeleteOutlined, SaveOutlined } from '@ant-design/icons-vue'

defineProps<{ saving?: boolean; savable?: boolean }>()
defineEmits<{ save: []; remove: [] }>()
</script>

<template>
  <a-space>
    <a-button v-if="savable" type="primary" :loading="saving" @click="$emit('save')">
      <template #icon><SaveOutlined /></template>
      Lưu
    </a-button>
    <a-popconfirm v-if="savable" title="Bạn có chắc chắn muốn xóa?" @confirm="$emit('remove')">
      <a-button danger>
        <template #icon><DeleteOutlined /></template>
        Xóa
      </a-button>
    </a-popconfirm>
    <a-button v-else danger @click="$emit('remove')">
      <template #icon><DeleteOutlined /></template>
      Xóa
    </a-button>
  </a-space>
</template>
