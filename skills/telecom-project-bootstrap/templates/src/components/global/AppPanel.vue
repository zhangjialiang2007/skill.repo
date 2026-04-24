<template>
  <section class="app-panel">
    <slot />
  </section>
</template>

<style scoped lang="scss">
.app-panel {
  width: min(720px, 100%);
  padding: 24px;
  border: 1px solid var(--app-panel-border);
  border-radius: 20px;
  background: var(--app-panel-bg);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.16);
  backdrop-filter: blur(16px);
}
</style>
