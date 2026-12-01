<template>
  <ListaRecurso
    titulo="Unidades Acadêmicas"
    subtitulo="Unidades que reúnem os departamentos."
    rotulo-itens="unidades"
    placeholder="Buscar por nome ou sigla"
    :colunas="colunas"
    :campos-busca="camposBusca"
    :fonte="buscarUnidades"
  />
</template>

<script>
import ListaRecurso from '../components/lists/ListaRecurso.vue'
import { unidadesService } from '../services/recursos.js'

export default {
  name: 'UnidadesListView',
  components: { ListaRecurso },
  data() {
    return {
      colunas: [
        { chave: 'nome', rotulo: 'Nome', ordenavel: true },
        { chave: 'sigla', rotulo: 'Sigla', ordenavel: true },
      ],
      camposBusca: ['nome', 'sigla'],
    }
  },
  methods: {
    async buscarUnidades() {
      return unidadesService.listar()
    },
  },
}
</script>