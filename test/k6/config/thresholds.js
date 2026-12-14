// =============================================================================
// SLOs e thresholds por endpoint (requisito 4)
// -----------------------------------------------------------------------------
// SLO do enunciado, aplicado a CADA endpoint individualmente:
//   - duração média (http_req_duration, todas as respostas) <= 400 ms
//   - taxa de erros da APLICAÇÃO (métrica erros_aplicacao)   <= 1%
//
// Os valores são fixos de propósito. Não há variável de ambiente para
// relaxá-los: um threshold que falha é o resultado do teste, não um defeito
// a ser "ajustado".
// =============================================================================

import { ENDPOINTS_DAS_JORNADAS } from './endpoints.js';

export const SLO = Object.freeze({
  duracaoMediaMaxMs: 400,
  taxaErrosAplicacaoMax: 0.01,
});

export function thresholdsDeSlo(endpoints = ENDPOINTS_DAS_JORNADAS) {
  const thresholds = {};
  for (const endpoint of endpoints) {
    thresholds[`http_req_duration{endpoint:${endpoint.tag}}`] = [`avg<=${SLO.duracaoMediaMaxMs}`];
    thresholds[`erros_aplicacao{endpoint:${endpoint.tag}}`] = [`rate<=${SLO.taxaErrosAplicacaoMax}`];
  }
  return thresholds;
}

// Guardas de validade do próprio teste. Não substituem os SLOs: servem para
// que um script quebrado ou uma rede instável não passem despercebidos.
//   - erros_script: o script mandou algo que a API rejeitou com 4xx
//     (dado duplicado, estoque esgotado pelo teste, token inválido...).
//     Precisa ser zero para o resultado da carga ser confiável.
//   - falhas_transporte: requisição sem resposta HTTP (timeout, conexão
//     recusada/resetada, DNS). Medida à parte, com o mesmo teto de 1%.
export const THRESHOLDS_DE_VALIDADE = Object.freeze({
  erros_script: ['rate==0'],
  falhas_transporte: ['rate<=0.01'],
});

// Modelo aberto: iterações descartadas significam que o k6 não conseguiu
// injetar a taxa configurada (faltaram VUs). Se acontecer, a carga real foi
// menor do que a planejada e o teste precisa ser reavaliado.
export const THRESHOLD_DROPPED_ITERATIONS = Object.freeze({
  dropped_iterations: ['count==0'],
});
