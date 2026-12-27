<template>
  <a-result status="404" title="Không tìm thấy ca bệnh" sub-title="Ca bệnh không tồn tại hoặc đã bị xóa.">
    <template #extra>
      <a-button type="primary" @click="$router.push('/patient/cases')">Về danh sách ca bệnh</a-button>
    </template>
  </a-result>
</template>
