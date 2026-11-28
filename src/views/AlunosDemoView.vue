<template>
  <main class="pagina">
    <h1>{{ titulo }}</h1>

    <input v-model="busca" type="search" placeholder="Buscar por nome ou matrícula" />

    <p v-if="alunosFiltrados.length === 0">Nenhum aluno encontrado.</p>

    <ul v-else>
      <li
        v-for="aluno in alunosFiltrados"
        :key="aluno.id"
        :class="{ destaque: aluno.id === selecionadoId }"
        @click="selecionar(aluno.id)"
      >
        <strong>{{ aluno.nome }}</strong>
        <span> — matrícula {{ aluno.matricula }}</span>
        <span class="curso"> · {{ cursosPorId[aluno.curso]?.nome }}</span>
      </li>
    </ul>

    <p class="contador">Mostrando {{ alunosFiltrados.length }} de {{ alunos.length }} alunos.</p>
  </main>
</template>

<script>
export default {
  name: 'AlunosDemoView',
  data() {
    return {
      titulo: 'Alunos (demonstração)',
      busca: '',
      selecionadoId: null,
      alunos: [
        { id: 1, nome: 'Ana Souza', matricula: '202010001', curso: 1 },
        { id: 2, nome: 'Bruno Lima', matricula: '202010002', curso: 1 },
        { id: 3, nome: 'Alice Ferreira', matricula: '202110003', curso: 2 },
        { id: 4, nome: 'Carlos Mendes', matricula: '202110004', curso: 2 },
        { id: 5, nome: 'Daniela Rocha', matricula: '202210005', curso: 1 },
      ],
      cursos: [
        { id: 1, nome: 'Ciência da Computação' },
        { id: 2, nome: 'Sistemas de Informação' },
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
  },
  methods: {
    selecionar(id) {
      this.selecionadoId = id
    },
  },
}
</script>

<style scoped>
.pagina {
  max-width: 640px;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
}
input {
  width: 100%;
  padding: 0.6rem 0.8rem;
  margin-bottom: 1rem;
  border: 1px solid #ccc;
  border-radius: 8px;
  box-sizing: border-box;
}
ul {
  list-style: none;
  padding: 0;
}
li {
  padding: 0.7rem 0.9rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  cursor: pointer;
}
li:hover {
  background: #f4f4f4;
}
li.destaque {
  border-color: #14213d;
  background: #eef1f8;
}
.curso {
  color: #666;
}
.contador {
  color: #666;
  font-size: 0.9rem;
}
</style>