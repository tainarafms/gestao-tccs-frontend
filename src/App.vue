<template>
  <!-- O layout "abraça" a tela da vez: o <RouterView /> cai dentro do <slot /> do AppLayout -->
  <AppLayout>
    <RouterView />
  </AppLayout>
</template>

<script>
import AppLayout from './components/layout/AppLayout.vue'

export default {
  name: 'App',
  components: { AppLayout },
}
</script>