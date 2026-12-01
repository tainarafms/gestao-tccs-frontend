<template>
  <!--
    A tela só DESCREVE: título, colunas e como buscar. Estados, debounce, URL e tabela
    são do ListaRecurso. "busca-no-servidor" sem valor equivale a :busca-no-servidor="true".
  -->
  <ListaRecurso
    titulo="Alunos"
    subtitulo="Estudantes cadastrados no sistema."
    rotulo-itens="alunos"
    placeholder="Buscar por nome ou matrícula"
    :colunas="colunas"
    :fonte="buscarAlunos"
    busca-no-servidor
  />
</template>

<script>
import ListaRecurso from '../components/lists/ListaRecurso.vue'
import { alunosService, cursosService } from '../services/recursos.js'

export default {
  name: 'AlunosListView',
  components: { ListaRecurso },
  data() {
    return {
      // Em data() (e não escrito no template) para não criar um array novo a cada atualização
      colunas: [
        { chave: 'nome', rotulo: 'Nome', ordenavel: true },
        { chave: 'matricula', rotulo: 'Matrícula', ordenavel: true },
        { chave: 'cursoNome', rotulo: 'Curso', ordenavel: true },
      ],
    }
  },
  methods: {
    // Recebe o texto digitado, pede os alunos JÁ FILTRADOS PELO SERVIDOR e os cursos
    // em paralelo, e "junta" as duas listas no frontend.
    async buscarAlunos(termo) {
      const [alunos, cursos] = await Promise.all([
        alunosService.listar({ search: termo }), // termo vazio: o DRF ignora e devolve todos
        cursosService.listar(),
      ])
      const cursosPorId = Object.fromEntries(cursos.map((curso) => [curso.id, curso]))

      // map + spread: copia cada aluno e acrescenta o nome do curso
      return alunos.map((aluno) => ({
        ...aluno,
        cursoNome: cursosPorId[aluno.curso]?.nome,
      }))
    },
  },
}
</script>