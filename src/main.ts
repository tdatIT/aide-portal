import Antd, { message } from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import { setAuthFailureHandler } from './api/http'
import App from './App.vue'
import i18n from './locales'
import router from './router'
import { useAuthStore } from './stores/auth'
import './style.css'

const app = createApp(App).use(createPinia()).use(i18n).use(Antd)

setAuthFailureHandler(reason => {
  if (reason === 'forbidden') {
    router.replace('/403')
    return
  }
  useAuthStore().signOut()
  message.error({ content: 'Phiên đăng nhập đã hết hạn', key: 'session-expired' })
  const { name, fullPath } = router.currentRoute.value
  if (name !== 'Login') router.replace({ name: 'Login', query: { redirect: fullPath } })
})

app.use(router).mount('#app')
