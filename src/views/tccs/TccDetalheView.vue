<template>
  <div class="pilha">
    <PageHeader :titulo="`TCC #${id}`" :subtitulo="tcc ? tcc.titulo : ''">
      <template #acoes>
        <RouterLink v-if="tcc" class="btn btn--primario" :to="{ name: 'tcc-editar', params: { id } }">
          Editar
        </RouterLink>
        <RouterLink class="btn btn--contorno" :to="{ name: 'tccs' }">← Voltar para a lista</RouterLink>
      </template>
    </PageHeader>

    <AppCard v-if="carregando">
      <EstadoCarregando texto="Carregando o TCC..." />
    </AppCard>

    <AppCard v-else-if="naoEncontrado">
      <EstadoVazio icone="alert-circle" mensagem="TCC não encontrado.">
        <RouterLink class="btn btn--primario" :to="{ name: 'tccs' }">Ver todos os TCCs</RouterLink>
      </EstadoVazio>
    </AppCard>

    <MensagemErro v-else-if="erro" :mensagem="erro" @tentar-novamente="carregar" />

    <template v-else-if="tcc">
      <AppCard titulo="Resumo">
        <div class="pilha">
          <p class="resumo">{{ tcc.resumo }}</p>
          <div v-if="palavrasChave.length" class="chips">
            <span v-for="palavra in palavrasChave" :key="palavra" class="chip">{{ palavra }}</span>
          </div>
        </div>
      </AppCard>

      <div class="grid grid--2">
        <AppCard titulo="Informações">
          <dl class="dados">
            <div>
              <dt>Tipo</dt>
              <dd>{{ tcc.tipo_display }}</dd>
            </div>
            <div>
              <dt>Idioma</dt>
              <dd>{{ tcc.idioma_display }}</dd>
            </div>
            <div>
              <dt>Semestre da defesa</dt>
              <dd>{{ tcc.semestre_letivo_defesa || '—' }}</dd>
            </div>
            <div>
              <dt>Aluno</dt>
              <dd>{{ nomeAluno }}</dd>
            </div>
          </dl>
        </AppCard>

        <AppCard titulo="Orientação e banca">
          <dl class="dados">
            <div>
              <dt>Orientador</dt>
              <dd>{{ nomeProfessor(tcc.orientador) }}</dd>
            </div>
            <div>
              <dt>Coorientador</dt>
              <dd>{{ nomeProfessor(tcc.coorientador) }}</dd>
            </div>
            <div>
              <dt>Presidente da banca</dt>
              <dd>{{ nomeProfessor(tcc.presidente) }}</dd>
            </div>
            <div>
              <dt>Primeiro membro</dt>
              <dd>{{ nomeProfessor(tcc.primeiro_membro) }}</dd>
            </div>
            <div>
              <dt>Segundo membro</dt>
              <dd>{{ nomeProfessor(tcc.segundo_membro) }}</dd>
            </div>
          </dl>
        </AppCard>
      </div>

      <AppCard titulo="Status">
        <div class="pilha">
          <div class="linha">
            <span class="texto-suave">Status atual:</span>
            <StatusBadge :status="tcc.status" />
          </div>

          <StatusSelector v-model="statusEscolhido" :atual="tcc.status" :desabilitado="salvandoStatus" />

          <div v-if="confirmando" class="alerta alerta--aviso" role="alert">
            <AppIcon nome="alert-circle" :tamanho="20" />
            <div class="confirmacao">
              <p>
                Alterar o status de <strong>{{ rotuloAtual }}</strong> para
                <strong>{{ rotuloEscolhido }}</strong>?
              </p>
              <div class="linha">
                <button class="btn btn--primario btn--pequeno" :disabled="salvandoStatus" @click="confirmarAlteracao">
                  {{ salvandoStatus ? 'Salvando...' : 'Confirmar' }}
                </button>
                <button class="btn btn--contorno btn--pequeno" :disabled="salvandoStatus" @click="cancelarAlteracao">
                  Cancelar
                </button>
              </div>
            </div>
          </div>

          <div v-else class="linha">
            <button class="btn btn--primario" :disabled="!statusMudou" @click="pedirConfirmacao">
              Alterar status
            </button>
          </div>
        </div>
      </AppCard>

      <!-- NOVO: anexar ou substituir o PDF -->
      <AppCard titulo="Arquivo do trabalho (PDF)">
        <div class="pilha">
          <!-- Com PDF: nome e link para abrir. Sem PDF: um aviso. -->
          <div v-if="tcc.arquivo" class="linha">
            <AppIcon nome="file-text" :tamanho="20" />
            <strong class="nome-arquivo">{{ nomeDoArquivo }}</strong>
            <a class="btn btn--contorno btn--pequeno" :href="tcc.arquivo" target="_blank" rel="noopener">
              <AppIcon nome="external-link" :tamanho="14" />
              Abrir PDF
            </a>
          </div>
          <p v-else class="texto-suave">Nenhum PDF foi anexado a este TCC.</p>

          <!-- O CampoArquivo do T08, reaproveitado: validação, arrastar e soltar -->
          <CampoArquivo
            v-model="novoArquivo"
            nome="novo-arquivo"
            :rotulo="tcc.arquivo ? 'Substituir o PDF' : 'Anexar um PDF'"
            :erro="erroArquivo"
          />

          <div v-if="enviandoArquivo" class="pilha">
            <progress class="progresso" :value="progressoArquivo" max="100"></progress>
            <span class="texto-suave">Enviando o arquivo... {{ progressoArquivo }}%</span>
          </div>

          <div class="linha">
            <button class="btn btn--primario" :disabled="!novoArquivo || enviandoArquivo" @click="enviarPdf">
              {{ textoBotaoPdf }}
            </button>
          </div>
        </div>
      </AppCard>
    </template>
  </div>
