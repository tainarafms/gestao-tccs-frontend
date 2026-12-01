<template>
  <ListaRecurso
    titulo="TCCs"
    subtitulo="Trabalhos de conclusão de curso cadastrados."
    rotulo-itens="TCCs"
    placeholder="Buscar por título ou resumo"
    :colunas="colunas"
    :fonte="buscarTccs"
    busca-no-servidor
    :filtro-extra="passaFiltros"
    linha-clicavel
    @clicar-linha="abrirDetalhe"
  >
    <!-- Preenche o slot "acoes" (repassado ao cabeçalho) -->
    <template #acoes>
      <RouterLink class="btn btn--destaque" :to="{ name: 'tcc-novo' }">
        <AppIcon nome="plus" :tamanho="16" />
        Novo TCC
      </RouterLink>
    </template>

    <!-- Preenche o slot "filtros": três selects ligados por v-model a dados desta tela -->
    <template #filtros>
      <select v-model="filtroStatus" class="select filtro" aria-label="Filtrar por status">
        <option value="">Todos os status</option>
        <option v-for="s in opcoesStatus" :key="s.valor" :value="s.valor">{{ s.rotulo }}</option>
      </select>

      <select v-model="filtroTipo" class="select filtro" aria-label="Filtrar por tipo">
        <option value="">Todos os tipos</option>
        <option v-for="t in opcoesTipo" :key="t.valor" :value="t.valor">{{ t.rotulo }}</option>
      </select>

      <select v-model="filtroSemestre" class="select filtro" aria-label="Filtrar por semestre">
        <option value="">Todos os semestres</option>
        <option v-for="semestre in opcoesSemestre" :key="semestre" :value="semestre">{{ semestre }}</option>
      </select>
    </template>

    <!-- SLOT COM ESCOPO: recebe { linha, coluna } do ListaRecurso e decide o que desenhar -->
    <template #celula="{ linha, coluna }">
      <StatusBadge v-if="coluna.chave === 'status'" :status="linha.status" />

      <!-- .stop impede o clique de "subir" até a linha (que abriria os detalhes) -->
      <a
        v-else-if="coluna.chave === 'arquivo' && linha.arquivo"
        :href="linha.arquivo"
        target="_blank"
        rel="noopener"
        class="btn btn--contorno btn--pequeno"
        @click.stop
      >
        <AppIcon nome="external-link" :tamanho="14" />
        Abrir PDF
      </a>

      <span v-else-if="coluna.chave === 'arquivo'" class="texto-suave">—</span>

      <strong v-else-if="coluna.chave === 'titulo'">{{ linha.titulo }}</strong>

      <!-- Qualquer outra coluna: o texto padrão -->
      <template v-else>{{ linha[coluna.chave] }}</template>
    </template>
  </ListaRecurso>
</template>

<script>
import AppIcon from '../../components/ui/AppIcon.vue'
import ListaRecurso from '../../components/lists/ListaRecurso.vue'
import StatusBadge from '../../components/ui/StatusBadge.vue'
import { SEMESTRES, STATUS, TIPOS } from '../../constants/tcc.js'
import { alunosService, professoresService, tccsService } from '../../services/recursos.js'

export default {
  name: 'TccListView',
  components: { AppIcon, ListaRecurso, StatusBadge },
  data() {
    return {
      colunas: [
        { chave: 'titulo', rotulo: 'Título', ordenavel: true },
        { chave: 'alunoNome', rotulo: 'Aluno', ordenavel: true },
        { chave: 'orientadorNome', rotulo: 'Orientador', ordenavel: true },
        { chave: 'tipo_display', rotulo: 'Tipo', ordenavel: true },
        { chave: 'semestreTexto', rotulo: 'Semestre', ordenavel: true },
        { chave: 'status', rotulo: 'Status', ordenavel: true },
        { chave: 'arquivo', rotulo: 'PDF' },
      ],
      // '' significa "todos" em cada filtro
      filtroStatus: this.$route.query.status || '',
      filtroTipo: '',
      filtroSemestre: '',
    }
  },
  computed: {
    // O template só enxerga data/computed/methods/props (T03): expomos as constantes.
    opcoesStatus() {
      return STATUS
    },
    opcoesTipo() {
      return TIPOS
    },
    opcoesSemestre() {
      return SEMESTRES
    },
  },
  methods: {
    // Mesmo padrão de alunos: 3 requisições em paralelo + map/spread/dicionário por id.
    // Os outros professores da banca ficam para a tela de detalhes (T09).
    async buscarTccs(termo) {
      const [tccs, alunos, professores] = await Promise.all([
        tccsService.listar({ search: termo }),
        alunosService.listar(),
        professoresService.listar(),
      ])
      const alunosPorId = Object.fromEntries(alunos.map((a) => [a.id, a]))
      const professoresPorId = Object.fromEntries(professores.map((p) => [p.id, p]))

      return tccs.map((tcc) => ({
        ...tcc,
        alunoNome: alunosPorId[tcc.aluno]?.nome,
        orientadorNome: professoresPorId[tcc.orientador]?.nome,
        // semestre_letivo_defesa é opcional: troca o vazio por um traço
        semestreTexto: tcc.semestre_letivo_defesa || '—',
      }))
    },
    // true se o TCC passa pelos TRÊS filtros ao mesmo tempo (&&). '' = "todos".
    // O ListaRecurso chama esta função; como ela lê dados reativos desta tela,
    // o computed do componente filho se recalcula quando um filtro muda.
    passaFiltros(tcc) {
      return (
        (this.filtroStatus === '' || tcc.status === this.filtroStatus) &&
        (this.filtroTipo === '' || tcc.tipo === this.filtroTipo) &&
        (this.filtroSemestre === '' || tcc.semestre_letivo_defesa === this.filtroSemestre)
      )
    },
    abrirDetalhe(tcc) {
      this.$router.push({ name: 'tcc-detalhe', params: { id: tcc.id } })
    },
  },
}
</script>

<style scoped>
.filtro {
  width: auto;
  min-width: 11rem;
}
</style>