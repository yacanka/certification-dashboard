import { createApp } from 'vue'
import {
  create,
  NAlert,
  NButton,
  NCard,
  NDataTable,
  NFlex,
  NIcon,
  NModal,
  NProgress,
  NSelect,
  NSwitch,
  NTab,
  NTabs,
  NTag,
  NText
} from 'naive-ui'
import { applyAppFontFamily } from './app/services/theme'
import { registerErrorLanguage } from './shared/api/errorLanguage'
import './app/styles/main.css'
import App from './App.vue'

applyAppFontFamily()
registerErrorLanguage(() => 'tr')
const data = document.getElementById('snapshot')!
const snapshot = JSON.parse(data.textContent!)
data.remove()
createApp(App, { snapshot })
  .use(
    create({
      components: [
        NAlert,
        NButton,
        NCard,
        NDataTable,
        NFlex,
        NIcon,
        NModal,
        NProgress,
        NSelect,
        NSwitch,
        NTab,
        NTabs,
        NTag,
        NText
      ]
    })
  )
  .mount('#app')
