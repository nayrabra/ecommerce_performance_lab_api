// =============================================================================
// Jornada de navegação e busca (visitante anônimo)
//   GET /categories → GET /products (filtro DDT) → GET /products/{id}
//   → GET /search/products (termo DDT) → GET /products/{id}/stock
// Os IDs usados em cada passo vêm da resposta do passo anterior.
// =============================================================================

import { filtrosCatalogo, termosBusca } from '../data/massa-de-dados.js';
import { consultarEstoque, detalharProduto, listarCategorias, listarProdutos } from '../services/catalog.service.js';
import { buscarProdutos } from '../services/search.service.js';
import { executarJornada } from '../utils/journey.js';
import { escolher, inteiroAleatorio } from '../utils/random.js';

export function jornadaNavegacao(ctx) {
  return executarJornada('navegacao', () => {
    const categorias = listarCategorias();
    if (!categorias.ok) return false;
    ctx.pensar();

    // Filtro da massa DDT; o ID da categoria vem da resposta de /categories.
    const filtro = escolher(filtrosCatalogo);
    const categoria = categorias.corpo.items.find((c) => c.name === filtro.categoria);
    const lista = listarProdutos({
      categoriaId: categoria ? categoria.id : undefined,
      precoMin: filtro.precoMin,
      precoMax: filtro.precoMax,
      pagina: inteiroAleatorio(1, filtro.paginasMax),
      limite: filtro.limite,
    });
    if (!lista.ok || lista.corpo.items.length === 0) return false;
    ctx.pensar();

    const detalhe = detalharProduto(escolher(lista.corpo.items).id);
    ctx.pensar();

    const termo = escolher(termosBusca);
    const busca = buscarProdutos(termo, { pagina: inteiroAleatorio(1, termo.paginasMax), limite: 10 });
    if (!busca.ok) return false;
    // Busca sem resultado (ex.: "playstation") é um caminho real do usuário:
    // a jornada termina aqui.
    if (busca.corpo.items.length === 0) return detalhe.ok;
    ctx.pensar();

    const estoque = consultarEstoque(escolher(busca.corpo.items).id);
    return detalhe.ok && estoque.ok;
  });
}
