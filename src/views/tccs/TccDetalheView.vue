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
          <!-- :disabled com uma expressão: desabilita no TCC 1 -->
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
  computed: {
    id() {
      return Number(this.$route.params.id)
    },
    // Só para provar que o parâmetro chega como texto
    tipoDoParametro() {
      return typeof this.$route.params.id
    },
  },
  methods: {
    irPara(novoId) {
      this.$router.push({ name: 'tcc-detalhe', params: { id: novoId } })
    },
    // Navega por NOME para um destino fixo (em vez de back(), que pode sair do site)
    voltar() {
      this.$router.push({ name: 'tccs' })
    },
  },
}
</script>