<template>
  <ListaRecurso
    titulo="Cursos"
    subtitulo="Cursos de graduação cadastrados."
    rotulo-itens="cursos"
    placeholder="Buscar por nome, sigla ou código"
    :colunas="colunas"
    :campos-busca="camposBusca"
    :fonte="buscarCursos"
  />
</template>

<script>
import ListaRecurso from '../components/lists/ListaRecurso.vue'
import { cursosService } from '../services/recursos.js'

export default {
  name: 'CursosListView',
  components: { ListaRecurso },
  data() {
    return {
      colunas: [
        { chave: 'nome', rotulo: 'Nome', ordenavel: true },
        { chave: 'sigla', rotulo: 'Sigla', ordenavel: true },
        { chave: 'codigo', rotulo: 'Código', ordenavel: true },
      ],
      // Campos onde a busca (no navegador) procura
      camposBusca: ['nome', 'sigla', 'codigo'],
    }
  },
  methods: {
    // Sem termo: a busca é no frontend, então a fonte traz TUDO
    async buscarCursos() {
      return cursosService.listar()
    },
  },
}
</script>