// =============================================================================
// Catálogo de endpoints e tags estáveis
// -----------------------------------------------------------------------------
// Cada requisição recebe duas tags fixas, independentes dos IDs da URL:
//   - endpoint: identificador curto usado nos thresholds (ex.: products_get)
//   - name:     rótulo legível usado pelo k6 para agrupar URLs
//               (ex.: "GET /products/{id}"), evitando uma série por ID.
// Os contratos (método, rota, status de sucesso) seguem o código e o Swagger
// da API (src/app.js e /api-docs/openapi.json).
// =============================================================================

export const ENDPOINTS = Object.freeze({
  STATUS: { tag: 'status', method: 'GET', path: '/status', sucesso: 200 },

  AUTH_REGISTER: { tag: 'auth_register', method: 'POST', path: '/auth/register', sucesso: 201 },
  AUTH_LOGIN: { tag: 'auth_login', method: 'POST', path: '/auth/login', sucesso: 200 },
  AUTH_ME: { tag: 'auth_me', method: 'GET', path: '/auth/me', sucesso: 200 },
  USERS_ME: { tag: 'users_me', method: 'GET', path: '/users/me', sucesso: 200 },

  CATEGORIES_LIST: { tag: 'categories_list', method: 'GET', path: '/categories', sucesso: 200 },
  PRODUCTS_LIST: { tag: 'products_list', method: 'GET', path: '/products', sucesso: 200 },
  PRODUCTS_GET: { tag: 'products_get', method: 'GET', path: '/products/{id}', sucesso: 200 },
  PRODUCTS_STOCK: { tag: 'products_stock', method: 'GET', path: '/products/{id}/stock', sucesso: 200 },
  SEARCH_PRODUCTS: { tag: 'search_products', method: 'GET', path: '/search/products', sucesso: 200 },

  CART_GET: { tag: 'cart_get', method: 'GET', path: '/cart', sucesso: 200 },
  CART_ADD_ITEM: { tag: 'cart_add_item', method: 'POST', path: '/cart/items', sucesso: 201 },
  CART_CLEAR: { tag: 'cart_clear', method: 'DELETE', path: '/cart', sucesso: 204 },

  ORDERS_CREATE: { tag: 'orders_create', method: 'POST', path: '/orders', sucesso: 201 },
  ORDERS_LIST: { tag: 'orders_list', method: 'GET', path: '/orders', sucesso: 200 },
  ORDERS_GET: { tag: 'orders_get', method: 'GET', path: '/orders/{id}', sucesso: 200 },
});

// Endpoints exercitados pelas jornadas de usuário. São eles que recebem os
// thresholds de SLO. (STATUS só é chamado no setup, como health check.)
export const ENDPOINTS_DAS_JORNADAS = Object.freeze([
  ENDPOINTS.AUTH_REGISTER,
  ENDPOINTS.AUTH_LOGIN,
  ENDPOINTS.AUTH_ME,
  ENDPOINTS.USERS_ME,
  ENDPOINTS.CATEGORIES_LIST,
  ENDPOINTS.PRODUCTS_LIST,
  ENDPOINTS.PRODUCTS_GET,
  ENDPOINTS.PRODUCTS_STOCK,
  ENDPOINTS.SEARCH_PRODUCTS,
  ENDPOINTS.CART_ADD_ITEM,
  ENDPOINTS.CART_GET,
  ENDPOINTS.CART_CLEAR,
  ENDPOINTS.ORDERS_CREATE,
  ENDPOINTS.ORDERS_GET,
  ENDPOINTS.ORDERS_LIST,
]);

export function rotuloDoEndpoint(endpoint) {
  return `${endpoint.method} ${endpoint.path}`;
}
