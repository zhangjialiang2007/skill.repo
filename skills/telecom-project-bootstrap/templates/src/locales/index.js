import { createI18n } from 'vue-i18n'
import elementEnLocale from 'element-plus/es/locale/lang/en'
import elementZhLocale from 'element-plus/es/locale/lang/zh-cn'

import en from './en'
import zh from './zh'

export const localeMap = {
  zh: {
    label: 'Simplified Chinese',
    value: 'zh'
  },
  en: {
    label: 'English',
    value: 'en'
  }
}

export const elementLocaleMap = {
  zh: elementZhLocale,
  en: elementEnLocale
}

const messages = {
  zh,
  en
}

const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem('language') || 'zh',
  fallbackLocale: 'zh',
  messages
})

export const t = i18n.global.t

export default i18n
