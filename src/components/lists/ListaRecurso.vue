<template>
  <div class="pilha">
    <PageHeader :titulo="titulo" :subtitulo="subtitulo">
      <template #acoes>
        <button v-if="busca" class="btn btn--contorno" @click="busca = ''">
          <AppIcon nome="x" :tamanho="16" />
          Limpar busca
        </button>
        <slot name="acoes" />
      </template>
    </PageHeader>

    <AppCard>
      <div class="pilha">
        <div class="lista__controles">
          <SearchInput v-model="busca" :placeholder="placeholder" class="lista__busca" />
          <slot name="filtros" />
        </div>

        <MensagemErro v-if="erro" :mensagem="erro" @tentar-novamente="carregar" />

        <EstadoCarregando v-else-if="carregando && linhas.length === 0" />

        <EstadoVazio v-else-if="linhasFiltradas.length === 0" mensagem="Nenhum resultado encontrado." />

        <div v-else class="pilha">
          <div class="tabela-wrapper" :class="{ 'lista--atualizando': carregando }">
            <table class="tabela">
              <thead>
                <tr>
                  <!--
                    Cabeçalho: se a coluna é "ordenavel", o título vira um BOTÃO que ordena por ela.
                    aria-sort informa leitores de tela qual coluna está ordenada e em que direção
                    (quando devolve null, o Vue remove o atributo).
                  -->
                  <th v-for="coluna in colunas" :key="coluna.chave" :aria-sort="ariaSort(coluna)">
                    <button
                      v-if="coluna.ordenavel"
                      type="button"
                      class="th-ordenar"
                      @click="ordenarPor(coluna.chave)"
                    >
                      {{ coluna.rotulo }}
                      <span class="th-ordenar__seta" aria-hidden="true">{{ indicador(coluna.chave) }}</span>
                    </button>
                    <template v-else>{{ coluna.rotulo }}</template>
                  </th>
                </tr>
              </thead>
              <tbody>
                <!-- Agora a tabela percorre linhasVisiveis (a página atual), não todas as linhas -->
                <tr
                  v-for="linha in linhasVisiveis"
                  :key="linha.id"
                  :class="{ 'tabela__linha--clicavel': linhaClicavel }"
                  @click="aoClicar(linha)"
                >
                  <td v-for="coluna in colunas" :key="coluna.chave">
                    <slot name="celula" :linha="linha" :coluna="coluna">
                      {{ linha[coluna.chave] }}
                    </slot>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Controles de página: só aparecem se houver mais de uma página -->
          <nav v-if="totalPaginas > 1" class="paginacao" aria-label="Paginação da tabela">
            <button
              type="button"
              class="btn btn--contorno btn--pequeno"
              :disabled="paginaAtual === 1"
              @click="pagina = paginaAtual - 1"
            >
              ← Anterior
            </button>
            <span class="texto-suave">Página {{ paginaAtual }} de {{ totalPaginas }}</span>
            <button
              type="button"
              class="btn btn--contorno btn--pequeno"
              :disabled="paginaAtual === totalPaginas"
              @click="pagina = paginaAtual + 1"
            >
              Próxima →
            </button>
          </nav>
        </div>

        <p v-if="!erro && linhas.length > 0" class="texto-suave">Mostrando {{ resumo }}.</p>
      </div>
    </AppCard>
  </div>
</template>

<script>
import AppCard from '../ui/AppCard.vue'
import AppIcon from '../ui/AppIcon.vue'
import EstadoCarregando from '../ui/EstadoCarregando.vue'
import EstadoVazio from '../ui/EstadoVazio.vue'
import MensagemErro from '../ui/MensagemErro.vue'
import PageHeader from '../ui/PageHeader.vue'
import SearchInput from '../ui/SearchInput.vue'

