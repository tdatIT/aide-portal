<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { useAuthStore } from '@/stores/auth'
import type { Language } from '@/types'
import {
  BulbOutlined, DashboardOutlined, DownOutlined, ExperimentOutlined, FileTextOutlined, GlobalOutlined,
  LogoutOutlined, MedicineBoxOutlined, MenuFoldOutlined, MenuUnfoldOutlined, TeamOutlined, UserSwitchOutlined
} from '@ant-design/icons-vue'
import { computed, h, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

const SIDER_WIDTH = 240
const COLLAPSED_WIDTH = 80

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const authStore = useAuthStore()

const isMobile = ref(window.matchMedia('(max-width: 991.98px)').matches)
const isCollapsed = ref(isMobile.value)
const openKeys = ref<string[]>([])

const menuItems = computed(() => [
  { key: '/dashboard', icon: () => h(DashboardOutlined), label: t('menu.dashboard') },
  {
    key: 'patient',
    icon: () => h(MedicineBoxOutlined),
    label: t('menu.patientManagement'),
    children: [
      { key: '/patient/categories', icon: () => h(FileTextOutlined), label: t('menu.medicalCategories') },
      { key: '/patient/cases', icon: () => h(MedicineBoxOutlined), label: t('menu.medicalCases') }
    ]
  },
  {
    key: 'exam',
    icon: () => h(ExperimentOutlined),
    label: t('menu.examManagement'),
    children: [{ key: '/exam/executions', icon: () => h(ExperimentOutlined), label: t('menu.examExecutions') }]
  },
  {
    key: 'user',
    icon: () => h(TeamOutlined),
    label: t('menu.userManagement'),
    children: [
      { key: '/user/list', icon: () => h(TeamOutlined), label: t('menu.userList') },
      { key: '/user/permissions', icon: () => h(UserSwitchOutlined), label: t('menu.userPermissions') }
    ]
  }
])

const selectedKeys = computed(() => (route.meta.menu ? [route.meta.menu] : []))
const collapsedWidth = computed(() => (isMobile.value ? 0 : COLLAPSED_WIDTH))
const contentOffset = computed(() => {
  if (isMobile.value) return '0px'
  return `${isCollapsed.value ? COLLAPSED_WIDTH : SIDER_WIDTH}px`
})
const displayName = computed(() => authStore.user?.fullName || authStore.user?.username || 'Admin')

const handleBreakpoint = (isBelow: boolean) => {
  isMobile.value = isBelow
  isCollapsed.value = isBelow
}

const handleMenuClick = ({ key }: { key: string }) => {
  router.push(key)
  if (isMobile.value) isCollapsed.value = true
}

const handleLogout = async () => {
  await authStore.logout()
  router.push('/login')
}

watch([() => route.meta.menu, isCollapsed], ([menu, collapsed]) => {
  const group = menu?.split('/')[1]
  if (collapsed) openKeys.value = []
  else if (group && !openKeys.value.includes(group)) openKeys.value.push(group)
}, { immediate: true })
</script>

<template>
  <a-layout class="main-layout" :style="{ '--content-offset': contentOffset }">
    <a-layout-sider
      v-model:collapsed="isCollapsed"
      class="sidebar"
      :theme="appStore.isDark ? 'dark' : 'light'"
      :width="SIDER_WIDTH"
      :collapsed-width="collapsedWidth"
      :trigger="null"
      breakpoint="lg"
      collapsible
      @breakpoint="handleBreakpoint"
    >
      <div class="logo">{{ isCollapsed ? 'AIDE' : 'AIDE Admin Portal' }}</div>
      <a-menu
        v-model:open-keys="openKeys"
        mode="inline"
        :theme="appStore.isDark ? 'dark' : 'light'"
        :selected-keys="selectedKeys"
        :items="menuItems"
        @click="handleMenuClick"
      />
    </a-layout-sider>
    <div v-if="isMobile && !isCollapsed" class="sidebar-mask" @click="isCollapsed = true" />

    <header class="header">
      <a-button type="text" aria-label="Thu gọn hoặc mở menu" @click="isCollapsed = !isCollapsed">
        <template #icon><MenuUnfoldOutlined v-if="isCollapsed" /><MenuFoldOutlined v-else /></template>
      </a-button>
      <a-breadcrumb class="breadcrumb">
        <a-breadcrumb-item><router-link to="/dashboard">{{ $t('menu.dashboard') }}</router-link></a-breadcrumb-item>
        <a-breadcrumb-item v-if="route.meta.title && route.path !== '/dashboard'">{{ $t(route.meta.title) }}</a-breadcrumb-item>
      </a-breadcrumb>

      <a-button type="text" aria-label="Đổi giao diện sáng/tối" @click="appStore.toggleTheme">
        <template #icon><BulbOutlined /></template>
      </a-button>
      <a-dropdown :trigger="['click']">
        <a-button type="text">
          <template #icon><GlobalOutlined /></template>
          {{ appStore.language.toUpperCase() }}
        </a-button>
        <template #overlay>
          <a-menu @click="appStore.setLanguage($event.key as Language)">
            <a-menu-item key="vi">Tiếng Việt</a-menu-item>
            <a-menu-item key="en">English</a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
      <a-dropdown :trigger="['click']">
        <a-button type="text" class="user-profile">
          <a-avatar size="small" class="avatar">{{ displayName.charAt(0).toUpperCase() }}</a-avatar>
          <span class="username">{{ displayName }}</span>
          <DownOutlined />
        </a-button>
        <template #overlay>
          <a-menu>
            <a-menu-item key="logout" @click="handleLogout">
              <template #icon><LogoutOutlined /></template>
              {{ $t('auth.logout') }}
            </a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </header>

    <a-layout-content class="content">
      <div class="content-wrapper">
        <router-view :key="route.path" />
      </div>
    </a-layout-content>
  </a-layout>
</template>

<style scoped>
.main-layout {
  min-height: 100vh;
  background: var(--bg-page);
}

.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 1000;
  overflow: hidden auto;
  box-shadow: 2px 0 6px rgba(0, 21, 41, 0.12);
}

.sidebar-mask {
  position: fixed;
  inset: 0;
  z-index: 999;
  background: rgba(0, 0, 0, 0.45);
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 64px;
  overflow: hidden;
  font-size: 20px;
  font-weight: 600;
  white-space: nowrap;
  color: var(--brand);
}

.header {
  position: fixed;
  top: 0;
  right: 0;
  left: var(--content-offset);
  z-index: 998;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 64px;
  padding: 0 24px;
  background: var(--bg-surface);
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  transition: left 0.2s;
}

.breadcrumb {
  flex: 1;
  min-width: 0;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 8px;
}

.avatar {
  background: var(--brand);
}

.content {
  margin: 64px 0 0 var(--content-offset);
  padding: 24px;
  transition: margin-left 0.2s;
}

.content-wrapper {
  min-height: calc(100vh - 112px);
  padding: 24px;
  color: var(--text);
  background: var(--bg-surface);
  border-radius: 8px;
}

@media (max-width: 767px) {
  .header {
    padding: 0 8px;
  }

  .username,
  .breadcrumb :deep(ol) {
    display: none;
  }

  .content {
    padding: 8px;
  }

  .content-wrapper {
    padding: 16px;
  }
}
</style>
