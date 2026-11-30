import axios from 'axios'

// Transforma o erro técnico do Axios em uma mensagem em português.
// O Axios distingue três situações: o servidor respondeu com erro (erro.response),
// o servidor não respondeu (só erro.request) ou o erro foi nosso (nenhum dos dois).
function traduzirErro(erro) {
  if (erro.response) {
    // O servidor respondeu, mas com um código de erro.
    const { status } = erro.response
    if (status === 400) return 'Os dados enviados são inválidos. Confira os campos.'
    if (status === 404) return 'O item solicitado não foi encontrado.'
    if (status >= 500) return 'O servidor encontrou um problema. Tente novamente em instantes.'
    return `O servidor respondeu com o erro ${status}.`
  }

  if (erro.request) {
    // O pedido foi enviado, mas nenhuma resposta chegou (backend desligado, sem rede...).
    return 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.'
  }

  return 'Ocorreu um erro inesperado.'
}

// Cliente HTTP ÚNICO do projeto: toda chamada à API passa por aqui.
// axios.create cria uma "instância" com configuração própria.
const api = axios.create({
  // Prefixo de todas as chamadas: api.get('alunos/') vira http://127.0.0.1:8000/api/alunos/
  // O "||" dá um valor reserva se o .env não existir.
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/',
  timeout: 15000, // 15 s: depois disso a requisição é cancelada com erro
})

// Interceptor de resposta: roda para TODA resposta, antes de chegar ao código que pediu.
// O 1º argumento trata os sucessos; o 2º trata os erros.
api.interceptors.response.use(
  (resposta) => resposta, // sucesso: deixa passar sem mexer
  (erro) => {
    erro.mensagem = traduzirErro(erro) // texto pronto para mostrar na tela
    erro.detalhes = erro.response ? erro.response.data : null // erros por campo (usaremos no T07)
    return Promise.reject(erro) // relança, para o catch da tela continuar funcionando
  },
)

export default api