export default {
  name: 'ListaRecurso',
  components: { AppCard, AppIcon, EstadoCarregando, EstadoVazio, MensagemErro, PageHeader, SearchInput },

  props: {
    titulo: { type: String, required: true },
    subtitulo: { type: String, default: '' },
    rotuloItens: { type: String, default: 'itens' },
    placeholder: { type: String, default: 'Buscar...' },
    // [{ chave: 'nome', rotulo: 'Nome', ordenavel: true }, ...]
    // "ordenavel" é opcional: só as colunas marcadas têm o botão de ordenar no cabeçalho.
    colunas: { type: Array, required: true },
    fonte: { type: Function, required: true },
    buscaNoServidor: { type: Boolean, default: false },
    camposBusca: { type: Array, default: () => [] },
    filtroExtra: { type: Function, default: null },
    linhaClicavel: { type: Boolean, default: false },
    // NOVO: linhas por página (a API não pagina; fatiamos a lista no navegador). 0 = sem paginação.
    porPagina: { type: Number, default: 10 },
  },
  emits: ['clicar-linha'],

  data() {
    return {
      linhas: [],
      carregando: true,
      erro: '',
      busca: this.$route.query.busca || '',
      temporizador: null,
      pedidoAtual: 0,
      // NOVO: a ordenação atual ('' = a ordem original da API) e a página atual
      ordemChave: '',
      ordemDirecao: 'asc', // 'asc' (crescente) ou 'desc' (decrescente)
      pagina: 1,
    }
  },

  computed: {
    // 1) busca no navegador + filtros extras (igual ao T06)
    linhasFiltradas() {
      let resultado = this.linhas

      if (!this.buscaNoServidor) {
        const termo = this.busca.trim().toLowerCase()

        if (termo) {
          resultado = resultado.filter((linha) =>
            this.camposBusca.some((campo) =>
              String(linha[campo] || '').toLowerCase().includes(termo),
            ),
          )
        }
      }

      if (this.filtroExtra) {
        resultado = resultado.filter((linha) => this.filtroExtra(linha))
      }

      return resultado
    },

    // 2) NOVO: a lista filtrada, ordenada pela coluna escolhida
    linhasOrdenadas() {
      if (!this.ordemChave) {
        return this.linhasFiltradas
      }

      const chave = this.ordemChave
      const fator = this.ordemDirecao === 'asc' ? 1 : -1 // 1 mantém a ordem; -1 inverte

      // sort ALTERA o array: ordenamos uma CÓPIA ([...lista]), como no T01.
      // localeCompare compara textos respeitando acentos e o português;
      // { numeric: true } faz "2" vir antes de "10"; sensitivity 'base' ignora maiúsculas.
      return [...this.linhasFiltradas].sort(
        (a, b) =>
          fator *
          String(a[chave] ?? '').localeCompare(String(b[chave] ?? ''), 'pt-BR', {
            numeric: true,
            sensitivity: 'base',
          }),
      )
    },

    // 3) NOVO: quantas páginas existem (no mínimo 1)
    totalPaginas() {
      if (this.porPagina <= 0) return 1
      return Math.max(1, Math.ceil(this.linhasOrdenadas.length / this.porPagina))
    },

    // A página atual "presa" entre 1 e o total (evita ficar numa página que deixou de existir)
    paginaAtual() {
      return Math.min(Math.max(this.pagina, 1), this.totalPaginas)
    },

    // 4) NOVO: só as linhas da página atual. slice(início, fim) corta um pedaço da lista.
    linhasVisiveis() {
      if (this.porPagina <= 0) return this.linhasOrdenadas

      const inicio = (this.paginaAtual - 1) * this.porPagina
      return this.linhasOrdenadas.slice(inicio, inicio + this.porPagina)
    },

    // Texto do rodapé: "11 a 20 (35 TCCs)" ou "3 de 12 alunos"
    resumo() {
      const total = this.linhas.length
      const filtradas = this.linhasOrdenadas.length
      const quantidade =
        filtradas === total
          ? `${total} ${this.rotuloItens}`
          : `${filtradas} de ${total} ${this.rotuloItens}`

      if (this.totalPaginas > 1) {
        const inicio = (this.paginaAtual - 1) * this.porPagina + 1
        const fim = Math.min(this.paginaAtual * this.porPagina, filtradas)
        return `${inicio} a ${fim} (${quantidade})`
      }

      return quantidade
    },
  },

  created() {
    this.carregar()
  },
  beforeUnmount() {
    clearTimeout(this.temporizador)
  },

  methods: {
    async carregar() {
      const pedido = ++this.pedidoAtual
      this.carregando = true
      this.erro = ''

      try {
        const termo = this.buscaNoServidor ? this.busca.trim() : ''
        const linhas = await this.fonte(termo)

        if (pedido !== this.pedidoAtual) return
        this.linhas = linhas
      } catch (erro) {
        if (pedido !== this.pedidoAtual) return
        this.erro = erro.mensagem || 'Não foi possível carregar os dados.'
      } finally {
        if (pedido === this.pedidoAtual) this.carregando = false
      }
    },
    aoClicar(linha) {
      if (this.linhaClicavel) this.$emit('clicar-linha', linha)
    },

    // NOVO: clicou no cabeçalho de uma coluna
    ordenarPor(chave) {
      if (this.ordemChave === chave) {
        // mesma coluna: inverte a direção
        this.ordemDirecao = this.ordemDirecao === 'asc' ? 'desc' : 'asc'
      } else {
        // outra coluna: começa crescente
        this.ordemChave = chave
        this.ordemDirecao = 'asc'
      }
    },
    // NOVO: a setinha do cabeçalho
    indicador(chave) {
      if (this.ordemChave !== chave) return '↕'
      return this.ordemDirecao === 'asc' ? '▲' : '▼'
    },
    // NOVO: o valor do atributo aria-sort de uma coluna
    ariaSort(coluna) {
      if (!coluna.ordenavel) return null
      if (this.ordemChave !== coluna.chave) return 'none'
      return this.ordemDirecao === 'asc' ? 'ascending' : 'descending'
    },
  },

  watch: {
    busca(novoTermo) {
      this.$router.replace({ query: novoTermo ? { busca: novoTermo } : {} })

      if (this.buscaNoServidor) {
        clearTimeout(this.temporizador)
        this.temporizador = setTimeout(() => this.carregar(), 400)
      }
    },
    // NOVO: quando o conjunto de linhas ou a ordem muda, volta para a página 1
    linhasFiltradas() {
      this.pagina = 1
    },
    ordemChave() {
      this.pagina = 1
    },
    ordemDirecao() {
      this.pagina = 1
    },
  },
}
</script>

<style scoped>
.lista__controles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}
.lista__busca {
  flex: 1 1 260px;
}
.lista--atualizando {
  opacity: 0.55;
  transition: opacity 0.15s;
}
/* Botão do cabeçalho: herda a aparência do <th> (maiúsculas, tamanho, cor) */
.th-ordenar {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  color: inherit;
  cursor: pointer;
}
.th-ordenar:hover {
  color: var(--cor-primaria);
}
.th-ordenar__seta {
  font-size: 0.7rem;
}
.paginacao {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.9rem;
}
</style>