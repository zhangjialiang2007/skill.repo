<template>
  <section class="layout" :class="{ vertical }">
    <slot />
  </section>
</template>

<script setup>
defineProps({
  vertical: {
    type: Boolean,
    default: true
  }
})
</script>

<style scoped lang="scss">
.layout {
  display: flex;
  flex: 1;
  min-height: 0;
  min-width: 0;
  gap: 16px;

  &.vertical {
    flex-direction: column;
  }

  &:not(.vertical) {
    flex-direction: row;
  }
}
</style>
