// Serviços de carrinho: POST /cart/items, GET /cart, DELETE /cart.
// O carrinho é por usuário (chave = id do token), por isso cada VU usa
// sempre o próprio token (ver utils/session.js).

import { ENDPOINTS } from '../config/endpoints.js';
import { enviar } from '../utils/http-client.js';
import { validarResposta } from '../utils/response-validator.js';

// POST /cart/items { productId, quantity } → 201 { items: [{ productId, quantity }] }
export function adicionarItem(token, productId, quantity) {
  const res = enviar(ENDPOINTS.CART_ADD_ITEM, { token, body: { productId, quantity } });
  return validarResposta(res, ENDPOINTS.CART_ADD_ITEM, {
    contrato: {
      'carrinho contém o produto adicionado': (b) =>
        b.items.some((i) => i.productId === productId && i.quantity >= quantity),
    },
  });
}

// GET /cart → 200 { items }
export function consultarCarrinho(token, productIdEsperado) {
  const res = enviar(ENDPOINTS.CART_GET, { token });
  return validarResposta(res, ENDPOINTS.CART_GET, {
    contrato: {
      'carrinho do usuário contém o item adicionado': (b) =>
        Array.isArray(b.items) && b.items.some((i) => i.productId === productIdEsperado),
    },
  });
}

// DELETE /cart → 204
export function esvaziarCarrinho(token) {
  const res = enviar(ENDPOINTS.CART_CLEAR, { token });
  return validarResposta(res, ENDPOINTS.CART_CLEAR);
}
