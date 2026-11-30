import { createRouter, createWebHistory } from 'vue-router'
import AlunosDemoView from '../views/AlunosDemoView.vue'
import EmBreveView from '../views/EmBreveView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // "meta" guarda dados extras nossos; aqui, o título usado no cabeçalho e no topo do layout
    { path: '/', name: 'painel', component: EmBreveView, meta: { titulo: 'Painel' } },
    { path: '/tccs', name: 'tccs', component: EmBreveView, meta: { titulo: 'TCCs' } },
    { path: '/alunos', name: 'alunos', component: AlunosDemoView, meta: { titulo: 'Alunos' } },
    { path: '/professores', name: 'professores', component: EmBreveView, meta: { titulo: 'Professores' } },
    { path: '/cursos', name: 'cursos', component: EmBreveView, meta: { titulo: 'Cursos' } },
    { path: '/departamentos', name: 'departamentos', component: EmBreveView, meta: { titulo: 'Departamentos' } },
    { path: '/unidades-academicas', name: 'unidades', component: EmBreveView, meta: { titulo: 'Unidades Acadêmicas' } },
  ],
})

export default router