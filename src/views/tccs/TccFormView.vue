<template>
  <div class="pilha">
    <!-- O título e o subtítulo mudam conforme o modo (criar ou editar) -->
    <PageHeader
      :titulo="modoEdicao ? `Editar TCC #${id}` : 'Novo TCC'"
      :subtitulo="
        modoEdicao
          ? 'Altere os dados e salve. O PDF é gerenciado na tela de detalhes.'
          : 'Preencha os dados do trabalho. Os campos com * são obrigatórios.'
      "
    >
      <template #acoes>
        <RouterLink class="btn btn--contorno" :to="destinoCancelar">Cancelar</RouterLink>
      </template>
    </PageHeader>

    <EstadoCarregando v-if="carregandoOpcoes" texto="Carregando o formulário..." />

    <MensagemErro v-else-if="erroOpcoes" :mensagem="erroOpcoes" @tentar-novamente="carregarOpcoes" />

    <form v-else class="pilha" novalidate @submit.prevent="enviar">
      <div v-if="erroGeral" class="alerta alerta--erro" role="alert">
        <AppIcon nome="alert-circle" :tamanho="20" />
        <span>{{ erroGeral }}</span>
      </div>

      <AppCard titulo="Informações do trabalho">
        <div class="pilha">
          <CampoTexto
            v-model="form.titulo"
            nome="titulo"
            rotulo="Título"
            obrigatorio
            :maximo="255"
            :erro="erros.titulo"
          />
          <CampoTexto
            v-model="form.resumo"
            nome="resumo"
            rotulo="Resumo"
            multilinha
            obrigatorio
            :erro="erros.resumo"
          />
          <CampoTexto
            v-model="form.palavras_chave"
            nome="palavras_chave"
            rotulo="Palavras-chave"
            obrigatorio
            :maximo="255"
            ajuda="Separe por vírgulas. Ex.: aprendizado de máquina, saúde"
            :erro="erros.palavras_chave"
          />
          <div class="grid grid--2">
            <CampoSelect
              v-model="form.tipo"
              nome="tipo"
              rotulo="Tipo de trabalho"
              obrigatorio
              :opcoes="opcoesTipo"
              :erro="erros.tipo"
            />
            <CampoSelect
              v-model="form.idioma"
              nome="idioma"
              rotulo="Idioma"
              obrigatorio
              :opcoes="opcoesIdioma"
              :erro="erros.idioma"
            />
          </div>
        </div>
      </AppCard>

      <AppCard titulo="Autoria e orientação">
        <div class="pilha">
          <CampoSelect
            v-model="form.aluno"
            nome="aluno"
            rotulo="Aluno"
            obrigatorio
            :opcoes="opcoesAlunos"
            :erro="erros.aluno"
          />
          <div class="grid grid--2">
            <CampoSelect
              v-model="form.orientador"
              nome="orientador"
              rotulo="Orientador"
              obrigatorio
              :opcoes="opcoesProfessores"
              :erro="erros.orientador"
            />
            <CampoSelect
              v-model="form.coorientador"
              nome="coorientador"
              rotulo="Coorientador"
              placeholder="Sem coorientador"
              :opcoes="opcoesProfessores"
              :erro="erros.coorientador"
            />
          </div>
        </div>
      </AppCard>

      <AppCard titulo="Banca e defesa">
        <div class="pilha">
          <CampoSelect
            v-model="form.presidente"
            nome="presidente"
            rotulo="Presidente da banca"
            obrigatorio
            :opcoes="opcoesProfessores"
            :erro="erros.presidente"
          />
          <div class="grid grid--2">
            <CampoSelect
              v-model="form.primeiro_membro"
              nome="primeiro_membro"
              rotulo="Primeiro membro"
              obrigatorio
              :opcoes="opcoesProfessores"
              :erro="erros.primeiro_membro"
            />
            <CampoSelect
              v-model="form.segundo_membro"
              nome="segundo_membro"
              rotulo="Segundo membro"
              obrigatorio
              :opcoes="opcoesProfessores"
              :erro="erros.segundo_membro"
            />
          </div>
          <CampoSelect
            v-model="form.semestre_letivo_defesa"
            nome="semestre_letivo_defesa"
            rotulo="Semestre letivo da defesa"
            placeholder="Ainda não definido"
            ajuda="Opcional. Pode ser informado depois."
            :opcoes="opcoesSemestre"
            :erro="erros.semestre_letivo_defesa"
          />
        </div>
      </AppCard>

      <!-- O cartão do PDF só existe no cadastro: na edição, o PDF é gerenciado na tela de detalhes -->
      <AppCard v-if="!modoEdicao" titulo="Arquivo do trabalho">
        <CampoArquivo
          v-model="arquivo"
          nome="arquivo"
          rotulo="PDF do trabalho"
          ajuda="Opcional por enquanto: dá para anexar depois, na tela de detalhes."
          :erro="erros.arquivo"
        />

        <div v-if="enviando && arquivo" class="pilha">
          <progress class="progresso" :value="progresso" max="100"></progress>
          <span class="texto-suave">Enviando o arquivo... {{ progresso }}%</span>
        </div>
      </AppCard>

      <p v-if="!modoEdicao" class="texto-suave">
        O TCC será criado com o status <StatusBadge status="0" />. A troca de status é feita na tela de
        detalhes.
      </p>

      <div class="linha">
        <button type="submit" class="btn btn--primario" :disabled="enviando">
          {{ enviando ? 'Salvando...' : modoEdicao ? 'Salvar alterações' : 'Cadastrar TCC' }}
        </button>
        <RouterLink class="btn btn--contorno" :to="destinoCancelar">Cancelar</RouterLink>
      </div>
    </form>
  </div>
