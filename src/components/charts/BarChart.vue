<template>
  <!-- Uma LISTA: cada linha tem rótulo, uma trilha com uma barra de largura proporcional, e o valor -->
  <ul v-if="itens.length" class="barras">
    <li v-for="item in itens" :key="item.rotulo" class="barras__linha">
      <span class="barras__rotulo" :title="item.rotulo">{{ item.rotulo }}</span>
      <!-- A trilha é só enfeite visual (aria-hidden): o texto da linha já traz a informação -->
      <span class="barras__trilha" aria-hidden="true">
        <span class="barras__preenchimento" :style="{ width: item.largura + '%', background: cor }"></span>
      </span>
      <span class="barras__valor">{{ item.valor }}</span>
    </li>
  </ul>
  <p v-else class="texto-suave">Sem dados para exibir.</p>
</template>

<script>
export default {
  name: 'BarChart',
  props: {
    dados: { type: Array, required: true }, // [{ rotulo, valor }]
    cor: { type: String, default: 'var(--cor-primaria-2)' },
  },
  computed: {
    // Acrescenta a cada item a largura da barra, em % do MAIOR valor:
    // largura = valor / maior * 100  (o maior ocupa 100% da trilha)
    itens() {
      // O ", 1" no fim é uma GUARDA: lista vazia ou só zeros não gera divisão por zero
      const maior = Math.max(...this.dados.map((item) => item.valor), 1)

      return this.dados.map((item) => ({
        ...item,
        // Piso de 2%: valores pequenos continuam visíveis. O zero fica VAZIO (barra de 2% seria mentira).
        largura: item.valor > 0 ? Math.max((item.valor / maior) * 100, 2) : 0,
      }))
    },
  },
}
</script>

<style scoped>
.barras {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.barras__linha {
  display: grid;
  grid-template-columns: minmax(90px, 38%) 1fr auto;
  align-items: center;
  gap: 0.7rem;
  font-size: 0.9rem;
}
.barras__rotulo {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.barras__trilha {
  height: 12px;
  overflow: hidden;
  background: #f1ecdf;
  border-radius: 999px;
}
.barras__preenchimento {
  display: block;
  height: 100%;
  border-radius: 999px;
  transition: width 0.4s ease; /* a barra "cresce" quando os dados chegam ou mudam */
}
.barras__valor {
  min-width: 1.5rem;
  font-weight: 700;
  text-align: right;
}
</style>