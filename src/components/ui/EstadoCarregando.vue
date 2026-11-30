<template>
  <!-- Spinner + texto. role="status" avisa leitores de tela que algo está carregando. -->
  <div class="carregando" role="status">
    <div class="spinner"></div>
    <span>{{ texto }}</span>
  </div>
</template>

<script>
// Componente sem lógica: só apresentação. Será usado em TODA chamada à API.
export default {
  name: 'EstadoCarregando',
  props: {
    texto: { type: String, default: 'Carregando...' },
  },
}
</script>

<style scoped>
.carregando {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 2.5rem 1rem;
  color: var(--cor-texto-suave);
}
</style>