</template>

<script>
import AppCard from '../../components/ui/AppCard.vue'
import AppIcon from '../../components/ui/AppIcon.vue'
import CampoArquivo from '../../components/forms/CampoArquivo.vue'
import EstadoCarregando from '../../components/ui/EstadoCarregando.vue'
import EstadoVazio from '../../components/ui/EstadoVazio.vue'
import MensagemErro from '../../components/ui/MensagemErro.vue'
import PageHeader from '../../components/ui/PageHeader.vue'
import StatusBadge from '../../components/ui/StatusBadge.vue'
import StatusSelector from '../../components/ui/StatusSelector.vue'
import { STATUS, rotuloDe } from '../../constants/tcc.js'
import { alunosService, professoresService, tccsService } from '../../services/recursos.js'
import { notificar } from '../../stores/notificacoes.js'

export default {
  name: 'TccDetalheView',
  components: {
    AppCard,
    AppIcon,
    CampoArquivo,
    EstadoCarregando,
    EstadoVazio,
    MensagemErro,
    PageHeader,
    StatusBadge,
    StatusSelector,
  },
  data() {
    return {
      tcc: null,
      alunos: [],
      professores: [],
      carregando: true,
      naoEncontrado: false,
      erro: '',
      statusEscolhido: '',
      confirmando: false,
      salvandoStatus: false,
      novoArquivo: null, // o PDF escolhido, ainda não enviado
      enviandoArquivo: false,
      progressoArquivo: 0,
      erroArquivo: '', // erro do servidor para o campo "arquivo"
    }
  },
  computed: {
    id() {
      return Number(this.$route.params.id)
    },
    alunosPorId() {
      return Object.fromEntries(this.alunos.map((aluno) => [aluno.id, aluno]))
    },
    professoresPorId() {
      return Object.fromEntries(this.professores.map((professor) => [professor.id, professor]))
    },
    nomeAluno() {
      const aluno = this.alunosPorId[this.tcc.aluno]
      return aluno ? `${aluno.nome} (${aluno.matricula})` : '—'
    },
    palavrasChave() {
      return this.tcc.palavras_chave
        .split(',')
        .map((palavra) => palavra.trim())
        .filter((palavra) => palavra)
    },
    statusMudou() {
      return this.statusEscolhido !== this.tcc.status
    },
    rotuloAtual() {
      return rotuloDe(STATUS, this.tcc.status)
    },
    rotuloEscolhido() {
      return rotuloDe(STATUS, this.statusEscolhido)
    },
    // A API devolve a URL completa; o nome do arquivo é o último pedaço dela.
    // decodeURIComponent desfaz a codificação de URL (%20 volta a ser espaço).
    nomeDoArquivo() {
      return decodeURIComponent(this.tcc.arquivo.split('/').pop())
    },
    textoBotaoPdf() {
      if (this.enviandoArquivo) return 'Enviando...'
      return this.tcc.arquivo ? 'Substituir PDF' : 'Enviar PDF'
    },
  },
  watch: {
    id: {
      handler: 'carregar',
      immediate: true,
    },
    statusEscolhido() {
      this.confirmando = false
    },
    // Escolher outro arquivo apaga o erro anterior do servidor
    novoArquivo() {
      this.erroArquivo = ''
    },
  },
  methods: {
    async carregar() {
      const idPedido = this.id
      this.carregando = true
      this.erro = ''
      this.naoEncontrado = false
      this.tcc = null
      this.novoArquivo = null // um PDF escolhido para outro TCC não pode "vazar" para este

      try {
        const [tcc, alunos, professores] = await Promise.all([
          tccsService.buscar(idPedido),
          alunosService.listar(),
          professoresService.listar(),
        ])

        if (idPedido !== this.id) return
        this.tcc = tcc
        this.alunos = alunos
        this.professores = professores
        this.statusEscolhido = tcc.status
      } catch (erro) {
        if (idPedido !== this.id) return

        if (erro.response && erro.response.status === 404) {
          this.naoEncontrado = true
        } else {
          this.erro = erro.mensagem || 'Não foi possível carregar o TCC.'
        }
      } finally {
        if (idPedido === this.id) this.carregando = false
      }
    },

    nomeProfessor(id) {
      if (!id) return '—'
      return this.professoresPorId[id]?.nome || '—'
    },

    pedirConfirmacao() {
      this.confirmando = true
    },

    cancelarAlteracao() {
      this.confirmando = false
      this.statusEscolhido = this.tcc.status
    },

    async confirmarAlteracao() {
      this.salvandoStatus = true

      try {
        const atualizado = await tccsService.atualizar(this.tcc.id, { status: this.statusEscolhido })

        this.tcc = atualizado
        this.statusEscolhido = atualizado.status
        notificar(`Status alterado para ${atualizado.status_display}.`)
      } catch (erro) {
        notificar(erro.mensagem || 'Não foi possível alterar o status.', 'erro')
        this.statusEscolhido = this.tcc.status
      } finally {
        this.confirmando = false
        this.salvandoStatus = false
      }
    },

    // Mesma ideia do progresso do T08
    atualizarProgressoArquivo(evento) {
      if (evento.total) {
        this.progressoArquivo = Math.round((evento.loaded * 100) / evento.total)
      }
    },

    async enviarPdf() {
      this.enviandoArquivo = true
      this.progressoArquivo = 0
      this.erroArquivo = ''

      try {
        // PATCH multipart do T08: só o campo "arquivo"
        const atualizado = await tccsService.enviarArquivo(this.tcc.id, this.novoArquivo, {
          onUploadProgress: this.atualizarProgressoArquivo,
        })

        this.tcc = atualizado // agora tcc.arquivo aponta para o PDF novo
        this.novoArquivo = null
        notificar('PDF enviado com sucesso.')
      } catch (erro) {
        if (erro.response && erro.response.status === 400 && erro.detalhes && erro.detalhes.arquivo) {
          // O servidor recusou o arquivo: a mensagem aparece dentro do campo
          const mensagens = erro.detalhes.arquivo
          this.erroArquivo = Array.isArray(mensagens) ? mensagens[0] : String(mensagens)
        } else {
          notificar(erro.mensagem || 'Não foi possível enviar o PDF.', 'erro')
        }
      } finally {
        this.enviandoArquivo = false
      }
    },
  },
}
</script>

<style scoped>
.resumo {
  margin: 0;
  white-space: pre-line;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.chip {
  padding: 0.15rem 0.65rem;
  border-radius: 999px;
  background: #f1ecdf;
  color: var(--cor-primaria);
  font-size: 0.85rem;
  font-weight: 500;
}
.dados {
  display: grid;
  gap: 0.9rem;
  margin: 0;
}
.dados dt {
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--cor-texto-suave);
}
.dados dd {
  margin: 0.1rem 0 0;
  font-weight: 500;
}
.alerta--aviso {
  background: #fff6e3;
  border-color: #f0d9a8;
  color: #6b4a0a;
}
.confirmacao p {
  margin: 0 0 0.6rem;
}
.nome-arquivo {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>