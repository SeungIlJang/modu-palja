import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/app.css'

createApp(App).use(router).mount('#app')
