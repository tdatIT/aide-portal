<script setup lang="ts">
import { authApi } from '@/api/auth'
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import type { AuthData } from '@/types'
import { LockOutlined, UserOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { isAxiosError } from 'axios'
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

interface GoogleIdentity {
  initialize(options: object): void
  renderButton(parent: HTMLElement, options: object): void
  cancel(): void
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleIdentity } }
  }
}

const GOOGLE_SCRIPT = 'https://accounts.google.com/gsi/client'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()

const form = reactive({ username: '', password: '' })
const loading = ref(false)
const googleButton = ref<HTMLElement>()

const rules = {
  username: [{ required: true, message: 'Vui lòng nhập tên đăng nhập', trigger: 'blur' }],
  password: [{ required: true, message: 'Vui lòng nhập mật khẩu', trigger: 'blur' }]
}

const getErrorMessage = (error: unknown) => {
  const status = isAxiosError(error) ? error.response?.status : undefined
  if (!status) return 'Lỗi kết nối mạng'
  if (status === 401 || status === 403) return 'Tên đăng nhập hoặc mật khẩu không chính xác'
  return status >= 500 ? 'Hệ thống đang gặp sự cố. Vui lòng thử lại sau' : 'Đăng nhập thất bại'
}

const finishSignIn = async (data: AuthData) => {
  authStore.signIn(data)
  message.success('Đăng nhập thành công!')
  const { redirect } = route.query
  await router.push(typeof redirect === 'string' && /^\/(?!\/)/.test(redirect) ? redirect : '/')
}

const handleLogin = async () => {
  loading.value = true
  try {
    await finishSignIn(await authApi.login(form.username, form.password))
  } catch (error) {
    message.error(getErrorMessage(error))
    form.password = ''
  } finally {
    loading.value = false
  }
}

const handleGoogleCredential = async ({ credential }: { credential: string }) => {
  try {
    await finishSignIn(await authApi.loginWithGoogle(credential))
  } catch {
    message.error('Đăng nhập Google thất bại')
  }
}

const renderGoogleButton = () => {
  const identity = window.google?.accounts?.id
  if (!identity || !googleButton.value) return
  identity.initialize({ client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID, callback: handleGoogleCredential })
  identity.renderButton(googleButton.value, { theme: appStore.isDark ? 'filled_black' : 'outline', size: 'large', text: 'signin_with' })
}

onMounted(() => {
  if (window.google?.accounts?.id) {
    renderGoogleButton()
    return
  }
  const script = document.createElement('script')
  script.src = GOOGLE_SCRIPT
  script.async = true
  script.onload = renderGoogleButton
  script.onerror = () => message.warning('Không tải được đăng nhập Google')
  document.head.appendChild(script)
})

onBeforeUnmount(() => window.google?.accounts?.id?.cancel())
</script>

<template>
  <main class="login-page">
    <div class="login-box">
      <h1>AIDE Admin Portal</h1>
      <a-form :model="form" :rules="rules" layout="vertical" @finish="handleLogin">
        <a-form-item name="username">
          <a-input v-model:value="form.username" size="large" autocomplete="username" :placeholder="$t('auth.username')">
            <template #prefix><UserOutlined /></template>
          </a-input>
        </a-form-item>
        <a-form-item name="password">
          <a-input-password
            v-model:value="form.password"
            size="large"
            autocomplete="current-password"
            :placeholder="$t('auth.password')"
          >
            <template #prefix><LockOutlined /></template>
          </a-input-password>
        </a-form-item>
        <a-button type="primary" html-type="submit" size="large" block :loading="loading">{{ $t('auth.login') }}</a-button>
      </a-form>
      <a-divider plain>{{ $t('auth.or') }}</a-divider>
      <div ref="googleButton" class="google-button" />
    </div>
  </main>
</template>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #dbfbdf 0%, #fff 100%);
}

[data-theme='dark'] .login-page {
  background: var(--bg-page);
}

.login-box {
  width: 100%;
  max-width: 400px;
  padding: 40px;
  background: var(--bg-surface);
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

h1 {
  margin-bottom: 32px;
  font-size: 28px;
  font-weight: 600;
  text-align: center;
  color: var(--brand);
}

.google-button {
  display: flex;
  justify-content: center;
  min-height: 40px;
}

@media (max-width: 480px) {
  .login-box {
    padding: 24px;
  }
}
</style>
