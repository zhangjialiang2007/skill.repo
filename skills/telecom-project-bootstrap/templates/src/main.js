import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

import router from './router'
import i18n from '@/locales'
import App from './App.vue'
import components from '@/components'
import tooltip from '@/directives/tooltip'
import useTheme from '@/hooks/useTheme'
import store from '@/stores'
import setupJncMapping from '@/utils/jnc-mapping'

import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'flag-icon-css/css/flag-icons.css'
import '@/assets/font/iconfont.css'
import '@/styles/index.scss'

useTheme()

const app = createApp(App)

for (const [name, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(name, component)
}

app.use(router)
app.use(i18n)
app.use(ElementPlus)
app.use(components)
app.use(store)
app.directive('tooltip', tooltip)

setupJncMapping()

app.mount('#app')
