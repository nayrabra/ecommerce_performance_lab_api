// =============================================================================
// Cliente HTTP único da suíte
// -----------------------------------------------------------------------------
// Responsável por: montar URL (path params + query string), cabeçalhos,
// token JWT, timeout e as tags estáveis (endpoint, name, fase).
// Os serviços (services/*.js) nunca chamam k6/http diretamente.
// =============================================================================

import http from 'k6/http';
import { ENV } from '../config/env.js';
import { rotuloDoEndpoint } from '../config/endpoints.js';
import { reusoTokenJwt } from '../metrics/custom-metrics.js';
import { contabilizarRequisicao } from './journey.js';

// Requisições do setup() recebem tags próprias (prefixo "setup_") para não
// entrarem nos thresholds de SLO, que medem apenas a carga.
export function tagDoEndpoint(endpoint, fase = 'teste') {
  return fase === 'setup' ? `setup_${endpoint.tag}` : endpoint.tag;
}

function montarUrl(path, pathParams = {}, query = {}) {
  const caminho = path.replace(/\{(\w+)\}/g, (_, chave) => {
    if (pathParams[chave] === undefined) throw new Error(`Parâmetro de rota ausente: ${chave} em ${path}`);
    return encodeURIComponent(String(pathParams[chave]));
  });
  const pares = Object.entries(query)
    .filter(([, valor]) => valor !== undefined && valor !== null && valor !== '')
    .map(([chave, valor]) => `${encodeURIComponent(chave)}=${encodeURIComponent(String(valor))}`);
  return `${ENV.baseUrl}${caminho}${pares.length ? `?${pares.join('&')}` : ''}`;
}

export function enviar(endpoint, { pathParams, query, body, token, fase = 'teste' } = {}) {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const tagEndpoint = tagDoEndpoint(endpoint, fase);
  const params = {
    headers,
    timeout: ENV.httpTimeout,
    tags: {
      endpoint: tagEndpoint,
      name: fase === 'setup' ? `[setup] ${rotuloDoEndpoint(endpoint)}` : rotuloDoEndpoint(endpoint),
      fase,
    },
  };

  const res = http.request(
    endpoint.method,
    montarUrl(endpoint.path, pathParams, query),
    body === undefined ? null : JSON.stringify(body),
    params,
  );

  // Toda requisição autenticada da carga reaproveita um JWT obtido antes
  // (login do setup ou de um passo anterior da jornada).
  if (token && fase === 'teste') reusoTokenJwt.add(1, { endpoint: tagEndpoint });
  contabilizarRequisicao(res);
  return res;
}
