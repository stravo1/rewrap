import { useColorScheme } from 'frappe-ui'
import { createApp } from 'vue'
import 'frappe-ui/style.css'
import App from './App.vue'
import { registerCodecs } from './conversion/registerCodecs.js'

useColorScheme().setColorScheme('system')
registerCodecs().then(() => createApp(App).mount('#app'))
