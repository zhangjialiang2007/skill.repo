import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const bootstrapped = ref(false)

  function markBootstrapped() {
    bootstrapped.value = true
  }

  return {
    bootstrapped,
    markBootstrapped
  }
})
