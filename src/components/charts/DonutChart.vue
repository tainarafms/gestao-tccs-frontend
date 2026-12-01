<template>
  <div class="donut">
    <!--
      viewBox="0 0 42 42": o "papel" do desenho tem 42 x 42 unidades; o CSS escolhe o tamanho real
      e o SVG escala sozinho. role="img" + aria-label descrevem o gráfico em palavras.
    -->
    <svg class="donut__svg" viewBox="0 0 42 42" role="img" :aria-label="descricao">
      <!-- rotate(-90) gira o conjunto para a primeira fatia começar às 12 horas (um círculo SVG começa às 3) -->
      <g transform="rotate(-90 21 21)">
        <!-- O anel cinza completo: o "trilho" da rosca -->
        <circle class="donut__fundo" cx="21" cy="21" r="15.9155" fill="none" stroke-width="6" />

        <!--
          Um <circle> por fatia, todos com o mesmo centro e o raio 15,9155 (circunferência ~ 100).
          Sem preenchimento e com traço grosso. dasharray "30 70" = 30 unidades desenhadas, 70 vazias.
          dashoffset empurra o começo do traço para a posição certa (o acumulado, negativo).
          A cor vai por :style com var(--...), reaproveitando as variáveis do tema.
        -->
        <circle
          v-for="fatia in fatias"
          :key="fatia.rotulo"
          cx="21"
          cy="21"
          r="15.9155"
          fill="none"
          stroke-width="6"
          :style="{ stroke: fatia.cor }"
          :stroke-dasharray="`${fatia.percentual} ${100 - fatia.percentual}`"
          :stroke-dashoffset="fatia.deslocamento"
        >
          <!-- A dica ao parar o mouse (e lida por leitores de tela) -->
          <title>{{ fatia.rotulo }}: {{ fatia.valor }}</title>
        </circle>
      </g>
      <!-- O total no centro e o texto pequeno embaixo -->
      <text x="21" y="22.5" text-anchor="middle" class="donut__total">{{ total }}</text>
      <text x="21" y="27" text-anchor="middle" class="donut__sub">{{ rotuloCentro }}</text>
    </svg>

    <!-- A legenda lista TODOS os itens (inclusive os de valor 0, que não têm fatia) -->
    <ul class="legenda">
      <li v-for="item in dados" :key="item.rotulo" class="legenda__item">
        <span class="legenda__cor" :style="{ background: item.cor }"></span>
        <span class="legenda__texto">{{ item.rotulo }}</span>
        <strong>{{ item.valor }}</strong>
        <span class="texto-suave">({{ percentualDe(item.valor) }}%)</span>
      </li>
    </ul>
  </div>
</template>

<script>
export default {
  name: 'DonutChart',
  props: {
    dados: { type: Array, required: true }, // [{ rotulo, valor, cor }]
    rotuloCentro: { type: String, default: 'total' },
  },
  computed: {
    // Soma de todos os valores (reduce)
    total() {
      return this.dados.reduce((soma, item) => soma + item.valor, 0)
    },

    // Uma "fatia" por item com valor > 0, com o percentual e onde ela começa
    fatias() {
      let acumulado = 0

      return this.dados
        .filter((item) => item.valor > 0) // sem fatia para valor 0
        .map((item) => {
          const percentual = (item.valor / this.total) * 100
          // deslocamento negativo = a fatia começa depois de tudo o que já foi desenhado
          const fatia = { ...item, percentual, deslocamento: -acumulado }

          acumulado += percentual // a próxima fatia começa onde esta termina
          return fatia
        })
    },

    // Texto para leitores de tela
    descricao() {
      const partes = this.dados.map((item) => `${item.rotulo}: ${item.valor}`)
      return `Gráfico de rosca com ${this.total} no total. ${partes.join('; ')}.`
    },
  },
  methods: {
    percentualDe(valor) {
      return this.total > 0 ? Math.round((valor / this.total) * 100) : 0
    },
  },
}
</script>

<style scoped>
.donut {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.2rem 1.6rem;
}
.donut__svg {
  flex-shrink: 0;
  width: 190px;
  max-width: 100%;
}
.donut__fundo {
  stroke: var(--cor-borda);
}
.donut__total {
  font-family: var(--fonte-titulo);
  font-size: 7px;
  font-weight: 700;
  fill: var(--cor-primaria);
}
.donut__sub {
  font-size: 2.6px;
  letter-spacing: 0.2px;
  fill: var(--cor-texto-suave);
}
.legenda {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.45rem;
  min-width: 170px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.legenda__item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}
.legenda__cor {
  flex-shrink: 0;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 3px;
}
.legenda__texto {
  flex: 1;
}
</style>