<script setup lang="ts">
defineProps<{ code: string; title: string; description: string; color: string; background: string }>()
</script>

<template>
  <main class="error-page" :style="{ '--light-background': background }">
    <div class="error-code" :style="{ color }">{{ code }}</div>
    <h1>{{ title }}</h1>
    <p>{{ description }}</p>
    <div class="error-actions">
      <a-button type="primary" size="large" @click="$router.push('/')">Về trang chủ</a-button>
      <slot />
    </div>
  </main>
</template>

<style scoped>
.error-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 20px;
  text-align: center;
  color: var(--text);
  background: var(--light-background);
}

[data-theme='dark'] .error-page {
  background: var(--bg-page);
}

.error-code {
  margin-bottom: 32px;
  font-size: 72px;
  font-weight: bold;
}

h1 {
  margin-bottom: 16px;
  font-size: 28px;
}

p {
  max-width: 500px;
  margin-bottom: 32px;
  font-size: 16px;
}

.error-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: center;
}
</style>
