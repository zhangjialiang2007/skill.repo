<template>
  <div class="three-d-shell">
    <Scene3D />
    <div class="business-layer">
      <Business3D />
    </div>
  </div>
</template>

<script setup>
import Scene3D from './Scene3D.vue'
import Business3D from './Business3D.vue'
</script>

<style scoped lang="scss">
.three-d-shell {
  position: relative;
  width: 100%;
  height: 100%;
}

.business-layer {
  position: absolute;
  inset: 0;
  z-index: 10;
  pointer-events: none;
}
</style>
