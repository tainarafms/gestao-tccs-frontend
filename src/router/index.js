import { createRouter, createWebHistory } from 'vue-router'
import AlunosDemoView from '../views/AlunosDemoView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'alunos-demo', component: AlunosDemoView },
  ],
})

export default router