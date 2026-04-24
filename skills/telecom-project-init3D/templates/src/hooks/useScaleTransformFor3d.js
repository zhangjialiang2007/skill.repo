import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

export function useScaleTransformFor3d() {
  const BASE_WIDTH = 3860;
  const BASE_HEIGHT = 1689;
  const widthScale = ref(1)
  const heightScale = ref(1)

  function updateScale() {
    const width_scale = document.body.clientWidth / BASE_WIDTH;
    const height_scale = document.body.clientHeight / BASE_HEIGHT;

    // widthScale.value = width_scale
    // heightScale.value = height_scale
    // console.log(document.body.clientWidth, document.body.clientHeight)
    // scaleTransform.value = {
    //   transform: `scale(${width_scale}, ${height_scale})`,
    //   'transform-origin': 'left top'
    // };
  }

  onMounted(() => {
    updateScale()
    window.addEventListener('resize', updateScale)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', updateScale)
  })

  const scaleTransform = computed(() => {
    return {
      transform: `scale(${widthScale.value}, ${heightScale.value})`,
      transformOrigin: 'left top'
    }
  })

  return {
    scaleTransform,
    widthScale,
    heightScale
  }
}
