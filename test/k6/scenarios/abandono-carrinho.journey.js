// =============================================================================
// Jornada de abandono de carrinho (cliente autenticado)
// Comportamento comum em e-commerce: o cliente navega por uma categoria,
// coloca um produto no carrinho, confere e desiste.
//   GET /products (categoria resolvida no setup) → POST /cart/items
//   → GET /cart → DELETE /cart
// Não consome estoque: a API só baixa o estoque ao criar o pedido.
// =============================================================================

import { ENV } from '../config/env.js';
import { filtrosCatalogo } from '../data/massa-de-dados.js';
import { comprasEvitadasPorEstoque, itensAdicionadosCarrinho } from '../metrics/custom-metrics.js';
import { adicionarItem, consultarCarrinho, esvaziarCarrinho } from '../services/cart.service.js';
import { listarProdutos } from '../services/catalog.service.js';
import { executarJornada } from '../utils/journey.js';
import { escolher, inteiroAleatorio } from '../utils/random.js';
import { descartarSessaoSeNaoAutorizado, sessaoDoComprador } from '../utils/session.js';

export function jornadaAbandonoCarrinho(ctx) {
  return executarJornada('abandono_carrinho', () => {
    const sessao = sessaoDoComprador(ctx.dados);
    if (!sessao) return false;

    const filtro = escolher(filtrosCatalogo);
    const lista = listarProdutos({
      categoriaId: ctx.dados.categoriasPorNome[filtro.categoria], // ID preparado no setup()
      precoMin: filtro.precoMin,
      precoMax: filtro.precoMax,
      pagina: inteiroAleatorio(1, filtro.paginasMax),
      limite: filtro.limite,
    });
    if (!lista.ok) return false;
    const candidatos = lista.corpo.items.filter((p) => p.stock > ENV.stockReserve);
    if (candidatos.length === 0) {
      comprasEvitadasPorEstoque.add(1);
      return false;
    }
    ctx.pensar();

    const produtoId = escolher(candidatos).id;
    const item = adicionarItem(sessao.token, produtoId, 1);
    descartarSessaoSeNaoAutorizado(item);
    if (!item.ok) {
      esvaziarCarrinho(sessao.token);
      return false;
    }
    itensAdicionadosCarrinho.add(1);
    ctx.pensar();

    const carrinho = consultarCarrinho(sessao.token, produtoId);
    ctx.pensar();

    const desistencia = esvaziarCarrinho(sessao.token);
    return carrinho.ok && desistencia.ok;
  });
}
