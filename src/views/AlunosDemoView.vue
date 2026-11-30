<template>
  <div class="pilha">
    <PageHeader
      titulo="Alunos"
      subtitulo="Demonstração com dados fixos. No T05 estes dados virão da API."
    >
      <!-- Preenche o slot nomeado "acoes" do PageHeader -->
      <template #acoes>
        <button v-if="busca" class="btn btn--contorno" @click="busca = ''">
          <AppIcon nome="x" :tamanho="16" />
          Limpar busca
        </button>
      </template>
    </PageHeader>

    <AppCard>
      <div class="pilha">
        <!-- v-model em um COMPONENTE: usa modelValue + update:modelValue por baixo -->
        <SearchInput v-model="busca" placeholder="Buscar por nome ou matrícula" />

        <EstadoVazio v-if="alunosFiltrados.length === 0" mensagem="Nenhum aluno encontrado." />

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
              <!-- :class com ARRAY + OBJETO: uma classe fixa e outra condicional -->
              <tr
                v-for="aluno in alunosFiltrados"
                :key="aluno.id"
                :class="['tabela__linha--clicavel', { 'tabela__linha--ativa': aluno.id === selecionadoId }]"
                @click="selecionar(aluno.id)"
              >
                <td><strong>{{ aluno.nome }}</strong></td>
                <td>{{ aluno.matricula }}</td>
                <td>{{ cursosPorId[aluno.curso]?.nome }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p class="texto-suave">
          Mostrando {{ alunosFiltrados.length }} de {{ alunos.length }} alunos.
        </p>
      </div>
    </AppCard>

    <AppCard titulo="Legenda de status (temporária)">
      <div class="linha">
        <!-- Um StatusBadge para cada status da constante STATUS (exposta pelo computed listaStatus) -->
        <StatusBadge v-for="s in listaStatus" :key="s.valor" :status="s.valor" />
      </div>
    </AppCard>
  </div>
</template>

<script>
import AppCard from '../components/ui/AppCard.vue'
import AppIcon from '../components/ui/AppIcon.vue'
import EstadoVazio from '../components/ui/EstadoVazio.vue'
import PageHeader from '../components/ui/PageHeader.vue'
import SearchInput from '../components/ui/SearchInput.vue'
import StatusBadge from '../components/ui/StatusBadge.vue'
import { STATUS } from '../constants/tcc.js'

export default {
  name: 'AlunosDemoView',
  components: { AppCard, AppIcon, EstadoVazio, PageHeader, SearchInput, StatusBadge },
  data() {
    return {
      busca: '',
      selecionadoId: null,
      cursos: [
        { id: 1, nome: 'Ciência da Computação' },
        { id: 2, nome: 'Sistemas de Informação' },
      ],
      alunos: [
        { id: 1, nome: 'Ana Souza', matricula: '202010001', curso: 1 },
        { id: 2, nome: 'Bruno Lima', matricula: '202010002', curso: 1 },
        { id: 3, nome: 'Alice Ferreira', matricula: '202110003', curso: 2 },
        { id: 4, nome: 'Carlos Mendes', matricula: '202110004', curso: 2 },
        { id: 5, nome: 'Daniela Rocha', matricula: '202210005', curso: 1 },
      ],
    }
  },
  computed: {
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
    // O template só enxerga data/computed/methods/props:
    // expomos a constante importada por um computed.
    listaStatus() {
      return STATUS
    },
  },
  methods: {
    selecionar(id) {
      this.selecionadoId = id
    },
  },
}
</script>