<script setup lang="ts">
import { darkTheme, NConfigProvider, trTR } from 'naive-ui'
import { onMounted, onUnmounted, ref } from 'vue'
import Dashboard from './Dashboard.vue'

const preference = window.matchMedia('(prefers-color-scheme: dark)')
const isDark = ref(preference.matches)
const synchronizeTheme = () => {
  isDark.value = preference.matches
}

onMounted(() => preference.addEventListener('change', synchronizeTheme))
onUnmounted(() => preference.removeEventListener('change', synchronizeTheme))
</script>

<template>
  <NConfigProvider :theme="isDark ? darkTheme : null" :locale="trTR">
    <Dashboard :is-dark="isDark" />
  </NConfigProvider>
</template>
