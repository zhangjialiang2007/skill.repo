<template>
  <div class="directive-panel">
    <div v-for="(item, index) in data" :key="index" class="data-row">
      <span class="data-label">{{ item.key }}</span>
      <span class="data-value">{{ item.value }}</span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  data: {
    type: Array,
    default: () => []
  }
})
</script>

<style scoped lang="scss">
.directive-panel {
  min-width: 240px;
  max-width: 360px;
  padding: 12px;
  border: 1px solid var(--app-panel-border);
  border-radius: 16px;
  background: var(--app-panel-bg);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
  color: var(--app-text);
}

.data-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 8px 0;
}

.data-row + .data-row {
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.data-label {
  color: var(--app-muted-text);
}

.data-value {
  text-align: right;
  font-weight: 600;
}
</style>
