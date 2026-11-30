<template>
  <!-- A classe é MONTADA a partir do status: badge--status-2, e o CSS do tema cuida da cor -->
  <span class="badge" :class="`badge--status-${valor}`">{{ rotulo }}</span>
</template>

<script>
import { STATUS, rotuloDe } from '../../constants/tcc.js'

export default {
  name: 'StatusBadge',
  props: {
    status: {
      // aceita texto ou número (a API manda texto, mas é cômodo aceitar os dois)
      type: [String, Number],
      required: true,
      // executado só em desenvolvimento: se devolver false, o Vue avisa no console
      validator: (v) => STATUS.some((s) => s.valor === String(v)),
    },
  },
  computed: {
    // sempre como texto, para montar a classe e comparar
    valor() {
      return String(this.status)
    },
    // nome do status, procurado na lista de constantes
    rotulo() {
      return rotuloDe(STATUS, this.status)
    },
  },
}
</script>