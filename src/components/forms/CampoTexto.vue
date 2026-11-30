<template>
  <div class="campo">
    <!-- :for + :id ligam o rótulo ao campo: clicar no rótulo foca o campo, e leitores de tela leem o rótulo -->
    <label :for="idCampo" class="campo__rotulo">
      {{ rotulo }}<span v-if="obrigatorio" class="campo__obrigatorio" aria-hidden="true"> *</span>
    </label>

    <!-- O mesmo componente desenha uma <textarea> ou um <input>, conforme a prop "multilinha" -->
    <textarea
      v-if="multilinha"
      :id="idCampo"
      class="textarea"
      :class="{ 'textarea--erro': erro }"
      :value="modelValue"
      :maxlength="maximo || null"
      :aria-invalid="erro ? 'true' : 'false'"
      @input="$emit('update:modelValue', $event.target.value)"
    ></textarea>

    <!--
      :value mostra o que o pai mandou; @input avisa o pai a cada tecla (v-model de componente).
      :maxlength="maximo || null": com maximo 0, o || entrega null e o Vue REMOVE o atributo (sem limite).
      aria-invalid="true" avisa tecnologias assistivas e serve de marcador para focar o primeiro erro.
    -->
    <input
      v-else
      :id="idCampo"
      class="input"
      :class="{ 'input--erro': erro }"
      type="text"
      :value="modelValue"
      :maxlength="maximo || null"
      :aria-invalid="erro ? 'true' : 'false'"
      @input="$emit('update:modelValue', $event.target.value)"
    />

    <span v-if="ajuda && !erro" class="campo__ajuda">{{ ajuda }}</span>
    <!-- role="alert": leitores de tela anunciam a mensagem assim que ela aparece -->
    <span v-if="erro" class="campo__erro" role="alert">{{ erro }}</span>
  </div>
</template>

<script>
export default {
  name: 'CampoTexto',
  props: {
    rotulo: { type: String, required: true },
    nome: { type: String, required: true }, // vira o id do campo (liga o label ao input)
    modelValue: { type: String, default: '' },
    erro: { type: String, default: '' },
    ajuda: { type: String, default: '' },
    multilinha: { type: Boolean, default: false },
    obrigatorio: { type: Boolean, default: false },
    maximo: { type: Number, default: 0 }, // 0 = sem limite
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