<template>
  <ListaRecurso
    titulo="Professores"
    subtitulo="Docentes que orientam e avaliam os trabalhos."
    rotulo-itens="professores"
    placeholder="Buscar por nome"
    :colunas="colunas"
    :fonte="buscarProfessores"
    busca-no-servidor
  />
</template>

<script>
import ListaRecurso from '../components/lists/ListaRecurso.vue'
import { departamentosService, professoresService } from '../services/recursos.js'

export default {
  name: 'ProfessoresListView',
  components: { ListaRecurso },
  data() {
    return {
      colunas: [
        { chave: 'nome', rotulo: 'Nome', ordenavel: true },
        { chave: 'departamentoNome', rotulo: 'Departamento', ordenavel: true },
      ],
    }
  },
  methods: {
    async buscarProfessores(termo) {
      const [professores, departamentos] = await Promise.all([
        professoresService.listar({ search: termo }),
        departamentosService.listar(),
      ])
      const departamentosPorId = Object.fromEntries(departamentos.map((d) => [d.id, d]))

      return professores.map((professor) => {
        const departamento = departamentosPorId[professor.departamento]

        return {
          ...professor,
          // "SIGLA · Nome" se achou o departamento; um traço se não achou
          departamentoNome: departamento ? `${departamento.sigla} · ${departamento.nome}` : '—',
        }
      })
    },
  },
}
</script>