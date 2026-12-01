// Funções que preparam os dados da API para os gráficos.
// Todos os gráficos recebem listas de itens no formato { rotulo, valor }.

// { "Aprovado": 3, "Enviado": 4 }  vira  [{ rotulo: 'Aprovado', valor: 3 }, { rotulo: 'Enviado', valor: 4 }]
// O "objeto || {}" protege o caso de a API não mandar a chave.
export function paraLista(objeto) {
  return Object.entries(objeto || {}).map(([rotulo, valor]) => ({ rotulo, valor }))
}

// Do maior para o menor valor (em caso de empate, ordem alfabética). Trabalha numa CÓPIA,
// porque o sort altera o array em que é chamado.
export function ordenarPorValor(lista) {
  return [...lista].sort(
    // b - a: decrescente. Se empatar a diferença é 0 (falso), e o || cai no desempate alfabético.
    (a, b) => b.valor - a.valor || a.rotulo.localeCompare(b.rotulo, 'pt-BR'),
  )
}

// Em ordem alfabética do rótulo. Serve para semestres como "2025/1" e "2025/2".
export function ordenarPorRotulo(lista) {
  return [...lista].sort((a, b) => a.rotulo.localeCompare(b.rotulo, 'pt-BR'))
}

// Mantém os `n` primeiros e soma todo o resto num único item "Outros".
export function agruparNosMaiores(lista, n) {
  if (lista.length <= n) {
    return lista
  }

  const maiores = lista.slice(0, n) // os n primeiros
  // slice(n) pega o resto; reduce "dobra" a lista num único número (a soma, com valor inicial 0)
  const somaDoResto = lista.slice(n).reduce((soma, item) => soma + item.valor, 0)

  return [...maiores, { rotulo: 'Outros', valor: somaDoResto }]
}

// Percentual inteiro. Devolve 0 quando o total é 0 (evita dividir por zero).
export function percentual(valor, total) {
  return total > 0 ? Math.round((valor / total) * 100) : 0
}