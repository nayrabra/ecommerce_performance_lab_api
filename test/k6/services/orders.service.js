// Serviços de pedidos: POST /orders, GET /orders/{id}, GET /orders.

import { ENDPOINTS } from '../config/endpoints.js';
import { enviar } from '../utils/http-client.js';
import { validarResposta } from '../utils/response-validator.js';

// POST /orders (a partir do carrinho) → 201 { id, userId, items, total, status, createdAt }
export function criarPedido(token, { userId, productId }) {
  const res = enviar(ENDPOINTS.ORDERS_CREATE, { token });
  return validarResposta(res, ENDPOINTS.ORDERS_CREATE, {
    contrato: {
      'retorna o id do pedido': (b) => Number.isInteger(b.id),
      'pedido pertence ao usuário': (b) => b.userId === userId,
      'pedido contém o produto do carrinho': (b) => b.items.some((i) => i.productId === productId),
      'status inicial PENDING': (b) => b.status === 'PENDING',
      'total confere com os itens': (b) =>
        Math.abs(b.total - b.items.reduce((soma, i) => soma + i.quantity * i.unitPrice, 0)) < 0.01,
    },
  });
}

// GET /orders/{id} → 200 pedido
export function consultarPedido(token, pedidoId, userId) {
  const res = enviar(ENDPOINTS.ORDERS_GET, { token, pathParams: { id: pedidoId } });
  return validarResposta(res, ENDPOINTS.ORDERS_GET, {
    contrato: {
      'retorna o pedido solicitado': (b) => b.id === pedidoId && b.userId === userId,
    },
  });
}

// GET /orders → 200 { items }
export function listarPedidos(token, { userId, pedidoId } = {}) {
  const res = enviar(ENDPOINTS.ORDERS_LIST, { token });
  return validarResposta(res, ENDPOINTS.ORDERS_LIST, {
    contrato: {
      'pedidos pertencem ao usuário': (b) => Array.isArray(b.items) && b.items.every((o) => o.userId === userId),
      'histórico contém o pedido recém-criado': (b) =>
        pedidoId === undefined || b.items.some((o) => o.id === pedidoId),
    },
  });
}
