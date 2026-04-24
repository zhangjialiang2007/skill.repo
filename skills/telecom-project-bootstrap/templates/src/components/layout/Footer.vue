<template>
  <footer class="footer">
    <slot />
  </footer>
</template>

<style scoped lang="scss">
.footer {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  color: var(--app-muted-text);
}
</style>
