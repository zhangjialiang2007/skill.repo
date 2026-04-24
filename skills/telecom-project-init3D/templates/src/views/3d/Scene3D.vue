<template>
  <div id="scene-3d"></div>
</template>

<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { disposeScene3D, initScene3D } from '@/scene3d'

onMounted(async () => {
  await initScene3D('scene-3d')
})

onBeforeUnmount(() => {
  disposeScene3D()
})
</script>

<style scoped lang="scss">
#scene-3d {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
  outline: none;
}
</style>