</template>

<script>
import AppCard from '../../components/ui/AppCard.vue'
import AppIcon from '../../components/ui/AppIcon.vue'
import CampoArquivo from '../../components/forms/CampoArquivo.vue'
import CampoSelect from '../../components/forms/CampoSelect.vue'
import CampoTexto from '../../components/forms/CampoTexto.vue'
import EstadoCarregando from '../../components/ui/EstadoCarregando.vue'
import MensagemErro from '../../components/ui/MensagemErro.vue'
import PageHeader from '../../components/ui/PageHeader.vue'
import StatusBadge from '../../components/ui/StatusBadge.vue'
import { IDIOMAS, SEMESTRES, TIPOS } from '../../constants/tcc.js'
import { alunosService, professoresService, tccsService } from '../../services/recursos.js'
import { notificar } from '../../stores/notificacoes.js'

// Campos obrigatórios e a mensagem de cada um quando estiverem vazios.
const CAMPOS_OBRIGATORIOS = {
  titulo: 'Informe o título do trabalho.',
  resumo: 'Informe o resumo.',
  palavras_chave: 'Informe ao menos uma palavra-chave.',
  tipo: 'Selecione o tipo de trabalho.',
  idioma: 'Selecione o idioma.',
  aluno: 'Selecione o aluno.',
  orientador: 'Selecione o orientador.',
  presidente: 'Selecione o presidente da banca.',
  primeiro_membro: 'Selecione o primeiro membro da banca.',
  segundo_membro: 'Selecione o segundo membro da banca.',
}

// Um formulário "em branco". Os nomes das chaves são os MESMOS que a API espera.
function formularioVazio() {
  return {
    titulo: '',
    resumo: '',
    palavras_chave: '',
    tipo: '',
    idioma: '',
    aluno: '',
    orientador: '',
    coorientador: '',
    presidente: '',
    primeiro_membro: '',
    segundo_membro: '',
    semestre_letivo_defesa: '',
  }
}

