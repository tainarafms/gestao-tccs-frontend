<template>
  <div class="pilha">
    <PageHeader :titulo="titulo" :subtitulo="subtitulo">
      <template #acoes>
        <button v-if="busca" class="btn btn--contorno" @click="busca = ''">
          <AppIcon nome="x" :tamanho="16" />
          Limpar busca
        </button>
        <!-- Slot "acoes" REPASSADO ao PageHeader: a tela que usa a lista pode pôr botões aqui -->
        <slot name="acoes" />
      </template>
    </PageHeader>

    <AppCard>
      <div class="pilha">
        <div class="lista__controles">
          <SearchInput v-model="busca" :placeholder="placeholder" class="lista__busca" />
          <!-- Slot "filtros": controles extras ao lado da busca (usado pela tela de TCCs) -->
          <slot name="filtros" />
        </div>

        <!-- Cadeia de estados (a ordem importa): erro, carregando, vazio, tabela -->
        <MensagemErro v-if="erro" :mensagem="erro" @tentar-novamente="carregar" />

        <!-- Spinner só na PRIMEIRA carga; nas buscas seguintes a tabela continua visível -->
        <EstadoCarregando v-else-if="carregando && linhas.length === 0" />

        <EstadoVazio v-else-if="linhasFiltradas.length === 0" mensagem="Nenhum resultado encontrado." />

        <div v-else class="tabela-wrapper" :class="{ 'lista--atualizando': carregando }">
          <table class="tabela">
            <thead>
              <tr>
                <!-- A tabela é GERADA pelas colunas: nova coluna = novo item no array -->
                <th v-for="coluna in colunas" :key="coluna.chave">{{ coluna.rotulo }}</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="linha in linhasFiltradas"
                :key="linha.id"
                :class="{ 'tabela__linha--clicavel': linhaClicavel }"
                @click="aoClicar(linha)"
              >
                <td v-for="coluna in colunas" :key="coluna.chave">
                  <!--
                    SLOT COM ESCOPO: o filho (esta lista) ENVIA linha e coluna para quem usa.
                    O conteúdo dentro do <slot> é o padrão, usado quando a tela não personaliza.
                  -->
                  <slot name="celula" :linha="linha" :coluna="coluna">
                    {{ linha[coluna.chave] }}
                  </slot>
                </td>
              </tr>
            </tbody>
          </table>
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

  // PROPS: só o que MUDA de uma listagem para outra
  props: {
    titulo: { type: String, required: true },
    subtitulo: { type: String, default: '' },
    rotuloItens: { type: String, default: 'itens' },
    placeholder: { type: String, default: 'Buscar...' },
    // [{ chave: 'nome', rotulo: 'Nome' }, ...]
    colunas: { type: Array, required: true },
    // async (termo) => array de linhas. Uma FUNÇÃO: quem sabe buscar os dados é a tela
    // que usa o componente (inversão de controle).
    fonte: { type: Function, required: true },
    // true: a busca vai para a API (?search=). false: filtra no navegador.
    buscaNoServidor: { type: Boolean, default: false },
    // chaves das colunas onde a busca no frontend procura.
    // Valor padrão de lista/objeto SEMPRE em forma de função: () => []
    camposBusca: { type: Array, default: () => [] },
    // função (linha) => true/false para filtros adicionais da tela
    filtroExtra: { type: Function, default: null },
    linhaClicavel: { type: Boolean, default: false },
  },
  emits: ['clicar-linha'],

  data() {
    return {
      linhas: [], // as linhas recebidas da "fonte"
      carregando: true,
      erro: '',
      busca: this.$route.query.busca || '', // a busca nasce lida da URL (T04)
      temporizador: null, // identificação do debounce
      pedidoAtual: 0, // contador de pedidos (para descartar respostas antigas)
    }
  },

  computed: {
    // O "motor" da tabela: parte da lista completa e aplica, em ordem,
    // a busca no navegador (se for o caso) e os filtros extras.
    linhasFiltradas() {
      let resultado = this.linhas

      // Busca feita no navegador (só quando NÃO é no servidor)
      if (!this.buscaNoServidor) {
        const termo = this.busca.trim().toLowerCase()

        if (termo) {
          // "a linha casa se ALGUM dos campos contiver o termo"
          resultado = resultado.filter((linha) =>
            this.camposBusca.some((campo) =>
              String(linha[campo] || '').toLowerCase().includes(termo),
            ),
          )
        }
      }

      // Filtros adicionais da tela (ex.: status, tipo e semestre dos TCCs).
      // Como filtroExtra lê dados reativos da tela dona, este computed
      // se recalcula sozinho quando o filtro muda.
      if (this.filtroExtra) {
        resultado = resultado.filter((linha) => this.filtroExtra(linha))
      }

      return resultado
    },
    // Texto "12 alunos" ou "3 de 12 alunos"
    resumo() {
      const mostradas = this.linhasFiltradas.length
      const total = this.linhas.length

      return mostradas === total
        ? `${total} ${this.rotuloItens}`
        : `${mostradas} de ${total} ${this.rotuloItens}`
    },
  },

  created() {
    this.carregar() // busca inicial
  },
  beforeUnmount() {
    // Não deixar um debounce pendente disparar depois que a pessoa saiu da tela
    clearTimeout(this.temporizador)
  },

  methods: {
    async carregar() {
      const pedido = ++this.pedidoAtual // este é o pedido de número N
      this.carregando = true
      this.erro = ''

      try {
        const termo = this.buscaNoServidor ? this.busca.trim() : ''
        // Inversão de controle: o componente decide QUANDO buscar; a tela decide COMO.
        const linhas = await this.fonte(termo)

        // Resposta antiga: já existe um pedido mais novo, então ignore esta
        if (pedido !== this.pedidoAtual) return
        this.linhas = linhas
      } catch (erro) {
        if (pedido !== this.pedidoAtual) return
        this.erro = erro.mensagem || 'Não foi possível carregar os dados.'
      } finally {
        // Só desliga o "carregando" se este ainda for o pedido mais recente
        if (pedido === this.pedidoAtual) this.carregando = false
      }
    },
    aoClicar(linha) {
      if (this.linhaClicavel) this.$emit('clicar-linha', linha)
    },
  },

  watch: {
    busca(novoTermo) {
      // 1. a busca vai para a URL, como no T04/T05 (replace: sem entrada de histórico por tecla)
      this.$router.replace({ query: novoTermo ? { busca: novoTermo } : {} })

      // 2. busca no servidor: espera a pessoa parar de digitar (debounce de 400 ms).
      //    Na busca no navegador nada mais é preciso: o computed reage sozinho.
      if (this.buscaNoServidor) {
        clearTimeout(this.temporizador) // cancela a espera anterior
        this.temporizador = setTimeout(() => this.carregar(), 400) // agenda uma nova
      }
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
</style>