import { reactive } from 'vue'

// Estado compartilhado: qualquer componente que importar `estado` enxerga a MESMA lista.
// reactive() cria um objeto reativo FORA de qualquer componente.
export const estado = reactive({ itens: [] })

let proximoId = 1

// API pública: de qualquer lugar do projeto, notificar('Pronto!') mostra um aviso.
// tipo: 'sucesso' ou 'erro'.
export function notificar(mensagem, tipo = 'sucesso') {
  const id = proximoId++
  estado.itens.push({ id, mensagem, tipo })
  setTimeout(() => fechar(id), 5000) // some sozinho depois de 5 segundos
}

// Remove um aviso.
export function fechar(id) {
  estado.itens = estado.itens.filter((item) => item.id !== id)
}