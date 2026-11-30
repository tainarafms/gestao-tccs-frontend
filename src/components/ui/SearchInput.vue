<template>
  <div class="busca">
    <AppIcon nome="search" :tamanho="18" class="busca__icone" />
    <!--
      :value mostra o valor que o PAI mandou (prop descendo).
      @input avisa o PAI a cada tecla, com o texto novo (evento subindo).
      $event é o evento do navegador; $event.target.value é o texto digitado.
    -->
    <input
      class="input busca__campo"
      type="search"
      :value="modelValue"
      :placeholder="placeholder"
      @input="$emit('update:modelValue', $event.target.value)"
    />
  </div>
</template>

<script>
import AppIcon from './AppIcon.vue'

export default {
  name: 'SearchInput',
  components: { AppIcon },
  props: {
    // Estes dois nomes (modelValue e update:modelValue) são o contrato que
    // faz o v-model funcionar em um componente.
    modelValue: { type: String, default: '' },
    placeholder: { type: String, default: 'Buscar...' },
  },
  emits: ['update:modelValue'],
}
</script>

<style scoped>
.busca {
  position: relative;
}
.busca__icone {
  position: absolute;
  left: 0.8rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--cor-texto-suave);
  pointer-events: none;
}
.busca__campo {
  padding-left: 2.5rem;
}
</style>