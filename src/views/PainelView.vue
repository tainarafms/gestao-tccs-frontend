<template>
  <div class="pilha">
    <PageHeader titulo="Painel" subtitulo="Visão geral dos trabalhos de conclusão de curso.">
      <template #acoes>
        <span v-if="atualizadoEm" class="texto-suave">Atualizado às {{ atualizadoEm }}</span>
        <button class="btn btn--contorno" :disabled="carregando" @click="carregar">
          {{ carregando ? 'Atualizando...' : 'Atualizar' }}
        </button>
      </template>
    </PageHeader>

    <!-- Quatro desfechos: carregando (só na 1ª vez), erro, sem dados e os gráficos -->
    <AppCard v-if="carregando && !estatisticas">
      <EstadoCarregando texto="Carregando as estatísticas..." />
    </AppCard>

    <MensagemErro v-else-if="erro" :mensagem="erro" @tentar-novamente="carregar" />

    <AppCard v-else-if="estatisticas && estatisticas.total_geral === 0">
      <EstadoVazio icone="file-text" mensagem="Nenhum TCC cadastrado ainda.">
        <RouterLink class="btn btn--destaque" :to="{ name: 'tcc-novo' }">Cadastrar o primeiro TCC</RouterLink>
      </EstadoVazio>
    </AppCard>

    <!-- Os computed abaixo leem this.estatisticas (que começa null): só são usados DENTRO deste bloco -->
    <template v-else-if="estatisticas">
      <div class="grid grid--auto">
        <KpiCard
          v-for="indicador in indicadores"
          :key="indicador.rotulo"
          :rotulo="indicador.rotulo"
          :valor="indicador.valor"
          :detalhe="indicador.detalhe"
          :variante="indicador.variante"
        />
      </div>

      <div class="grid grid--2">
        <AppCard titulo="TCCs por status">
          <DonutChart :dados="porStatus" rotulo-centro="TCCs" />
        </AppCard>
        <AppCard titulo="TCCs por tipo de trabalho">
          <BarChart :dados="porTipo" />
        </AppCard>
      </div>

      <div class="grid grid--2">
        <AppCard titulo="TCCs por semestre da defesa">
          <ColumnChart :dados="porSemestre" />
        </AppCard>
        <AppCard titulo="TCCs por idioma">
          <DonutChart :dados="porIdioma" rotulo-centro="TCCs" />
        </AppCard>
      </div>

      <div class="grid grid--2">
        <AppCard titulo="Orientadores com mais TCCs">
          <BarChart :dados="topOrientadores" />
        </AppCard>
        <AppCard titulo="TCCs por curso">
          <BarChart :dados="porCurso" cor="var(--cor-destaque)" />
        </AppCard>
      </div>
    </template>
  </div>
</template>

<script>
import AppCard from '../components/ui/AppCard.vue'
import BarChart from '../components/charts/BarChart.vue'
import ColumnChart from '../components/charts/ColumnChart.vue'
import DonutChart from '../components/charts/DonutChart.vue'
import EstadoCarregando from '../components/ui/EstadoCarregando.vue'
import EstadoVazio from '../components/ui/EstadoVazio.vue'
import KpiCard from '../components/charts/KpiCard.vue'
import MensagemErro from '../components/ui/MensagemErro.vue'
import PageHeader from '../components/ui/PageHeader.vue'
import { STATUS } from '../constants/tcc.js'
import { tccsService } from '../services/recursos.js'
import {
  agruparNosMaiores,
  ordenarPorRotulo,
  ordenarPorValor,
  paraLista,
  percentual,
} from '../utils/graficos.js'

export default {
  name: 'PainelView',
  components: {
    AppCard,
    BarChart,
    ColumnChart,
    DonutChart,
    EstadoCarregando,
    EstadoVazio,
    KpiCard,
    MensagemErro,
    PageHeader,
  },
  data() {
    return {
      estatisticas: null, // o objeto que a API devolve
      carregando: true,
      erro: '',
      atualizadoEm: '',
    }
  },
  computed: {
    total() {
      return this.estatisticas.total_geral
    },

    // Sempre os 4 status, na ordem das constantes. Os que a API omitiu valem 0.
    // Percorremos STATUS (e não por_status) justamente para isso.
    porStatus() {
      return STATUS.map((status) => ({
        rotulo: status.rotulo,
        valor: this.estatisticas.por_status[status.rotulo] || 0,
        cor: `var(--status-${status.valor}-cor)`,
        destino: { name: 'tccs', query: { status: status.valor } },
      }))
    },

    // O total + um cartão por status
    indicadores() {
      const doTotal = {
        rotulo: 'Total de TCCs',
        valor: this.total,
        detalhe: 'cadastrados no sistema',
        variante: 'marca',
      }

      // O índice do map pega o código do status correspondente em STATUS
      const doStatus = this.porStatus.map((item, indice) => ({
        rotulo: item.rotulo,
        valor: item.valor,
        detalhe: `${percentual(item.valor, this.total)}% do total`,
        variante: STATUS[indice].valor,
      }))

      return [doTotal, ...doStatus]
    },

    porTipo() {
      return ordenarPorValor(paraLista(this.estatisticas.por_tipo))
    },

    porIdioma() {
      const cores = ['var(--cor-primaria-2)', 'var(--cor-destaque)', '#7a8aa6', '#c9a46b']

      // indice % cores.length: o resto da divisão faz a lista de cores "dar a volta"
      return ordenarPorValor(paraLista(this.estatisticas.por_idioma)).map((item, indice) => ({
        ...item,
        cor: cores[indice % cores.length],
      }))
    },

    // Semestres em ordem cronológica: "2025/1" vem antes de "2025/2"
    porSemestre() {
      return ordenarPorRotulo(paraLista(this.estatisticas.por_semestre))
    },

    // Os 8 orientadores com mais TCCs; o resto vira "Outros"
    topOrientadores() {
      return agruparNosMaiores(ordenarPorValor(paraLista(this.estatisticas.por_orientador)), 8)
    },

    porCurso() {
      return ordenarPorValor(paraLista(this.estatisticas.por_curso))
    },
  },
  created() {
    this.carregar()
  },
  methods: {
    async carregar() {
      this.carregando = true
      this.erro = ''

      try {
        this.estatisticas = await tccsService.estatisticas()
        this.atualizadoEm = new Date().toLocaleTimeString('pt-BR')
      } catch (erro) {
        this.erro = erro.mensagem || 'Não foi possível carregar as estatísticas.'
      } finally {
        this.carregando = false
      }
    },
  },
}
</script>