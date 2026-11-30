<template>
  <!-- Mensagem "nada por aqui" com ícone. O slot permite o pai colocar um botão. -->
  <div class="vazio">
    <AppIcon :nome="icone" :tamanho="32" />
    <p class="vazio__texto">{{ mensagem }}</p>
    <slot />
  </div>
</template>

<script>
import AppIcon from './AppIcon.vue'

export default {
  name: 'EstadoVazio',
  // registro LOCAL: o componente declara os componentes que usa no template
  components: { AppIcon },
  props: {
    mensagem: { type: String, default: 'Nada por aqui ainda.' },
    icone: { type: String, default: 'search' },
  },
}
</script>

<style scoped>
.vazio {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 2.5rem 1rem;
  color: var(--cor-texto-suave);
  text-align: center;
}
.vazio__texto {
  margin: 0;
}
</style>