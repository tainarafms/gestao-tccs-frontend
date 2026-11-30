<template>
  <div class="pilha">
    <PageHeader titulo="TCCs" subtitulo="Listagem de trabalhos de conclusão de curso.">
      <template #acoes>
        <!-- Um RouterLink vira um <a>, então aceita as classes de botão do tema -->
        <RouterLink class="btn btn--destaque" :to="{ name: 'tcc-novo' }">
          <AppIcon nome="plus" :tamanho="16" />
          Novo TCC
        </RouterLink>
      </template>
    </PageHeader>

    <AppCard titulo="Navegação de teste (some no T06)">
      <div class="pilha">
        <p class="texto-suave">Links criados com o <strong>nome da rota</strong> e o <strong>parâmetro</strong>:</p>
        <div class="linha">
          <!-- O Vue Router monta /tccs/1, /tccs/2... a partir do NOME da rota e do parâmetro -->
          <RouterLink
            v-for="n in [1, 2, 3]"
            :key="n"
            class="btn btn--contorno btn--pequeno"
            :to="{ name: 'tcc-detalhe', params: { id: n } }"
          >
            Abrir TCC {{ n }}
          </RouterLink>
        </div>

        <p class="texto-suave">Navegação feita <strong>por código</strong>:</p>
        <div class="linha">
          <button class="btn btn--primario btn--pequeno" @click="abrirTcc(3)">
            Abrir TCC 3 (via código)
          </button>
        </div>
      </div>
    </AppCard>
  </div>
</template>

<script>
import AppCard from '../../components/ui/AppCard.vue'
import AppIcon from '../../components/ui/AppIcon.vue'
import PageHeader from '../../components/ui/PageHeader.vue'

export default {
  name: 'TccListView',
  components: { AppCard, AppIcon, PageHeader },
  methods: {
    // Navegação PROGRAMÁTICA: usada depois de uma ação (salvar, apagar...)
    abrirTcc(id) {
      this.$router.push({ name: 'tcc-detalhe', params: { id } })
    },
  },
}
</script>