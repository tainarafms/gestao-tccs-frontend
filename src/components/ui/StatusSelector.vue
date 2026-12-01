<template>
  <!--
    fieldset + legend agrupam os botões de opção (grupo acessível). A legend fica sr-only
    (invisível, mas lida por leitores de tela). :disabled no fieldset desabilita TODOS os botões de uma vez.
  -->
  <fieldset class="seletor" :disabled="desabilitado">
    <legend class="sr-only">Escolha o status do TCC</legend>

    <!--
      O <label> é desenhado como um cartão colorido. :class com ARRAY + OBJETO: uma classe fixa
      por opção (seletor__opcao--2) e uma condicional (--ativa, só na opção escolhida).
    -->
    <label
      v-for="opcao in opcoes"
      :key="opcao.valor"
      class="seletor__opcao"
      :class="[`seletor__opcao--${opcao.valor}`, { 'seletor__opcao--ativa': opcao.valor === modelValue }]"
    >
      <!--
        Botão de opção NATIVO, escondido visualmente (sr-only). Mesmo "name" = um grupo:
        só um fica marcado e as setas do teclado alternam entre eles.
        :checked + @change = o v-model de componente (T03) aplicado a botões de opção.
      -->
      <input
        class="sr-only"
        type="radio"
        :name="nome"
        :value="opcao.valor"
        :checked="opcao.valor === modelValue"
        @change="$emit('update:modelValue', opcao.valor)"
      />
      <span class="seletor__marca"></span>
      <span class="seletor__texto">{{ opcao.rotulo }}</span>
      <!-- Etiqueta "atual" na opção que é o status vigente do TCC -->
      <span v-if="opcao.valor === atual" class="seletor__atual">atual</span>
    </label>
  </fieldset>
</template>

<script>
import { STATUS } from '../../constants/tcc.js'

export default {
  name: 'StatusSelector',
  props: {
    modelValue: { type: String, default: '' }, // o status escolhido ('0' a '3')
    atual: { type: String, default: '' }, // o status que o TCC tem hoje
    nome: { type: String, default: 'status' }, // nome do grupo de botões de opção
    desabilitado: { type: Boolean, default: false }, // trava a escolha enquanto salva
  },
  emits: ['update:modelValue'],
  computed: {
    // Expõe a constante ao template (T03)
    opcoes() {
      return STATUS
    },
  },
}
</script>

<style scoped>
.seletor {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 0.6rem;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
/* Variáveis CSS LOCAIS: cada opção define a SUA --cor e --fundo; as regras gerais as leem. */
.seletor__opcao {
  --cor: var(--cor-texto-suave);
  --fundo: #fff;
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.75rem 0.9rem;
  background: #fff;
  border: 2px solid var(--cor-borda);
  border-radius: var(--raio);
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}
.seletor__opcao--0 { --cor: var(--status-0-cor); --fundo: var(--status-0-fundo); }
.seletor__opcao--1 { --cor: var(--status-1-cor); --fundo: var(--status-1-fundo); }
.seletor__opcao--2 { --cor: var(--status-2-cor); --fundo: var(--status-2-fundo); }
.seletor__opcao--3 { --cor: var(--status-3-cor); --fundo: var(--status-3-fundo); }

.seletor__opcao:hover {
  border-color: var(--cor);
}
.seletor__opcao--ativa {
  border-color: var(--cor);
  background: var(--fundo);
}
.seletor__opcao:focus-within {
  outline: 3px solid rgba(232, 163, 61, 0.6);
  outline-offset: 2px;
}
.seletor__marca {
  flex-shrink: 0;
  width: 1rem;
  height: 1rem;
  border: 2px solid var(--cor);
  border-radius: 50%;
}
.seletor__opcao--ativa .seletor__marca {
  background: var(--cor);
  box-shadow: inset 0 0 0 3px var(--fundo);
}
.seletor__texto {
  font-weight: 600;
  color: var(--cor);
}
.seletor__atual {
  margin-left: auto;
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--cor-texto-suave);
}
.seletor:disabled .seletor__opcao {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>