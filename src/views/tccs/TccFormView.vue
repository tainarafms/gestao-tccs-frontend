<template>
  <div class="pilha">
    <PageHeader
      titulo="Novo TCC"
      subtitulo="Preencha os dados do trabalho. Os campos com * são obrigatórios."
    >
      <template #acoes>
        <RouterLink class="btn btn--contorno" :to="{ name: 'tccs' }">Cancelar</RouterLink>
      </template>
    </PageHeader>

    <EstadoCarregando v-if="carregandoOpcoes" texto="Carregando as opções do formulário..." />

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

      <p class="texto-suave">
        O TCC será criado com o status <StatusBadge status="0" />. A troca de status é feita na tela de
        detalhes.
      </p>

      <div class="linha">
        <button type="submit" class="btn btn--primario" :disabled="enviando">
          {{ enviando ? 'Salvando...' : 'Cadastrar TCC' }}
        </button>
        <RouterLink class="btn btn--contorno" :to="{ name: 'tccs' }">Cancelar</RouterLink>
      </div>
    </form>
  </div>
</template>

<script>
import AppCard from '../../components/ui/AppCard.vue'
import AppIcon from '../../components/ui/AppIcon.vue'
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
      erros: {}, // { campo: 'mensagem' }
      erroGeral: '',
      enviando: false,
      alunos: [],
      professores: [],
      carregandoOpcoes: true,
      erroOpcoes: '',
    }
  },
  computed: {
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
  },
  created() {
    this.carregarOpcoes()
  },
  methods: {
    async carregarOpcoes() {
      this.carregandoOpcoes = true
      this.erroOpcoes = ''

      try {
        const [alunos, professores] = await Promise.all([
          alunosService.listar(),
          professoresService.listar(),
        ])
        this.alunos = alunos
        this.professores = professores
      } catch (erro) {
        this.erroOpcoes = erro.mensagem || 'Não foi possível carregar as opções do formulário.'
      } finally {
        this.carregandoOpcoes = false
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

      if (f.primeiro_membro && f.primeiro_membro === f.segundo_membro) {
        erros.segundo_membro = 'Os dois membros da banca devem ser pessoas diferentes.'
      }
      if (f.coorientador && f.coorientador === f.orientador) {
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

    // Transforma o formulário no corpo do POST. Dois cuidados:
    // 1) campos opcionais VAZIOS não são enviados (o "" do coorientador não é um id válido);
    // 2) espaços nas pontas do texto são removidos (trim).
    // entries -> map (trim) -> filter (descarta vazios) -> fromEntries (volta a ser objeto)
    montarPayload() {
      const entradas = Object.entries(this.form)
        .map(([campo, valor]) => [campo, typeof valor === 'string' ? valor.trim() : valor])
        .filter(([, valor]) => valor !== '') // [, valor]: ignora o 1º item do par e pega o 2º

      return Object.fromEntries(entradas)
    },

    // O DRF responde { campo: ['mensagem', ...] }. Ficamos com a primeira mensagem de cada campo,
    // que é o formato que os componentes de campo esperam: { campo: 'mensagem' }.
    errosDoServidor(detalhes) {
      // Protege contra respostas que não sejam um objeto (por exemplo, uma página de erro em HTML)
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
      if (this.enviando) return // proteção extra contra o duplo clique

      this.erroGeral = ''
      this.erros = this.validar() // 1) valida no navegador

      if (Object.keys(this.erros).length > 0) {
        this.erroGeral = 'Corrija os campos destacados antes de continuar.'
        this.focarPrimeiroErro()
        return // nada é enviado
      }

      this.enviando = true

      try {
        // 2) POST /api/tccs/ (o serviço do T05 devolve o TCC criado)
        await tccsService.criar(this.montarPayload())
        notificar('TCC cadastrado com sucesso!') // o toast sobrevive à troca de tela
        this.$router.push({ name: 'tccs' })
      } catch (erro) {
        if (erro.response && erro.response.status === 400) {
          // O servidor recusou campos específicos: cada mensagem vai para o seu campo.
          // erro.detalhes foi guardado pelo interceptor do T05.
          this.erros = this.errosDoServidor(erro.detalhes)
          this.erroGeral = 'O servidor recusou alguns campos. Confira as mensagens abaixo.'
          this.focarPrimeiroErro()
        } else {
          // Servidor fora do ar, erro 500 etc.: a mensagem já vem traduzida pelo interceptor.
          // O formulário NÃO é limpo: a pessoa não perde o que digitou.
          this.erroGeral = erro.mensagem || 'Não foi possível cadastrar o TCC.'
        }
      } finally {
        this.enviando = false // sempre libera o botão
      }
    },
  },
}
</script>