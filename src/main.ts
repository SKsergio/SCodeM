import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import { createI18n } from 'vue-i18n'
import { vTooltip } from './directives/vTooltip.js'
// aplica el tema guardado en <body> antes de montar, para no mostrar un destello del tema claro
import './composables/useLayout'

//idiomas
import es from './locals/es.json';
import en from './locals/en.json';

const i18n = createI18n({
  locale: 'es',
  fallbackLocale: 'en', 
  messages: {
    es,
    en
  }
});

// estilos propios
import './css/normalice.css'
import './css/layaout.css'
import './css/globalClases.css'
import './css/ui-kit.css'
import './css/alertDelete.css'
import './css/modales.css'

const app = createApp(App)
const pinia = createPinia()

app
  .use(router)
  .use(i18n)
  .use(pinia)
  .directive('tooltip', vTooltip)
  .mount('#app')
