<template>
  <div class="3d-container">
    <div class="3d-stage" :style="scaleTransform">
      <Core3D class="3d-core" />
    </div>
  </div>
</template>

<script setup>
import { useScaleTransformFor3d } from '@/hooks/useScaleTransformFor3d'
import Core3D from './3d.vue'

const { scaleTransform } = useScaleTransformFor3d()
</script>

<style scoped lang="scss">
.three-d-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background:
    radial-gradient(circle at top, rgba(71, 118, 230, 0.16), transparent 38%),
    linear-gradient(180deg, #06111f 0%, #020712 100%);
}

.three-d-stage {
  position: relative;
  width: __DESIGN_WIDTH__px;
  height: __DESIGN_HEIGHT__px;
}

.three-d-core {
  width: 100%;
  height: 100%;
}
</style>
