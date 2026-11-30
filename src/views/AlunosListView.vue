<template>
  <div class="pilha">
    <PageHeader titulo="Alunos" subtitulo="Estudantes cadastrados no sistema.">
      <template #acoes>
        <button v-if="busca" class="btn btn--contorno" @click="busca = ''">
          <AppIcon nome="x" :tamanho="16" />
          Limpar busca
        </button>
      </template>
    </PageHeader>

    <AppCard>
      <div class="pilha">
        <SearchInput v-model="busca" placeholder="Buscar por nome ou matrícula" />

        <!--
          Cadeia de v-if / v-else-if / v-else: só UM destes quatro estados aparece por vez.
          A ORDEM importa: o erro só é avaliado se "carregando" for falso, e assim por diante.
        -->
        <EstadoCarregando v-if="carregando" texto="Carregando alunos..." />

        <!-- @tentar-novamente é o evento emitido pelo MensagemErro (T03); ele chama o mesmo carregar() -->
        <MensagemErro v-else-if="erro" :mensagem="erro" @tentar-novamente="carregar" />

        <EstadoVazio v-else-if="alunosFiltrados.length === 0" mensagem="Nenhum aluno encontrado." />

        <div v-else class="tabela-wrapper">
          <table class="tabela">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Matrícula</th>
                <th>Curso</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="aluno in alunosFiltrados" :key="aluno.id">
                <td><strong>{{ aluno.nome }}</strong></td>
                <td>{{ aluno.matricula }}</td>
                <!-- O aluno traz só o id do curso; o dicionário cursosPorId traduz para o nome (padrão do T02) -->
                <td>{{ cursosPorId[aluno.curso]?.nome }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p v-if="!carregando && !erro" class="texto-suave">
          Mostrando {{ alunosFiltrados.length }} de {{ alunos.length }} alunos.
        </p>
      </div>
    </AppCard>
  </div>
</template>

<script>
import { alunosService, cursosService } from '../services/recursos.js'
import AppCard from '../components/ui/AppCard.vue'
import AppIcon from '../components/ui/AppIcon.vue'
import EstadoCarregando from '../components/ui/EstadoCarregando.vue'
import EstadoVazio from '../components/ui/EstadoVazio.vue'
import MensagemErro from '../components/ui/MensagemErro.vue'
import PageHeader from '../components/ui/PageHeader.vue'
import SearchInput from '../components/ui/SearchInput.vue'

export default {
  name: 'AlunosListView',
  components: { AppCard, AppIcon, EstadoCarregando, EstadoVazio, MensagemErro, PageHeader, SearchInput },
  data() {
    return {
      alunos: [],
      cursos: [],
      // Três dados de controle de TODA tela que consome API.
      // "carregando" começa TRUE: assim a tela não pisca "Nenhum aluno" antes do spinner.
      carregando: true,
      erro: '',
      // A busca já nasce com o valor que estiver na URL (/alunos?busca=ana)
      busca: this.$route.query.busca || '',
    }
  },
  computed: {
    // Busca feita no frontend, sobre a lista que já veio da API
    alunosFiltrados() {
      const termo = this.busca.trim().toLowerCase()

      if (!termo) {
        return this.alunos
      }

      return this.alunos.filter((aluno) => {
        return (
          aluno.nome.toLowerCase().includes(termo) ||
          aluno.matricula.includes(termo)
        )
      })
    },
    cursosPorId() {
      return Object.fromEntries(this.cursos.map((curso) => [curso.id, curso]))
    },
  },
  watch: {
    // Quando a busca muda, a URL acompanha. "replace" (e não "push") para não criar
    // uma entrada de histórico por tecla digitada. Query vazia mantém a URL limpa.
    busca(novoTermo) {
      this.$router.replace({ query: novoTermo ? { busca: novoTermo } : {} })
    },
  },
  // created() roda quando o componente nasce: é onde buscamos dados
  created() {
    this.carregar()
  },
  methods: {
    async carregar() {
      this.carregando = true // ao tentar de novo, volta ao estado "carregando"
      this.erro = '' // e limpa o erro antigo

      try {
        // Promise.all pede as duas listas AO MESMO TEMPO e espera as duas terminarem.
        // O resultado vem na mesma ordem dos pedidos (desestruturado, como no T01).
        const [alunos, cursos] = await Promise.all([
          alunosService.listar(),
          cursosService.listar(),
        ])
        this.alunos = alunos
        this.cursos = cursos
      } catch (erro) {
        // erro.mensagem foi montada pelo interceptor do api.js
        this.erro = erro.mensagem || 'Não foi possível carregar os alunos.'
      } finally {
        // finally roda SEMPRE (deu certo ou errado): desliga o spinner
        this.carregando = false
      }
    },
  },
}
</script>