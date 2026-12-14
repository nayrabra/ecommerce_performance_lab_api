// =============================================================================
// Data Driven Testing com SharedArray (requisito 8)
// -----------------------------------------------------------------------------
// Os arquivos JSON são lidos uma única vez no init e compartilhados, somente
// leitura, entre todos os VUs (SharedArray). Sem isso, cada VU guardaria sua
// própria cópia da massa em memória.
//
// Os valores foram conferidos contra o seed da API (src/app.js):
//   - termos-busca.json:     termos/filtros de /search/products
//   - filtros-catalogo.json: filtros de /products por categoria e preço
//   - clientes.json:         nomes usados no cadastro dinâmico de usuários
// =============================================================================

import { SharedArray } from 'k6/data';

function carregar(nome, arquivo) {
  return new SharedArray(nome, () => {
    const itens = JSON.parse(open(arquivo));
    if (!Array.isArray(itens) || itens.length === 0) {
      throw new Error(`Massa de dados vazia ou inválida: ${arquivo}`);
    }
    return itens;
  });
}

export const termosBusca = carregar('termos-busca', './termos-busca.json');
export const filtrosCatalogo = carregar('filtros-catalogo', './filtros-catalogo.json');
export const clientes = carregar('clientes', './clientes.json');

// Subconjunto usado pelas jornadas de compra: apenas buscas que retornam itens.
// (SharedArray não tem .filter "compartilhado"; o filtro gera um array comum
// de índices por VU, que é pequeno.)
export const indicesTermosCompraveis = (() => {
  const indices = [];
  for (let i = 0; i < termosBusca.length; i++) {
    if (termosBusca[i].esperaResultados) indices.push(i);
  }
  return indices;
})();
