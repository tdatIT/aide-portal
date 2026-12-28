<script setup lang="ts">
import ErrorPage from '@/components/common/ErrorPage.vue'
</script>

<template>
  <ErrorPage
    code="404"
    title="Trang không tìm thấy"
    description="Xin lỗi, trang bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển."
    color="var(--primary)"
    background="linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)"
  >
    <a-button size="large" @click="$router.back()">Quay lại</a-button>
  </ErrorPage>
</template>
