// Serviços de catálogo: /categories, /products, /products/{id},
// /products/{id}/stock.

import { ENDPOINTS } from '../config/endpoints.js';
import { enviar } from '../utils/http-client.js';
import { validarResposta } from '../utils/response-validator.js';

// GET /categories → 200 { items: [{ id, name }] }
export function listarCategorias({ fase = 'teste' } = {}) {
  const res = enviar(ENDPOINTS.CATEGORIES_LIST, { fase });
  return validarResposta(res, ENDPOINTS.CATEGORIES_LIST, {
    fase,
    contrato: {
      'retorna categorias': (b) => Array.isArray(b.items) && b.items.length > 0,
      'categorias têm id e nome': (b) => b.items.every((c) => Number.isInteger(c.id) && typeof c.name === 'string'),
    },
  });
}

// GET /products?category&minPrice&maxPrice&page&limit
// → 200 { items, page, limit, total, totalPages }
export function listarProdutos({ categoriaId, precoMin, precoMax, pagina = 1, limite = 20 }) {
  const res = enviar(ENDPOINTS.PRODUCTS_LIST, {
    query: { category: categoriaId, minPrice: precoMin, maxPrice: precoMax, page: pagina, limit: limite },
  });
  return validarResposta(res, ENDPOINTS.PRODUCTS_LIST, {
    contrato: {
      'retorna página de produtos': (b) =>
        Array.isArray(b.items) && Number.isInteger(b.total) && Number.isInteger(b.totalPages),
      'respeita page e limit': (b) => b.page === pagina && b.limit === limite && b.items.length <= limite,
      'itens são da categoria filtrada': (b) =>
        categoriaId === undefined || b.items.every((p) => p.categoryId === categoriaId),
      'itens respeitam a faixa de preço': (b) =>
        b.items.every(
          (p) => (precoMin === undefined || p.price >= precoMin) && (precoMax === undefined || p.price <= precoMax),
        ),
    },
  });
}

// GET /products/{id} → 200 { id, name, description, categoryId, price, stock, createdAt }
export function detalharProduto(id) {
  const res = enviar(ENDPOINTS.PRODUCTS_GET, { pathParams: { id } });
  return validarResposta(res, ENDPOINTS.PRODUCTS_GET, {
    contrato: {
      'retorna o produto solicitado': (b) => b.id === id,
      'preço e estoque válidos': (b) => typeof b.price === 'number' && Number.isInteger(b.stock) && b.stock >= 0,
    },
  });
}

// GET /products/{id}/stock → 200 { productId, stock }
export function consultarEstoque(id) {
  const res = enviar(ENDPOINTS.PRODUCTS_STOCK, { pathParams: { id } });
  return validarResposta(res, ENDPOINTS.PRODUCTS_STOCK, {
    contrato: {
      'estoque do produto solicitado': (b) => b.productId === id && Number.isInteger(b.stock) && b.stock >= 0,
    },
  });
}
