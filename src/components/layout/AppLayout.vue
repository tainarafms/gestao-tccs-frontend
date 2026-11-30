<template>
  <!-- A classe app--menu-aberto liga/desliga a "gaveta" no celular. Nenhum código mexe no HTML: só o dado muda. -->
  <div class="app" :class="{ 'app--menu-aberto': menuAberto }">
    <aside class="app__lateral">
      <div class="marca">
        <span class="marca__icone"><AppIcon nome="award" :tamanho="22" /></span>
        <div>
          <strong class="marca__nome">Gestão de TCCs</strong>
          <small class="marca__sub">Plataforma acadêmica</small>
        </div>
      </div>

      <nav class="nav" aria-label="Navegação principal">
        <!-- O menu é GERADO a partir do array itensMenu; novo item = nova linha no array -->
        <RouterLink
          v-for="item in itensMenu"
          :key="item.caminho"
          :to="item.caminho"
          class="nav__item"
          active-class="nav__item--ativo"
          @click="menuAberto = false"
        >
          <AppIcon :nome="item.icone" :tamanho="18" />
          <span>{{ item.rotulo }}</span>
        </RouterLink>
      </nav>
    </aside>

    <!-- Fundo escuro que aparece atrás da gaveta no celular; clicar nele fecha o menu -->
    <div class="app__fundo" @click="menuAberto = false"></div>

    <div class="app__principal">
      <!-- Barra do topo (só aparece em telas pequenas) -->
      <header class="app__topo">
        <button class="btn-icone" aria-label="Abrir ou fechar o menu" @click="menuAberto = !menuAberto">
          <AppIcon nome="menu" />
        </button>
        <strong class="app__topo-titulo">{{ tituloAtual }}</strong>
      </header>

      <main class="app__conteudo">
        <!-- O layout não sabe qual tela vai aparecer: o <RouterView /> do App.vue entra neste slot -->
        <slot />
      </main>
    </div>
  </div>
</template>

<script>
import AppIcon from '../ui/AppIcon.vue'

export default {
  name: 'AppLayout',
  components: { AppIcon },
  data() {
    return {
      menuAberto: false, // true = gaveta aberta (só importa em tela pequena)
      itensMenu: [
        { rotulo: 'Painel', caminho: '/', icone: 'bar-chart' },
        { rotulo: 'TCCs', caminho: '/tccs', icone: 'file-text' },
        { rotulo: 'Alunos', caminho: '/alunos', icone: 'user' },
        { rotulo: 'Professores', caminho: '/professores', icone: 'users' },
        { rotulo: 'Cursos', caminho: '/cursos', icone: 'book-open' },
        { rotulo: 'Departamentos', caminho: '/departamentos', icone: 'briefcase' },
        { rotulo: 'Unidades Acadêmicas', caminho: '/unidades-academicas', icone: 'layers' },
      ],
    }
  },
  computed: {
    // $route é a ROTA ATUAL; meta guarda dados extras que definimos em router/index.js
    tituloAtual() {
      return this.$route.meta.titulo || ''
    },
  },
}
</script>

<style scoped>
.app {
  display: grid;
  grid-template-columns: 264px 1fr;
  min-height: 100vh;
}

/* ----- menu lateral ----- */
.app__lateral {
  align-self: start;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
  padding: 1.5rem 1rem;
  background: var(--cor-primaria);
  color: #fff;
}
.marca {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 0.5rem 1.5rem;
  margin-bottom: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}
.marca__icone {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--cor-destaque);
  color: var(--cor-primaria);
}
.marca__nome {
  display: block;
  font-family: var(--fonte-titulo);
  font-size: 1.15rem;
}
.marca__sub {
  color: rgba(255, 255, 255, 0.65);
}
.nav {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.nav__item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.7rem 0.85rem;
  border-radius: 10px;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
  text-decoration: none;
}
.nav__item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}
.nav__item--ativo {
  background: rgba(232, 163, 61, 0.16);
  color: var(--cor-destaque);
}

/* ----- área principal ----- */
.app__principal {
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.app__topo,
.app__fundo {
  display: none;
}
.app__conteudo {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

/* ----- telas pequenas: o menu vira "gaveta" ----- */
@media (max-width: 900px) {
  .app {
    grid-template-columns: 1fr;
  }
  .app__lateral {
    position: fixed;
    inset: 0 auto 0 0;
    width: 264px;
    z-index: 30;
    transform: translateX(-100%);
    transition: transform 0.2s ease;
  }
  .app--menu-aberto .app__lateral {
    transform: translateX(0);
  }
  .app--menu-aberto .app__fundo {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 20;
    background: rgba(10, 16, 32, 0.5);
  }
  .app__topo {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    position: sticky;
    top: 0;
    z-index: 10;
    padding: 0.75rem 1rem;
    background: var(--cor-superficie);
    border-bottom: 1px solid var(--cor-borda);
  }
  .app__conteudo {
    padding: 1.25rem 1rem;
  }
}
</style>