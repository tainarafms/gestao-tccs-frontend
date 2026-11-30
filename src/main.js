// O tema global é importado PRIMEIRO: vale para o app inteiro.
import './assets/tema.css'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(router)
app.mount('#app')