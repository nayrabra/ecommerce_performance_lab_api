// =============================================================================
// Log de falhas com amostragem
// -----------------------------------------------------------------------------
// Sob carga, uma mesma falha pode acontecer milhares de vezes. Para que o log
// continue legível, cada VU registra a 1ª, a 10ª, a 100ª e depois a cada 1000ª
// ocorrência de cada combinação (categoria, endpoint, status). As contagens
// exatas ficam nas métricas (erros_aplicacao, erros_script, falhas_transporte).
// Com `--console-output`, estas linhas vão para um arquivo próprio.
// =============================================================================

import { cenarioAtual, iteracaoAtual, vuAtual } from './execution-info.js';

const ocorrencias = {};

function deveRegistrar(n) {
  return n === 1 || n === 10 || n === 100 || n % 1000 === 0;
}

function trecho(corpo, limite = 200) {
  if (typeof corpo !== 'string') return undefined;
  return corpo.length > limite ? `${corpo.slice(0, limite)}…` : corpo;
}

export function registrarFalha({ categoria, endpointTag, rota, res, detalhe }) {
  const chave = `${categoria}|${endpointTag}|${res.status}|${res.error_code || 0}`;
  ocorrencias[chave] = (ocorrencias[chave] || 0) + 1;
  const n = ocorrencias[chave];
  if (!deveRegistrar(n)) return;

  console.warn(
    JSON.stringify({
      categoria,
      endpoint: endpointTag,
      rota,
      status: res.status,
      error_code: res.error_code || 0,
      erro_transporte: res.error || undefined,
      detalhe,
      duracao_ms: Math.round(res.timings.duration),
      corpo: trecho(res.body),
      cenario: cenarioAtual(),
      vu: vuAtual(),
      iteracao: iteracaoAtual(),
      ocorrencia_neste_vu: n,
    }),
  );
}
