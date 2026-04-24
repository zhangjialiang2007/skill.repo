<template>
  <aside class="sider">
    <slot />
  </aside>
</template>

<style scoped lang="scss">
.sider {
  width: min(320px, 32vw);
  min-width: 240px;
}
</style>
