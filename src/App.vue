<script setup lang="ts">
import { useScreen } from '@/composables/useScreen'
import { useAppStore } from '@/stores/app'
import { theme } from 'ant-design-vue'
import enUS from 'ant-design-vue/es/locale/en_US'
import viVN from 'ant-design-vue/es/locale/vi_VN'
import { computed, watchEffect } from 'vue'

const appStore = useAppStore()
const { fontSize } = useScreen()
const themeConfig = computed(() => ({
  algorithm: appStore.isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
  token: {
    fontSize: fontSize.value,
    fontSizeSM: Math.max(12, fontSize.value - 2),
    controlHeight: fontSize.value * 2 + 4
  }
}))
const locale = computed(() => (appStore.language === 'en' ? enUS : viVN))

watchEffect(() => document.documentElement.style.setProperty('--font-size', `${fontSize.value}px`))
</script>

<template>
  <a-config-provider :theme="themeConfig" :locale="locale">
    <router-view />
  </a-config-provider>
</template>
