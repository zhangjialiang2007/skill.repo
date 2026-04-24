import { ref } from 'vue'

export const THEME_NAMES = {
  DARK: 'dark',
  LIGHT: 'light'
}

const THEME_STORAGE_KEY = 'app-theme'
const DEFAULT_THEME = window.APP_CONFIG?.defaultTheme || THEME_NAMES.DARK
const theme = ref(DEFAULT_THEME)

let initialized = false

function setTheme(nextTheme) {
  document.documentElement.classList.remove(THEME_NAMES.DARK, THEME_NAMES.LIGHT)
  document.documentElement.classList.add(nextTheme)
  theme.value = nextTheme
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
}

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY)
  setTheme(savedTheme || DEFAULT_THEME)
  initialized = true
}

function toggleTheme() {
  const nextTheme = theme.value === THEME_NAMES.DARK ? THEME_NAMES.LIGHT : THEME_NAMES.DARK
  setTheme(nextTheme)
}

export default function useTheme() {
  if (!initialized && typeof window !== 'undefined') {
    initTheme()
  }

  return {
    theme,
    initTheme,
    setTheme,
    toggleTheme
  }
}
