<template>
  <!-- Tela provisória para as seções ainda não construídas -->
  <div class="pilha">
    <PageHeader
      :titulo="$route.meta.titulo"
      subtitulo="Esta seção será construída nos próximos tutoriais."
    />
    <AppCard>
      <EstadoVazio icone="layers" mensagem="Em construção" />
    </AppCard>
  </div>
</template>

<script>
import AppCard from '../components/ui/AppCard.vue'
import EstadoVazio from '../components/ui/EstadoVazio.vue'
import PageHeader from '../components/ui/PageHeader.vue'

export default {
  name: 'EmBreveView',
  components: { AppCard, EstadoVazio, PageHeader },
}
</script>