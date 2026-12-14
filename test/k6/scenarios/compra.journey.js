// =============================================================================
// Jornada de compra (cliente autenticado)
//   GET /search/products → GET /products/{id} → GET /products/{id}/stock
//   → POST /cart/items → GET /cart → POST /orders
//   → sucesso: GET /orders/{id} → GET /orders
//   → falha:   DELETE /cart     → GET /orders (cliente confere o histórico)
//
// Cuidados com os dados:
//   - JWT do próprio VU (utils/session.js): carrinhos nunca são compartilhados.
//   - Produto sorteado entre os resultados da busca (página aleatória), não um
//     ID fixo: as compras se espalham pelo catálogo.
//   - Quantidade 1 e estoque conferido duas vezes (na busca e em /stock); só
//     compra se o estoque estiver acima de STOCK_RESERVE.
//   - Se o checkout falhar, o carrinho é esvaziado para o item não vazar para a
//     próxima iteração.
// =============================================================================

import { ENV } from '../config/env.js';
import { indicesTermosCompraveis, termosBusca } from '../data/massa-de-dados.js';
import {
  comprasEvitadasPorEstoque,
  itensAdicionadosCarrinho,
  pedidosCriados,
  valorPedido,
} from '../metrics/custom-metrics.js';
import { adicionarItem, consultarCarrinho, esvaziarCarrinho } from '../services/cart.service.js';
import { consultarEstoque, detalharProduto } from '../services/catalog.service.js';
import { consultarPedido, criarPedido, listarPedidos } from '../services/orders.service.js';
import { buscarProdutos } from '../services/search.service.js';
import { executarJornada } from '../utils/journey.js';
import { escolher, inteiroAleatorio } from '../utils/random.js';
import { descartarSessaoSeNaoAutorizado, sessaoDoComprador } from '../utils/session.js';

export function jornadaCompra(ctx) {
  return executarJornada('compra', () => {
    const sessao = sessaoDoComprador(ctx.dados);
    if (!sessao) return false;

    const termo = termosBusca[escolher(indicesTermosCompraveis)];
    const busca = buscarProdutos(termo, { pagina: inteiroAleatorio(1, termo.paginasMax), limite: 10 });
    if (!busca.ok) return false;
    const candidatos = busca.corpo.items.filter((p) => p.stock > ENV.stockReserve);
    if (candidatos.length === 0) {
      comprasEvitadasPorEstoque.add(1);
      return false;
    }
    ctx.pensar();

    // ID reaproveitado da busca em todos os passos seguintes.
    const produtoId = escolher(candidatos).id;
    const detalhe = detalharProduto(produtoId);
    if (!detalhe.ok) return false;
    ctx.pensar();

    const estoque = consultarEstoque(produtoId);
    if (!estoque.ok) return false;
    if (estoque.corpo.stock <= ENV.stockReserve) {
      comprasEvitadasPorEstoque.add(1);
      return false;
    }
    ctx.pensar();

    const item = adicionarItem(sessao.token, produtoId, 1);
    descartarSessaoSeNaoAutorizado(item);
    if (!item.ok) {
      esvaziarCarrinho(sessao.token);
      return false;
    }
    itensAdicionadosCarrinho.add(1);
    ctx.pensar();

    const carrinho = consultarCarrinho(sessao.token, produtoId);
    if (!carrinho.ok) {
      esvaziarCarrinho(sessao.token);
      return false;
    }
    ctx.pensar();

    const pedido = criarPedido(sessao.token, { userId: sessao.userId, productId: produtoId });
    descartarSessaoSeNaoAutorizado(pedido);
    if (pedido.ok) {
      pedidosCriados.add(1);
      valorPedido.add(pedido.corpo.total);
      ctx.pensar();

      // ID do pedido reaproveitado da resposta do POST /orders.
      const consulta = consultarPedido(sessao.token, pedido.corpo.id, sessao.userId);
      ctx.pensar();

      const historico = listarPedidos(sessao.token, { userId: sessao.userId, pedidoId: pedido.corpo.id });
      return consulta.ok && historico.ok;
    }

    // Checkout falhou: o item continua no carrinho (a API não o consome).
    esvaziarCarrinho(sessao.token);
    ctx.pensar();
    listarPedidos(sessao.token, { userId: sessao.userId });
    return false;
  });
}
