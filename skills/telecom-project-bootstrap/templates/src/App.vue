<template>
  <el-config-provider :locale="elementLocale">
    <router-view />
  </el-config-provider>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { elementLocaleMap } from '@/locales'

const { locale } = useI18n()

const elementLocale = computed(() => {
  return elementLocaleMap[locale.value] || elementLocaleMap.zh
})
</script>
