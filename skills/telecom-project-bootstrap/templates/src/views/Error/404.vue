<template>
  <div class="error-page">
    <AppPanel>
      <div class="error-card">
        <strong>{{ t('error.code') }}</strong>
        <h1>{{ t('error.title') }}</h1>
        <p>{{ t('error.description') }}</p>
        <el-button type="primary" @click="router.push('/')">
          {{ t('error.backHome') }}
        </el-button>
      </div>
    </AppPanel>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const { t } = useI18n()
</script>

<style scoped lang="scss">
.error-page {
  min-height: 100%;
  display: grid;
  place-items: center;
  padding: 24px;
}

.error-card {
  display: grid;
  gap: 12px;
  text-align: center;
}

h1,
p {
  margin: 0;
}
</style>
