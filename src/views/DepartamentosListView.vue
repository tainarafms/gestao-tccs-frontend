<template>
  <ListaRecurso
    titulo="Departamentos"
    subtitulo="Departamentos e suas unidades acadêmicas."
    rotulo-itens="departamentos"
    placeholder="Buscar por nome, sigla ou unidade"
    :colunas="colunas"
    :campos-busca="camposBusca"
    :fonte="buscarDepartamentos"
  />
</template>

<script>
import ListaRecurso from '../components/lists/ListaRecurso.vue'
import { departamentosService, unidadesService } from '../services/recursos.js'

export default {
  name: 'DepartamentosListView',
  components: { ListaRecurso },
  data() {
    return {
      colunas: [
        { chave: 'nome', rotulo: 'Nome', ordenavel: true },
        { chave: 'sigla', rotulo: 'Sigla', ordenavel: true },
        { chave: 'unidadeNome', rotulo: 'Unidade acadêmica', ordenavel: true },
      ],
      // "unidadeNome" é uma coluna ENRIQUECIDA; por estar aqui, dá para buscar por unidade
      camposBusca: ['nome', 'sigla', 'unidadeNome'],
    }
  },
  methods: {
    async buscarDepartamentos() {
      const [departamentos, unidades] = await Promise.all([
        departamentosService.listar(),
        unidadesService.listar(),
      ])
      const unidadesPorId = Object.fromEntries(unidades.map((u) => [u.id, u]))

      return departamentos.map((departamento) => {
        const unidade = unidadesPorId[departamento.unidade_academica]

        return {
          ...departamento,
          unidadeNome: unidade ? `${unidade.sigla} · ${unidade.nome}` : '—',
        }
      })
    },
  },
}
</script>