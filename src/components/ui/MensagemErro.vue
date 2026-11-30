<template>
  <div class="alerta alerta--erro" role="alert">
    <AppIcon nome="alert-circle" :tamanho="20" />
    <div class="erro__corpo">
      <strong>Algo deu errado.</strong>
      <p class="erro__texto">{{ mensagem }}</p>
      <!-- O filho NÃO decide o que fazer: só AVISA o pai com o evento "tentar-novamente" -->
      <button class="btn btn--contorno btn--pequeno" @click="$emit('tentar-novamente')">
        Tentar novamente
      </button>
    </div>
  </div>
</template>

<script>
import AppIcon from './AppIcon.vue'

export default {
  name: 'MensagemErro',
  components: { AppIcon },
  props: {
    mensagem: { type: String, default: 'Não foi possível carregar os dados.' },
  },
  // No Vue 3, o componente declara os eventos que emite
  emits: ['tentar-novamente'],
}
</script>

<style scoped>
.erro__corpo {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: flex-start;
}
.erro__texto {
  margin: 0;
}
</style>