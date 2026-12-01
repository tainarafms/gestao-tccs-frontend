<template>
  <!-- role="img" + aria-label: leitores de tela leem a descrição em vez de cada pedaço do desenho -->
  <div v-if="itens.length" class="colunas" role="img" :aria-label="descricao">
    <div v-for="item in itens" :key="item.rotulo" class="colunas__item">
      <span class="colunas__valor">{{ item.valor }}</span>
      <div class="colunas__area">
        <!-- Mesma ideia do BarChart, mas com ALTURA em vez de largura -->
        <span
          class="colunas__barra"
          :style="{ height: item.altura + '%', background: cor }"
          :title="`${item.rotulo}: ${item.valor}`"
        ></span>
      </div>
      <span class="colunas__rotulo">{{ item.rotulo }}</span>
    </div>
  </div>
  <p v-else class="texto-suave">Sem dados para exibir.</p>
</template>

<script>
export default {
  name: 'ColumnChart',
  props: {
    dados: { type: Array, required: true }, // [{ rotulo, valor }]
    cor: { type: String, default: 'var(--cor-destaque)' },
  },
  computed: {
    itens() {
      const maior = Math.max(...this.dados.map((item) => item.valor), 1)

      return this.dados.map((item) => ({
        ...item,
        altura: item.valor > 0 ? Math.max((item.valor / maior) * 100, 3) : 0,
      }))
    },
    descricao() {
      const partes = this.dados.map((item) => `${item.rotulo}: ${item.valor}`)
      return `Gráfico de colunas. ${partes.join('; ')}.`
    },
  },
}
</script>

<style scoped>
.colunas {
  display: flex;
  align-items: stretch;
  gap: 0.5rem;
  height: 210px;
  overflow-x: auto;
}
.colunas__item {
  display: flex;
  flex: 1 0 48px;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
}
.colunas__valor {
  font-size: 0.85rem;
  font-weight: 700;
}
.colunas__area {
  display: flex;
  flex: 1;
  align-items: flex-end;
  justify-content: center;
  width: 100%;
  min-height: 0;
}
.colunas__barra {
  display: block;
  width: 70%;
  max-width: 38px;
  border-radius: 6px 6px 0 0;
  transition: height 0.4s ease;
}
.colunas__rotulo {
  font-size: 0.78rem;
  color: var(--cor-texto-suave);
  white-space: nowrap;
}
</style>