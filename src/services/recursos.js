import api from './api.js'

// "Fábrica": recebe o caminho de um recurso da API (com a barra final)
// e devolve as operações padrão para ele.
export function criarRecurso(caminho) {
  return {
    // GET /api/<recurso>/   (aceita parâmetros, ex.: { search: 'ana' } vira ?search=ana)
    async listar(params = {}) {
      const resposta = await api.get(caminho, { params })
      return resposta.data
    },

    // GET /api/<recurso>/<id>/
    async buscar(id) {
      const resposta = await api.get(`${caminho}${id}/`)
      return resposta.data
    },

    // POST /api/<recurso>/   (dados pode ser um objeto, para JSON, ou um FormData)
    async criar(dados, config = {}) {
      const resposta = await api.post(caminho, dados, config)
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

// O serviço de TCCs = as operações padrão + operações próprias.
export const tccsService = {
  ...criarRecurso('tccs/'),

  // PATCH multipart: anexa (ou substitui) o PDF de um TCC que já existe (T08/T09).
  async enviarArquivo(id, arquivo, config = {}) {
    const dados = new FormData()
    dados.append('arquivo', arquivo)

    const resposta = await api.patch(`tccs/${id}/`, dados, config)
    return resposta.data
  },

  // GET /api/tccs/estatisticas/  (um objeto com 10 chaves; veja o passo 1)
  async estatisticas() {
    const resposta = await api.get('tccs/estatisticas/')
    return resposta.data
  },
}