<template>
  <Layout class="home-page">
    <Content class="home-content">
      <AppPanel v-tooltip="tooltipData">
        <div class="hero">
          <span class="eyebrow">Vue Project Bootstrap</span>
          <h1>{{ t('app.title') }}</h1>
          <p>{{ t('app.description') }}</p>
          <el-space wrap>
            <el-tag type="success">{{ t('app.status.frameworkReady') }}</el-tag>
            <el-tag type="info">{{ t('app.status.storeReady') }}</el-tag>
            <el-tag>{{ t('app.status.tooltipReady') }}</el-tag>
          </el-space>
          <el-button type="primary" plain @click="toggleTheme">
            {{ t('app.actions.toggleTheme') }}
          </el-button>
        </div>
      </AppPanel>
    </Content>
    <Footer>Bootstrap shell only. Add business modules here.</Footer>
  </Layout>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

import useTheme from '@/hooks/useTheme'
import { useAppStore } from '@/stores'

const { t } = useI18n()
const { theme, toggleTheme } = useTheme()
const appStore = useAppStore()

onMounted(() => {
  appStore.markBootstrapped()
})

const tooltipData = computed(() => [
  {
    key: 'theme',
    value: theme.value
  },
  {
    key: 'store',
    value: appStore.bootstrapped ? 'ready' : 'pending'
  },
  {
    key: 'route',
    value: '/'
  }
])
</script>

<style scoped lang="scss">
.home-page {
  min-height: 100%;
  padding: 24px;
}

.home-content {
  display: grid;
  place-items: center;
}

.hero {
  display: grid;
  gap: 16px;
}

.eyebrow {
  color: var(--app-muted-text);
  font-size: 13px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

h1,
p {
  margin: 0;
}
</style>
