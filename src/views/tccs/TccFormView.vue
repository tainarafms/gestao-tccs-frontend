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

    <!-- O formulário só aparece depois que as listas de alunos e professores chegam -->
    <EstadoCarregando v-if="carregandoOpcoes" texto="Carregando as opções do formulário..." />

    <MensagemErro v-else-if="erroOpcoes" :mensagem="erroOpcoes" @tentar-novamente="carregarOpcoes" />

    <!--
      novalidate: desliga os balões de validação nativos (a validação é a NOSSA, em português).
      @submit.prevent: escuta o envio (botão OU Enter) e impede o navegador de recarregar a página.
    -->
    <form v-else class="pilha" novalidate @submit.prevent="enviar">
      <div v-if="erroGeral" class="alerta alerta--erro" role="alert">
        <AppIcon nome="alert-circle" :tamanho="20" />
        <span>{{ erroGeral }}</span>
      </div>

      <AppCard titulo="Informações do trabalho">
        <div class="pilha">
          <!-- Cada campo: v-model com uma chave de "form" e o erro vindo de "erros" -->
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
        <!-- Botão desabilitado durante o envio: impede o duplo clique (que criaria dois TCCs) -->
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
import { alunosService, professoresService } from '../../services/recursos.js'

// Campos obrigatórios e a mensagem de cada um quando estiverem vazios.
// Fica FORA do componente porque não depende dele.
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

// Um formulário "em branco". Os nomes das chaves são os MESMOS que a API espera,
// então na hora de enviar o objeto praticamente já é o corpo do POST.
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
      form: formularioVazio(), // UM objeto para o formulário inteiro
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
    // Ordena por nome (numa CÓPIA [...lista], para não alterar o array original)
    // e transforma cada pessoa em { valor, rotulo }, o formato que o CampoSelect espera.
    opcoesAlunos() {
      return [...this.alunos]
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
        .map((aluno) => ({ valor: aluno.id, rotulo: `${aluno.nome} (${aluno.matricula})` }))
    },
    // A MESMA lista de professores alimenta cinco selects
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
      // do mais recente para o mais antigo (o reverse atua no array novo criado pelo map)
      return SEMESTRES.map((semestre) => ({ valor: semestre, rotulo: semestre })).reverse()
    },
    // Uma cópia "nova" do formulário a cada mudança; serve para o watcher abaixo.
    copiaDoForm() {
      return { ...this.form }
    },
  },
  watch: {
    // Quando a pessoa corrige um campo, a mensagem de erro dele some.
    // Observamos a CÓPIA (e não "form"): "form" é sempre o mesmo objeto, então o Vue entregaria
    // "novo" e "antigo" iguais. A cópia é um objeto novo a cada mudança: dá para comparar.
    copiaDoForm(novo, antigo) {
      for (const campo of Object.keys(novo)) {
        if (novo[campo] !== antigo[campo] && this.erros[campo]) {
          delete this.erros[campo] // no Vue 3 o delete funciona direto (no Vue 2 era this.$delete)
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
        // Duas listas em paralelo (padrão do T05)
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

    // Devolve um objeto { campo: 'mensagem' } com os problemas encontrados.
    // Não altera nada: quem decide o que fazer com os erros é o enviar().
    validar() {
      const erros = {}
      const f = this.form

      for (const [campo, mensagem] of Object.entries(CAMPOS_OBRIGATORIOS)) {
        // String(...) evita erro se o valor não for texto; trim() faz "   " contar como vazio
        if (!String(f[campo]).trim()) {
          erros[campo] = mensagem
        }
      }

      // Regras entre campos (escolhas nossas; o backend não as exige).
      // Só valem se o primeiro campo estiver preenchido: dois vazios não são "iguais".
      if (f.primeiro_membro && f.primeiro_membro === f.segundo_membro) {
        erros.segundo_membro = 'Os dois membros da banca devem ser pessoas diferentes.'
      }
      if (f.coorientador && f.coorientador === f.orientador) {
        erros.coorientador = 'O coorientador deve ser diferente do orientador.'
      }

      return erros
    },

    // O Vue atualiza a tela de forma assíncrona: $nextTick espera as mensagens de erro serem
    // desenhadas; só então procuramos o primeiro campo marcado e levamos o cursor até ele.
    focarPrimeiroErro() {
      this.$nextTick(() => {
        const campo = document.querySelector('[aria-invalid="true"]')
        if (campo) campo.focus()
      })
    },

    // VERSÃO PROVISÓRIA: só valida. O envio de verdade vem no passo 5.
    enviar() {
      this.erroGeral = ''
      this.erros = this.validar()

      if (Object.keys(this.erros).length > 0) {
        this.erroGeral = 'Corrija os campos destacados antes de continuar.'
        this.focarPrimeiroErro()
        return
      }

      console.log('Formulário válido. Pronto para enviar:', { ...this.form })
    },
  },
}
</script>