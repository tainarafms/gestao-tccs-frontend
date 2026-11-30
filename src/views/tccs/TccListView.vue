<template>
  <div class="pilha">
    <PageHeader titulo="TCCs" subtitulo="Listagem de trabalhos de conclusão de curso." />
    <AppCard>
      <EstadoVazio icone="file-text" mensagem="A listagem será construída no T06." />
    </AppCard>
  </div>
</template>

<script>
import AppCard from '../../components/ui/AppCard.vue'
import EstadoVazio from '../../components/ui/EstadoVazio.vue'
import PageHeader from '../../components/ui/PageHeader.vue'

export default {
  name: 'TccListView',
  components: { AppCard, EstadoVazio, PageHeader },
}
</script>