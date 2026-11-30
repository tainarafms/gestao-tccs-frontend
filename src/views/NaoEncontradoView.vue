<template>
  <div class="pilha">
    <PageHeader titulo="Página não encontrada" subtitulo="O endereço que você tentou abrir não existe." />
    <AppCard>
      <EstadoVazio icone="alert-circle" mensagem="Erro 404">
        <!-- Este botão entra no SLOT do EstadoVazio (T03) -->
        <RouterLink class="btn btn--primario" :to="{ name: 'painel' }">Voltar ao painel</RouterLink>
      </EstadoVazio>
    </AppCard>
  </div>
</template>

<script>
import AppCard from '../components/ui/AppCard.vue'
import EstadoVazio from '../components/ui/EstadoVazio.vue'
import PageHeader from '../components/ui/PageHeader.vue'

export default {
  name: 'NaoEncontradoView',
  components: { AppCard, EstadoVazio, PageHeader },
}
</script>