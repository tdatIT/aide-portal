<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { theme } from 'ant-design-vue'
import enUS from 'ant-design-vue/es/locale/en_US'
import viVN from 'ant-design-vue/es/locale/vi_VN'
import { computed } from 'vue'

const appStore = useAppStore()
const themeConfig = computed(() => ({
  algorithm: appStore.isDark ? theme.darkAlgorithm : theme.defaultAlgorithm
}))
const locale = computed(() => (appStore.language === 'en' ? enUS : viVN))
</script>

<template>
  <a-config-provider :theme="themeConfig" :locale="locale">
    <router-view />
  </a-config-provider>
</template>
