<template>
  <div class="campo">
    <label :for="idCampo" class="campo__rotulo">
      {{ rotulo }}<span v-if="obrigatorio" class="campo__obrigatorio" aria-hidden="true"> *</span>
    </label>

    <!-- @change (e não @input) é o evento natural de uma lista: dispara quando a pessoa escolhe uma opção -->
    <select
      :id="idCampo"
      class="select"
      :class="{ 'select--erro': erro }"
      :value="modelValue"
      :aria-invalid="erro ? 'true' : 'false'"
      @change="$emit('update:modelValue', $event.target.value)"
    >
      <!-- value="" é o valor de "nada escolhido": é o que o formulário valida como vazio -->
      <option value="">{{ placeholder }}</option>
      <option v-for="opcao in opcoes" :key="opcao.valor" :value="opcao.valor">
        {{ opcao.rotulo }}
      </option>
    </select>

    <span v-if="ajuda && !erro" class="campo__ajuda">{{ ajuda }}</span>
    <span v-if="erro" class="campo__erro" role="alert">{{ erro }}</span>
  </div>
</template>

<script>
export default {
  name: 'CampoSelect',
  props: {
    rotulo: { type: String, required: true },
    nome: { type: String, required: true },
    // Aceita texto OU número: as opções podem ter valor numérico (ids) ou de texto ('MONOGRAFIA')
    modelValue: { type: [String, Number], default: '' },
    // [{ valor: 3, rotulo: 'Ana Souza' }, ...]. O componente não sabe de onde vêm; a tela monta.
    opcoes: { type: Array, required: true },
    placeholder: { type: String, default: 'Selecione...' },
    erro: { type: String, default: '' },
    ajuda: { type: String, default: '' },
    obrigatorio: { type: Boolean, default: false },
  },
  emits: ['update:modelValue'],
  computed: {
    idCampo() {
      return `campo-${this.nome}`
    },
  },
}
</script>

<style scoped>
.campo__obrigatorio {
  color: var(--cor-perigo);
}
</style>