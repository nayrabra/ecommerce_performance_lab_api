// Serviço de busca: GET /search/products?q&category&minPrice&maxPrice&page&limit

import { ENDPOINTS } from '../config/endpoints.js';
import { enviar } from '../utils/http-client.js';
import { validarResposta } from '../utils/response-validator.js';

// `termo` é um item de data/termos-busca.json (DDT).
export function buscarProdutos(termo, { pagina = 1, limite = 10 } = {}) {
  const res = enviar(ENDPOINTS.SEARCH_PRODUCTS, {
    query: {
      q: termo.termo,
      category: termo.categoria,
      minPrice: termo.precoMin,
      maxPrice: termo.precoMax,
      page: pagina,
      limit: limite,
    },
  });
  const palavra = termo.termo.toLowerCase();
  return validarResposta(res, ENDPOINTS.SEARCH_PRODUCTS, {
    contrato: {
      'retorna página de resultados': (b) => Array.isArray(b.items) && Number.isInteger(b.total),
      'resultados contêm o termo buscado': (b) =>
        b.items.every((p) => `${p.name} ${p.description}`.toLowerCase().includes(palavra)),
      'total condiz com a massa de dados': (b) => (termo.esperaResultados ? b.total > 0 : b.total === 0),
    },
  });
}
