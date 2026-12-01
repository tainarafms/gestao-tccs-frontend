import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  scrollBehavior() {
    return { top: 0 }
  },

  routes: [
    {
      path: '/',
      name: 'painel',
      component: () => import('../views/PainelView.vue'),
      meta: { titulo: 'Painel' },
    },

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
        {
          path: ':id(\\d+)/editar',
          name: 'tcc-editar',
          component: () => import('../views/tccs/TccFormView.vue'),
          meta: { titulo: 'Editar TCC' },
        },
      ],
    },

    {
      path: '/alunos',
      name: 'alunos',
      component: () => import('../views/AlunosListView.vue'),
      meta: { titulo: 'Alunos' },
    },
    {
      path: '/professores',
      name: 'professores',
      component: () => import('../views/ProfessoresListView.vue'),
      meta: { titulo: 'Professores' },
    },
    {
      path: '/cursos',
      name: 'cursos',
      component: () => import('../views/CursosListView.vue'),
      meta: { titulo: 'Cursos' },
    },
    {
      path: '/departamentos',
      name: 'departamentos',
      component: () => import('../views/DepartamentosListView.vue'),
      meta: { titulo: 'Departamentos' },
    },
    {
      path: '/unidades-academicas',
      name: 'unidades',
      component: () => import('../views/UnidadesListView.vue'),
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

router.afterEach((to) => {
  document.title = to.meta.titulo ? `${to.meta.titulo} · Gestão de TCCs` : 'Gestão de TCCs'
})

export default router