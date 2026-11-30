import { createRouter, createWebHistory } from 'vue-router'
import AlunosDemoView from '../views/AlunosDemoView.vue'
import EmBreveView from '../views/EmBreveView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'painel', component: EmBreveView, meta: { titulo: 'Painel' } },

    // Família /tccs: lista, cadastro e detalhes.
    // A rota-pai não tem "component": é só um agrupador que repete o prefixo /tccs.
    {
      path: '/tccs',
      children: [
        {
          path: '', // "página inicial" da família: /tccs
          name: 'tccs',
          // import() como FUNÇÃO = carregamento preguiçoso (a tela só é baixada quando visitada)
          component: () => import('../views/tccs/TccListView.vue'),
          meta: { titulo: 'TCCs' },
        },
        {
          path: 'novo', // /tccs/novo
          name: 'tcc-novo',
          component: () => import('../views/tccs/TccFormView.vue'),
          meta: { titulo: 'Novo TCC' },
        },
        {
          // :id é um parâmetro; (\\d+) é uma expressão regular que só aceita dígitos.
          // A barra é escrita duas vezes porque estamos dentro de uma string JavaScript.
          path: ':id(\\d+)', // /tccs/5, mas NÃO /tccs/abc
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

    // "Pega-tudo": qualquer endereço que nenhuma rota acima reconheceu cai na página 404.
    {
      path: '/:pathMatch(.*)*',
      name: 'nao-encontrado',
      component: () => import('../views/NaoEncontradoView.vue'),
      meta: { titulo: 'Página não encontrada' },
    },
  ],
})

export default router