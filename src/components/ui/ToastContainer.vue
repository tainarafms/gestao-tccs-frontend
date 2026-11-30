<template>
  <div class="toasts" aria-live="polite">
    <!-- TransitionGroup anima itens ENTRANDO e SAINDO de uma lista (classes .toast-enter-* e .toast-leave-*) -->
    <TransitionGroup name="toast">
      <div
        v-for="item in itens"
        :key="item.id"
        class="toast"
        :class="`toast--${item.tipo}`"
        role="status"
      >
        <AppIcon :nome="item.tipo === 'erro' ? 'alert-circle' : 'check'" :tamanho="18" />
        <span class="toast__texto">{{ item.mensagem }}</span>
        <button class="toast__fechar" aria-label="Fechar aviso" @click="fechar(item.id)">
          <AppIcon nome="x" :tamanho="16" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script>
import AppIcon from './AppIcon.vue'
import { estado, fechar } from '../../stores/notificacoes.js'

export default {
  name: 'ToastContainer',
  components: { AppIcon },
  computed: {
    // Ler estado.itens aqui faz o Vue rastrear: a lista na tela se atualiza sozinha
    itens() {
      return estado.itens
    },
  },
  // O template só enxerga data/computed/methods/props (T03): registramos a função importada
  methods: { fechar },
}
</script>

<style scoped>
.toasts {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: min(360px, calc(100vw - 2rem));
}
.toast {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.75rem 0.9rem;
  background: #fff;
  border: 1px solid var(--cor-borda);
  border-left: 4px solid var(--status-2-cor);
  border-radius: var(--raio-pequeno);
  box-shadow: var(--sombra);
}
.toast--sucesso .icone {
  color: var(--status-2-cor);
}
.toast--erro {
  border-left-color: var(--cor-perigo);
}
.toast--erro .icone {
  color: var(--cor-perigo);
}
.toast__texto {
  flex: 1;
}
.toast__fechar {
  display: inline-grid;
  place-items: center;
  border: none;
  background: transparent;
  color: var(--cor-texto-suave);
  cursor: pointer;
}

/* animação de entrada e saída */
.toast-enter-active,
.toast-leave-active {
  transition: all 0.25s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(24px);
}
</style>