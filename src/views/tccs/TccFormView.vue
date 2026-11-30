<template>
  <div class="pilha">
    <PageHeader titulo="Novo TCC" subtitulo="O formulário de cadastro será construído no T07.">
      <template #acoes>
        <!-- RouterLink navegando POR NOME de rota: se o caminho mudar um dia, o link continua certo -->
        <RouterLink class="btn btn--contorno" :to="{ name: 'tccs' }">Cancelar</RouterLink>
      </template>
    </PageHeader>
    <AppCard>
      <EstadoVazio icone="plus" mensagem="Formulário em construção." />
    </AppCard>
  </div>
</template>

<script>
import AppCard from '../../components/ui/AppCard.vue'
import EstadoVazio from '../../components/ui/EstadoVazio.vue'
import PageHeader from '../../components/ui/PageHeader.vue'

export default {
  name: 'TccFormView',
  components: { AppCard, EstadoVazio, PageHeader },
}
</script>