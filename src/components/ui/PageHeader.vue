<template>
  <header class="page-header">
    <div>
      <h1 class="page-header__titulo">{{ titulo }}</h1>
      <!-- '' é "falso" em JavaScript: o parágrafo some quando não há subtítulo -->
      <p v-if="subtitulo" class="page-header__subtitulo texto-suave">{{ subtitulo }}</p>
    </div>

    <div class="page-header__acoes">
      <!-- slot NOMEADO: o pai preenche com <template #acoes> ... </template> -->
      <slot name="acoes" />
    </div>
  </header>
</template>

<script>
export default {
  name: 'PageHeader',
  props: {
    // obrigatória: sem título, o Vue avisa no console
    titulo: { type: String, required: true },
    // opcional: vale '' quando ausente
    subtitulo: { type: String, default: '' },
  },
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1.5rem;
}
.page-header__titulo {
  font-size: 1.9rem;
  margin: 0 0 0.25rem;
}
.page-header__subtitulo {
  margin: 0;
}
.page-header__acoes {
  display: flex;
  gap: 0.5rem;
}
</style>