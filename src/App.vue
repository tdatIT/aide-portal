<script setup lang="ts">
import { useScreen } from '@/composables/useScreen'
import { useAppStore } from '@/stores/app'
import { createTheme } from '@/theme'
import enUS from 'ant-design-vue/es/locale/en_US'
import viVN from 'ant-design-vue/es/locale/vi_VN'
import { computed, watchEffect } from 'vue'

const appStore = useAppStore()
const { fontSize } = useScreen()
const themeConfig = computed(() => createTheme(appStore.isDark, fontSize.value))
const locale = computed(() => (appStore.language === 'en' ? enUS : viVN))

watchEffect(() => document.documentElement.style.setProperty('--font-size', `${fontSize.value}px`))
</script>

<template>
  <a-config-provider :theme="themeConfig" :locale="locale">
    <router-view />
  </a-config-provider>
</template>
