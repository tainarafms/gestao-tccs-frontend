<template>
  <div class="pilha">
    <PageHeader :titulo="`TCC #${id}`" subtitulo="Os detalhes serão construídos no T09.">
      <template #acoes>
        <button class="btn btn--contorno" @click="voltar">← Voltar para a lista</button>
      </template>
    </PageHeader>

    <AppCard titulo="Navegação de teste">
      <div class="pilha">
        <div class="linha">
          <button class="btn btn--contorno btn--pequeno" :disabled="id <= 1" @click="irPara(id - 1)">
            ← TCC anterior
          </button>
          <button class="btn btn--contorno btn--pequeno" @click="irPara(id + 1)">
            Próximo TCC →
          </button>
        </div>
        <p class="texto-suave">
          Lido da URL: <code>$route.params.id</code> = "{{ $route.params.id }}"
          (tipo: <strong>{{ tipoDoParametro }}</strong>)
        </p>
        <!-- Prova de que o carregar() roda na criação E a cada mudança de id -->
        <p class="texto-suave">
          A função <code>carregar()</code> (futura chamada à API) já rodou <strong>{{ cargas }}</strong> vez(es).
        </p>
      </div>
    </AppCard>
  </div>
</template>

<script>
import AppCard from '../../components/ui/AppCard.vue'
import PageHeader from '../../components/ui/PageHeader.vue'

export default {
  name: 'TccDetalheView',
  components: { AppCard, PageHeader },
  data() {
    return {
      cargas: 0, // quantas vezes o carregar() rodou (só para demonstrar)
    }
  },
  computed: {
    id() {
      return Number(this.$route.params.id)
    },
    tipoDoParametro() {
      return typeof this.$route.params.id
    },
  },
  // watch: o Vue chama a função SEMPRE que o dado observado muda.
  // O nome da opção ("id") é o nome do dado observado (aqui, o computed id).
  watch: {
    id: {
      handler() {
        this.carregar() // no T09, aqui entra a busca do TCC na API
      },
      // immediate: true faz o handler rodar TAMBÉM na criação do componente,
      // então o created() deixa de ser necessário
      immediate: true,
    },
  },
  methods: {
    // Por enquanto só conta; no T09 vira a chamada à API
    carregar() {
      this.cargas++
    },
    irPara(novoId) {
      this.$router.push({ name: 'tcc-detalhe', params: { id: novoId } })
    },
    voltar() {
      this.$router.push({ name: 'tccs' })
    },
  },
}
</script>