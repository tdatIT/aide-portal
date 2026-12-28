<script setup lang="ts">
import ErrorPage from '@/components/common/ErrorPage.vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const router = useRouter()
const authStore = useAuthStore()

const signInAgain = () => {
  authStore.signOut()
  router.push('/login')
}
</script>

<template>
  <ErrorPage
    code="403"
    title="Truy cập bị từ chối"
    description="Tài khoản này không có quyền vào trang quản trị. Vui lòng đăng nhập bằng tài khoản khác hoặc liên hệ quản trị viên."
    color="var(--danger)"
    background="linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)"
  >
    <a-button size="large" @click="signInAgain">Đăng nhập lại</a-button>
  </ErrorPage>
</template>
