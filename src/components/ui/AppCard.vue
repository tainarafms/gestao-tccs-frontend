<template>
  <section class="cartao">
    <!-- O título só aparece se a prop "titulo" foi informada -->
    <h2 v-if="titulo" class="cartao__titulo">{{ titulo }}</h2>
    <!-- slot padrão: o conteúdo que o pai colocar entre <AppCard> e </AppCard> aparece aqui -->
    <slot />
  </section>
</template>

<script>
export default {
  name: 'AppCard',
  props: {
    titulo: { type: String, default: '' },
  },
}
</script>

<style scoped>
.cartao__titulo {
  font-size: 1.1rem;
  margin-bottom: 1rem;
}
</style>