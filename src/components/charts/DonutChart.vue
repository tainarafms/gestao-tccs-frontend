<template>
  <div class="donut">
    <svg class="donut__svg" viewBox="0 0 42 42" role="img" :aria-label="descricao">
      <g transform="rotate(-90 21 21)">
        <circle class="donut__fundo" cx="21" cy="21" r="15.9155" fill="none" stroke-width="6" />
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
          <title>{{ fatia.rotulo }}: {{ fatia.valor }}</title>
        </circle>
      </g>
      <text x="21" y="22.5" text-anchor="middle" class="donut__total">{{ total }}</text>
      <text x="21" y="27" text-anchor="middle" class="donut__sub">{{ rotuloCentro }}</text>
    </svg>

    <ul class="legenda">
      <li v-for="item in dados" :key="item.rotulo" class="legenda__item">
        <!--
          NOVO: se o item tem "destino" (um destino do Vue Router, como { name: 'tccs', query: {...} }),
          a linha da legenda vira um link. Sem "destino", continua sendo texto, como no T10.
        -->
        <RouterLink v-if="item.destino" :to="item.destino" class="legenda__link">
          <span class="legenda__cor" :style="{ background: item.cor }"></span>
          <span class="legenda__texto">{{ item.rotulo }}</span>
          <strong>{{ item.valor }}</strong>
          <span class="texto-suave">({{ percentualDe(item.valor) }}%)</span>
        </RouterLink>
        <template v-else>
          <span class="legenda__cor" :style="{ background: item.cor }"></span>
          <span class="legenda__texto">{{ item.rotulo }}</span>
          <strong>{{ item.valor }}</strong>
          <span class="texto-suave">({{ percentualDe(item.valor) }}%)</span>
        </template>
      </li>
    </ul>
  </div>
</template>

<script>
export default {
  name: 'DonutChart',
  props: {
    // [{ rotulo, valor, cor, destino? }]. O "destino" é opcional.
    dados: { type: Array, required: true },
    rotuloCentro: { type: String, default: 'total' },
  },
  computed: {
    total() {
      return this.dados.reduce((soma, item) => soma + item.valor, 0)
    },

    fatias() {
      let acumulado = 0

      return this.dados
        .filter((item) => item.valor > 0)
        .map((item) => {
          const percentual = (item.valor / this.total) * 100
          const fatia = { ...item, percentual, deslocamento: -acumulado }

          acumulado += percentual
          return fatia
        })
    },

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
/* NOVO: a linha-link ocupa a linha inteira e mantém o mesmo visual */
.legenda__link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
  color: inherit;
  text-decoration: none;
}
.legenda__link:hover .legenda__texto {
  text-decoration: underline;
}
</style>