<template>
  <div class="pilha">
    <PageHeader :titulo="`TCC #${id}`" :subtitulo="tcc ? tcc.titulo : ''">
      <template #acoes>
        <RouterLink class="btn btn--contorno" :to="{ name: 'tccs' }">← Voltar para a lista</RouterLink>
      </template>
    </PageHeader>

    <!-- Os QUATRO desfechos do carregamento: carregando, não encontrado, erro e dados -->
    <AppCard v-if="carregando">
      <EstadoCarregando texto="Carregando o TCC..." />
    </AppCard>

    <AppCard v-else-if="naoEncontrado">
      <EstadoVazio icone="alert-circle" mensagem="TCC não encontrado.">
        <RouterLink class="btn btn--primario" :to="{ name: 'tccs' }">Ver todos os TCCs</RouterLink>
      </EstadoVazio>
    </AppCard>

    <MensagemErro v-else-if="erro" :mensagem="erro" @tentar-novamente="carregar" />

    <!-- <template v-else-if> é um AGRUPADOR INVISÍVEL: aplica a condição a vários cartões sem criar elemento extra -->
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
          <!-- dl/dt/dd: a "lista de definição" do HTML, semanticamente correta para pares rótulo: valor -->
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

          <!-- v-model de componente: statusEscolhido guarda a escolha, ainda NÃO salva -->
          <StatusSelector v-model="statusEscolhido" :atual="tcc.status" :desabilitado="salvandoStatus" />

          <!-- Confirmação DENTRO da página (sem modal): controlada pelo dado "confirmando" -->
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
            <!-- Só habilita se a escolha for diferente do status atual -->
            <button class="btn btn--primario" :disabled="!statusMudou" @click="pedirConfirmacao">
              Alterar status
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
      statusEscolhido: '', // o que está marcado no seletor
      confirmando: false, // true enquanto a confirmação está na tela
      salvandoStatus: false, // true enquanto o PATCH está em andamento
    }
  },
  computed: {
    // O parâmetro da URL chega como texto (T04)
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
    // "ia, saúde ,  dados" vira ['ia', 'saúde', 'dados']
    palavrasChave() {
      return this.tcc.palavras_chave
        .split(',')
        .map((palavra) => palavra.trim())
        .filter((palavra) => palavra) // descarta pedaços vazios
    },
    // O botão "Alterar status" só habilita se a escolha for diferente do status atual
    statusMudou() {
      return this.statusEscolhido !== this.tcc.status
    },
    rotuloAtual() {
      return rotuloDe(STATUS, this.tcc.status)
    },
    rotuloEscolhido() {
      return rotuloDe(STATUS, this.statusEscolhido)
    },
  },
  watch: {
    // Padrão do T04: roda na criação E a cada mudança do id.
    // handler: 'carregar' é o NOME do método a chamar; immediate faz rodar já na criação.
    id: {
      handler: 'carregar',
      immediate: true,
    },
    // Se a pessoa muda a escolha, a confirmação anterior deixa de valer
    statusEscolhido() {
      this.confirmando = false
    },
  },
  methods: {
    async carregar() {
      const idPedido = this.id // guardamos o id DESTE pedido
      this.carregando = true
      this.erro = ''
      this.naoEncontrado = false
      this.tcc = null

      try {
        // O TCC e as duas listas, EM PARALELO
        const [tcc, alunos, professores] = await Promise.all([
          tccsService.buscar(idPedido),
          alunosService.listar(),
          professoresService.listar(),
        ])

        if (idPedido !== this.id) return // a pessoa já foi para outro TCC: descarta esta resposta
        this.tcc = tcc
        this.alunos = alunos
        this.professores = professores
        this.statusEscolhido = tcc.status // o seletor começa marcado no status atual
      } catch (erro) {
        if (idPedido !== this.id) return

        // O 404 é um desfecho ESPERADO, não um erro técnico: tem mensagem própria
        if (erro.response && erro.response.status === 404) {
          this.naoEncontrado = true
        } else {
          this.erro = erro.mensagem || 'Não foi possível carregar o TCC.'
        }
      } finally {
        if (idPedido === this.id) this.carregando = false
      }
    },

    // Procura o nome de um professor pelo id; trata id vazio (coorientador opcional)
    nomeProfessor(id) {
      if (!id) return '—'
      return this.professoresPorId[id]?.nome || '—'
    },

    pedirConfirmacao() {
      this.confirmando = true
    },

    cancelarAlteracao() {
      this.confirmando = false
      this.statusEscolhido = this.tcc.status // volta a escolha ao status atual
    },

    async confirmarAlteracao() {
      this.salvandoStatus = true

      try {
        // PATCH parcial: só o campo status
        const atualizado = await tccsService.atualizar(this.tcc.id, { status: this.statusEscolhido })

        // Atualização PESSIMISTA: a tela só muda DEPOIS da resposta, e a resposta
        // (o TCC completo e atualizado) é a fonte da verdade.
        this.tcc = atualizado
        this.statusEscolhido = atualizado.status
        notificar(`Status alterado para ${atualizado.status_display}.`)
      } catch (erro) {
        notificar(erro.mensagem || 'Não foi possível alterar o status.', 'erro')
        this.statusEscolhido = this.tcc.status // a tela continua verdadeira: nada mudou
      } finally {
        this.confirmando = false
        this.salvandoStatus = false
      }
    },
  },
}
</script>

<style scoped>
.resumo {
  margin: 0;
  white-space: pre-line; /* respeita as quebras de linha digitadas no resumo */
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
</style>