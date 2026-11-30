<template>
  <div class="pilha">
    <!-- Crase (template literal) dentro de uma prop com ":" -->
    <PageHeader :titulo="`TCC #${id}`" subtitulo="Os detalhes serão construídos no T09." />
    <AppCard>
      <EstadoVazio icone="file-text" :mensagem="`Aqui aparecerão os dados do TCC de id ${id}.`" />
    </AppCard>
  </div>
</template>

<script>
import AppCard from '../../components/ui/AppCard.vue'
import EstadoVazio from '../../components/ui/EstadoVazio.vue'
import PageHeader from '../../components/ui/PageHeader.vue'

export default {
  name: 'TccDetalheView',
  components: { AppCard, EstadoVazio, PageHeader },
  computed: {
    // $route.params.id chega como TEXTO ("5"); Number(...) converte para número (5)
    id() {
      return Number(this.$route.params.id)
    },
  },
}
</script>