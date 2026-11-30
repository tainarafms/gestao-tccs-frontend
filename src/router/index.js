import { createRouter, createWebHistory } from 'vue-router'
import AlunosDemoView from '../views/AlunosDemoView.vue'
import EmBreveView from '../views/EmBreveView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  // Ao trocar de tela, volta ao topo da página (senão a pessoa continuaria
  // "no meio" da lista da tela anterior)
  scrollBehavior() {
    return { top: 0 }
  },

  routes: [
    { path: '/', name: 'painel', component: EmBreveView, meta: { titulo: 'Painel' } },

    {
      path: '/tccs',
      children: [
        {
          path: '',
          name: 'tccs',
          component: () => import('../views/tccs/TccListView.vue'),
          meta: { titulo: 'TCCs' },
        },
        {
          path: 'novo',
          name: 'tcc-novo',
          component: () => import('../views/tccs/TccFormView.vue'),
          meta: { titulo: 'Novo TCC' },
        },
        {
          path: ':id(\\d+)',
          name: 'tcc-detalhe',
          component: () => import('../views/tccs/TccDetalheView.vue'),
          meta: { titulo: 'Detalhes do TCC' },
        },
      ],
    },

    { path: '/alunos', name: 'alunos', component: AlunosDemoView, meta: { titulo: 'Alunos' } },
    { path: '/professores', name: 'professores', component: EmBreveView, meta: { titulo: 'Professores' } },
    { path: '/cursos', name: 'cursos', component: EmBreveView, meta: { titulo: 'Cursos' } },
    { path: '/departamentos', name: 'departamentos', component: EmBreveView, meta: { titulo: 'Departamentos' } },
    {
      path: '/unidades-academicas',
      name: 'unidades',
      component: EmBreveView,
      meta: { titulo: 'Unidades Acadêmicas' },
    },

    {
      path: '/:pathMatch(.*)*',
      name: 'nao-encontrado',
      component: () => import('../views/NaoEncontradoView.vue'),
      meta: { titulo: 'Página não encontrada' },
    },
  ],
})

// Guarda de navegação "depois de navegar": atualiza o título da aba do navegador
// usando o meta.titulo da rota de destino ("to").
router.afterEach((to) => {
  document.title = to.meta.titulo ? `${to.meta.titulo} · Gestão de TCCs` : 'Gestão de TCCs'
})

export default router