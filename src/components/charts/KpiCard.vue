<template>
  <!-- Cartão de indicador: rótulo pequeno, número grande e um detalhe opcional -->
  <div class="kpi" :class="`kpi--${variante}`">
    <span class="kpi__rotulo">{{ rotulo }}</span>
    <strong class="kpi__valor">{{ valor }}</strong>
    <span v-if="detalhe" class="kpi__detalhe">{{ detalhe }}</span>
  </div>
</template>

<script>
export default {
  name: 'KpiCard',
  props: {
    rotulo: { type: String, required: true },
    valor: { type: Number, required: true },
    detalhe: { type: String, default: '' },
    // 'marca' (cor principal) ou o código do status ('0' a '3')
    variante: { type: String, default: 'marca' },
  },
}
</script>

<style scoped>
/* Mesmo truque do StatusSelector (T09): cada variante define a SUA --cor */
.kpi {
  --cor: var(--cor-primaria);
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 1rem 1.2rem;
  background: var(--cor-superficie);
  border: 1px solid var(--cor-borda);
  border-left: 5px solid var(--cor);
  border-radius: var(--raio);
  box-shadow: var(--sombra);
}
.kpi--0 { --cor: var(--status-0-cor); }
.kpi--1 { --cor: var(--status-1-cor); }
.kpi--2 { --cor: var(--status-2-cor); }
.kpi--3 { --cor: var(--status-3-cor); }

.kpi__rotulo {
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--cor-texto-suave);
}
.kpi__valor {
  font-family: var(--fonte-titulo);
  font-size: 2.2rem;
  line-height: 1.1;
  color: var(--cor);
}
.kpi__detalhe {
  font-size: 0.85rem;
  color: var(--cor-texto-suave);
}
</style>