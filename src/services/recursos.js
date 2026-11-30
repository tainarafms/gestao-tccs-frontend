import api from './api.js'

// "Fábrica": recebe o caminho de um recurso da API (com a barra final)
// e devolve as operações padrão para ele. Escrevemos o código UMA vez
// e geramos um serviço para cada recurso.
export function criarRecurso(caminho) {
  return {
    // GET /api/<recurso>/   (aceita parâmetros, ex.: { search: 'ana' } vira ?search=ana)
    async listar(params = {}) {
      const resposta = await api.get(caminho, { params })
      return resposta.data // já devolve a lista; quem usa não precisa lembrar do .data
    },

    // GET /api/<recurso>/<id>/
    async buscar(id) {
      const resposta = await api.get(`${caminho}${id}/`)
      return resposta.data
    },

    // POST /api/<recurso>/
    async criar(dados) {
      const resposta = await api.post(caminho, dados)
      return resposta.data
    },

    // PATCH /api/<recurso>/<id>/   (altera só os campos enviados)
    async atualizar(id, dados) {
      const resposta = await api.patch(`${caminho}${id}/`, dados)
      return resposta.data
    },

    // Não há "remover" de propósito: no backend, as relações usam CASCADE
    // (apagar um aluno ou professor apaga os TCCs ligados a ele).
  }
}

// Um serviço para cada recurso da API (a barra final é obrigatória)
export const unidadesService = criarRecurso('unidades-academicas/')
export const departamentosService = criarRecurso('departamentos/')
export const cursosService = criarRecurso('cursos/')
export const alunosService = criarRecurso('alunos/')
export const professoresService = criarRecurso('professores/')
export const tccsService = criarRecurso('tccs/')