export default {
  name: 'TccFormView',
  components: {
    AppCard,
    AppIcon,
    CampoArquivo,
    CampoSelect,
    CampoTexto,
    EstadoCarregando,
    MensagemErro,
    PageHeader,
    StatusBadge,
  },
  data() {
    return {
      form: formularioVazio(),
      arquivo: null,
      progresso: 0,
      erros: {},
      erroGeral: '',
      enviando: false,
      alunos: [],
      professores: [],
      carregandoOpcoes: true,
      erroOpcoes: '',
    }
  },
  computed: {
    // NOVO: a rota /tccs/:id/editar tem o parâmetro "id"; a rota /tccs/novo não tem.
    // É isso que diferencia os dois modos.
    modoEdicao() {
      return Boolean(this.$route.params.id)
    },
    id() {
      return Number(this.$route.params.id)
    },
    // NOVO: o botão Cancelar volta para onde a pessoa estava (detalhes, ao editar; lista, ao criar)
    destinoCancelar() {
      return this.modoEdicao ? { name: 'tcc-detalhe', params: { id: this.id } } : { name: 'tccs' }
    },
    opcoesAlunos() {
      return [...this.alunos]
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
        .map((aluno) => ({ valor: aluno.id, rotulo: `${aluno.nome} (${aluno.matricula})` }))
    },
    opcoesProfessores() {
      return [...this.professores]
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
        .map((professor) => ({ valor: professor.id, rotulo: professor.nome }))
    },
    opcoesTipo() {
      return TIPOS
    },
    opcoesIdioma() {
      return IDIOMAS
    },
    opcoesSemestre() {
      return SEMESTRES.map((semestre) => ({ valor: semestre, rotulo: semestre })).reverse()
    },
    copiaDoForm() {
      return { ...this.form }
    },
  },
  watch: {
    copiaDoForm(novo, antigo) {
      for (const campo of Object.keys(novo)) {
        if (novo[campo] !== antigo[campo] && this.erros[campo]) {
          delete this.erros[campo]
        }
      }
    },
    arquivo() {
      delete this.erros.arquivo
    },
  },
  created() {
    this.carregarOpcoes()
  },
  methods: {
    async carregarOpcoes() {
      this.carregandoOpcoes = true
      this.erroOpcoes = ''

      try {
        // No cadastro, são duas listas. Na edição, entra um TERCEIRO pedido: o próprio TCC.
        const pedidos = [alunosService.listar(), professoresService.listar()]
        if (this.modoEdicao) {
          pedidos.push(tccsService.buscar(this.id))
        }

        // Promise.all espera TODOS em paralelo; "tcc" fica undefined no cadastro
        const [alunos, professores, tcc] = await Promise.all(pedidos)
        this.alunos = alunos
        this.professores = professores

        if (tcc) {
          this.preencherForm(tcc)
        }
      } catch (erro) {
        this.erroOpcoes = erro.mensagem || 'Não foi possível carregar o formulário.'
      } finally {
        this.carregandoOpcoes = false
      }
    },

    // NOVO: copia os dados do TCC para o formulário.
    // "??" troca null/undefined (campo opcional vazio, como o coorientador) por '' (nada escolhido).
    preencherForm(tcc) {
      for (const campo of Object.keys(this.form)) {
        this.form[campo] = tcc[campo] ?? ''
      }
    },

    validar() {
      const erros = {}
      const f = this.form

      for (const [campo, mensagem] of Object.entries(CAMPOS_OBRIGATORIOS)) {
        if (!String(f[campo]).trim()) {
          erros[campo] = mensagem
        }
      }

      // String(...) nas comparações: ao EDITAR, um campo preenchido pelo TCC é um NÚMERO (3),
      // mas depois de a pessoa mexer no select ele passa a ser TEXTO ("3"). 3 !== "3".
      if (f.primeiro_membro && String(f.primeiro_membro) === String(f.segundo_membro)) {
        erros.segundo_membro = 'Os dois membros da banca devem ser pessoas diferentes.'
      }
      if (f.coorientador && String(f.coorientador) === String(f.orientador)) {
        erros.coorientador = 'O coorientador deve ser diferente do orientador.'
      }

      return erros
    },

    focarPrimeiroErro() {
      this.$nextTick(() => {
        const campo = document.querySelector('[aria-invalid="true"]')
        if (campo) campo.focus()
      })
    },

    montarPayload() {
      const entradas = Object.entries(this.form)
        .map(([campo, valor]) => [campo, typeof valor === 'string' ? valor.trim() : valor])
        .filter(([, valor]) => valor !== '')

      return Object.fromEntries(entradas)
    },

    // NOVO: o corpo do PATCH na edição. Igual ao do cadastro, com um cuidado:
    // um campo opcional ESVAZIADO é descartado pelo montarPayload, e o PATCH não saberia
    // que a pessoa quis tirar o coorientador. Então dizemos isso explicitamente com null.
    montarPayloadEdicao() {
      const payload = this.montarPayload()

      if (!('coorientador' in payload)) {
        payload.coorientador = null
      }

      return payload
    },

    montarFormData() {
      const dados = new FormData()

      for (const [campo, valor] of Object.entries(this.montarPayload())) {
        dados.append(campo, valor)
      }

      if (this.arquivo) {
        dados.append('arquivo', this.arquivo)
      }

      return dados
    },

    atualizarProgresso(evento) {
      if (evento.total) {
        this.progresso = Math.round((evento.loaded * 100) / evento.total)
      }
    },

    errosDoServidor(detalhes) {
      if (!detalhes || typeof detalhes !== 'object') {
        return {}
      }

      return Object.fromEntries(
        Object.entries(detalhes).map(([campo, mensagens]) => [
          campo,
          Array.isArray(mensagens) ? mensagens[0] : String(mensagens),
        ]),
      )
    },

    async enviar() {
      if (this.enviando) return

      this.erroGeral = ''
      this.erros = this.validar()

      if (Object.keys(this.erros).length > 0) {
        this.erroGeral = 'Corrija os campos destacados antes de continuar.'
        this.focarPrimeiroErro()
        return
      }

      this.enviando = true
      this.progresso = 0

      try {
        if (this.modoEdicao) {
          // EDITAR: PATCH em /api/tccs/<id>/ (o serviço atualizar do T05)
          await tccsService.atualizar(this.id, this.montarPayloadEdicao())
          notificar('TCC atualizado com sucesso!')
          this.$router.push({ name: 'tcc-detalhe', params: { id: this.id } })
        } else {
          // CADASTRAR: POST multipart (T08)
          await tccsService.criar(this.montarFormData(), { onUploadProgress: this.atualizarProgresso })
          notificar('TCC cadastrado com sucesso!')
          this.$router.push({ name: 'tccs' })
        }
      } catch (erro) {
        if (erro.response && erro.response.status === 400) {
          this.erros = this.errosDoServidor(erro.detalhes)
          this.erroGeral = 'O servidor recusou alguns campos. Confira as mensagens abaixo.'
          this.focarPrimeiroErro()
        } else {
          this.erroGeral = erro.mensagem || 'Não foi possível salvar o TCC.'
        }
      } finally {
        this.enviando = false
      }
    },
  },
}
</script>