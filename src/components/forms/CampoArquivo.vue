<template>
  <div class="campo">
    <label :for="idCampo" class="campo__rotulo">
      {{ rotulo }}<span v-if="obrigatorio" class="campo__obrigatorio" aria-hidden="true"> *</span>
    </label>

    <!--
      A área de upload. Três eventos nativos do navegador cuidam do ARRASTAR E SOLTAR:
      dragover (o arquivo está sobre a área; sem o .prevent o navegador NÃO permite soltar),
      dragleave (o arquivo saiu) e drop (o arquivo foi solto; sem o .prevent o navegador ABRIRIA o arquivo).
    -->
    <div
      class="arquivo"
      :class="{ 'arquivo--arrastando': arrastando, 'arquivo--erro': mensagemErro }"
      @dragover.prevent="arrastando = true"
      @dragleave="arrastando = false"
      @drop.prevent="aoSoltar"
    >
      <!--
        O campo de arquivo real fica ESCONDIDO (sr-only: invisível, mas acessível) e quem aparece é
        a nossa área desenhada. Sem v-model: campos de arquivo são somente leitura; usamos @change.
        ref="entrada" permite que um botão "clique" neste campo (this.$refs.entrada).
        accept é só uma DICA para o seletor de arquivos; a validação de verdade é nossa.
      -->
      <input
        :id="idCampo"
        ref="entrada"
        class="sr-only"
        type="file"
        :accept="aceitar"
        :aria-invalid="mensagemErro ? 'true' : 'false'"
        @change="aoEscolher"
      />

      <!-- Com arquivo escolhido: nome, tamanho e Remover -->
      <template v-if="modelValue">
        <AppIcon nome="file-text" :tamanho="28" />
        <div class="arquivo__info">
          <strong class="arquivo__nome">{{ modelValue.name }}</strong>
          <span class="texto-suave">{{ tamanhoFormatado }}</span>
        </div>
        <button type="button" class="btn btn--contorno btn--pequeno" @click="remover">Remover</button>
      </template>

      <!-- Sem arquivo: o convite e o botão Escolher PDF -->
      <template v-else>
        <AppIcon nome="upload" :tamanho="28" />
        <div class="arquivo__info">
          <strong>Arraste o PDF para cá</strong>
          <span class="texto-suave">ou escolha um arquivo (até {{ maximoMb }} MB)</span>
        </div>
        <button type="button" class="btn btn--contorno btn--pequeno" @click="abrirSeletor">
          Escolher PDF
        </button>
      </template>
    </div>

    <span v-if="ajuda && !mensagemErro" class="campo__ajuda">{{ ajuda }}</span>
    <span v-if="mensagemErro" class="campo__erro" role="alert">{{ mensagemErro }}</span>
  </div>
</template>

<script>
import AppIcon from '../ui/AppIcon.vue'

export default {
  name: 'CampoArquivo',
  components: { AppIcon },
  props: {
    rotulo: { type: String, required: true },
    nome: { type: String, required: true },
    // O File escolhido, ou null. Mesmo contrato de v-model dos outros campos (T03 e T07).
    modelValue: { type: File, default: null },
    erro: { type: String, default: '' }, // erro vindo de fora (ex.: servidor)
    ajuda: { type: String, default: '' },
    obrigatorio: { type: Boolean, default: false },
    aceitar: { type: String, default: 'application/pdf,.pdf' },
    maximoMb: { type: Number, default: 20 },
  },
  emits: ['update:modelValue'],
  data() {
    return {
      erroInterno: '', // erro da validação do próprio arquivo
      arrastando: false, // true enquanto um arquivo está sobre a área
    }
  },
  computed: {
    idCampo() {
      return `campo-${this.nome}`
    },
    // Mostra o erro do arquivo; se não houver, o erro que veio de fora.
    mensagemErro() {
      return this.erroInterno || this.erro
    },
    // Só é usado quando já existe um arquivo (o template chama dentro de um v-if)
    tamanhoFormatado() {
      return this.formatarTamanho(this.modelValue.size)
    },
  },
  methods: {
    // Um botão "clica" no campo escondido (referência $refs)
    abrirSeletor() {
      this.$refs.entrada.click()
    },

    // A pessoa escolheu um arquivo pela janela do sistema
    aoEscolher(evento) {
      const arquivo = evento.target.files[0] // files é uma FileList; [0] é o primeiro
      evento.target.value = '' // permite escolher o MESMO arquivo de novo depois
      if (arquivo) this.processar(arquivo)
    },

    // A pessoa soltou um arquivo sobre a área
    aoSoltar(evento) {
      this.arrastando = false
      const arquivo = evento.dataTransfer.files[0]
      if (arquivo) this.processar(arquivo)
    },

    // Ponto único: valida e, se estiver tudo certo, entrega o arquivo ao pai
    async processar(arquivo) {
      this.erroInterno = ''
      const problema = await this.validarArquivo(arquivo)

      if (problema) {
        this.erroInterno = problema
        this.$emit('update:modelValue', null) // arquivo recusado não fica guardado
        return
      }

      this.$emit('update:modelValue', arquivo)
    },

    // Devolve o texto do problema, ou '' se o arquivo estiver bom.
    // As verificações vão da mais barata para a mais cara.
    async validarArquivo(arquivo) {
      if (!arquivo.name.toLowerCase().endsWith('.pdf')) {
        return 'O arquivo precisa ser um PDF (extensão .pdf).'
      }
      if (arquivo.size === 0) {
        return 'O arquivo está vazio.'
      }
      if (arquivo.size > this.maximoMb * 1024 * 1024) {
        return `O arquivo é maior que o limite de ${this.maximoMb} MB.`
      }

      // "Número mágico": todo PDF de verdade começa com os 5 bytes %PDF-.
      // slice(0, 5) corta só o começo do arquivo e text() o lê (assíncrono, por isso o await).
      const inicio = await arquivo.slice(0, 5).text()
      if (inicio !== '%PDF-') {
        return 'O conteúdo do arquivo não parece ser de um PDF válido.'
      }

      return ''
    },

    remover() {
      this.erroInterno = ''
      this.$emit('update:modelValue', null)
    },

    formatarTamanho(bytes) {
      const mb = bytes / (1024 * 1024)

      if (mb >= 1) {
        return `${mb.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`
      }

      return `${Math.max(1, Math.round(bytes / 1024))} KB`
    },
  },
}
</script>

<style scoped>
.campo__obrigatorio {
  color: var(--cor-perigo);
}
.arquivo {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 1rem 1.1rem;
  background: #fff;
  border: 2px dashed var(--cor-borda);
  border-radius: var(--raio);
  transition: border-color 0.15s, background 0.15s;
}
/* anel de foco na área quando o campo escondido recebe o foco do teclado */
.arquivo:focus-within {
  outline: 3px solid rgba(232, 163, 61, 0.6);
  outline-offset: 2px;
}
.arquivo--arrastando {
  border-color: var(--cor-destaque);
  background: #fff8ea;
}
.arquivo--erro {
  border-color: var(--cor-perigo);
}
.arquivo .icone {
  color: var(--cor-primaria-2);
  flex-shrink: 0;
}
.arquivo__info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.arquivo__nome {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>