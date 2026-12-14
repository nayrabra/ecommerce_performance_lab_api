// =============================================================================
// Checks e classificação de erros (requisitos 3 e "erros app x script x rede")
// -----------------------------------------------------------------------------
// Para cada resposta:
//   1. check de STATUS (o status de sucesso documentado para o endpoint);
//   2. checks de CONTEÚDO (contrato), avaliados apenas se o status bateu;
//   3. classificação em exatamente uma categoria e registro nas métricas:
//
//      status 0 (sem resposta HTTP) ............ falhas_transporte
//      5xx ...................................... erros_aplicacao
//      4xx ...................................... erros_script
//      outro status diferente do esperado ....... erros_aplicacao
//      status esperado + conteúdo inválido ...... erros_aplicacao
//      status esperado + conteúdo válido ........ ok
//
// Por que 4xx = script? As jornadas só enviam requisições válidas pelo
// contrato (dados únicos, estoque conferido, token próprio do VU). Se a API
// responder 4xx, o script mandou algo errado ou o teste interferiu nos
// próprios dados (cadastro duplicado, carrinho compartilhado, estoque
// esgotado pelo teste). Isso invalida a medição e por isso tem threshold
// próprio (erros_script rate==0), separado do SLO da aplicação.
// =============================================================================

import { check } from 'k6';
import { rotuloDoEndpoint } from '../config/endpoints.js';
import { errosAplicacao, errosScript, falhasTransporte } from '../metrics/custom-metrics.js';
import { tagDoEndpoint } from './http-client.js';
import { registrarFalha } from './logger.js';

export const CATEGORIA = Object.freeze({
  OK: 'ok',
  APLICACAO: 'aplicacao',
  SCRIPT: 'script',
  TRANSPORTE: 'transporte',
});

export function classificar(status, statusEsperado, conteudoValido) {
  if (status === 0) return CATEGORIA.TRANSPORTE;
  if (status >= 500) return CATEGORIA.APLICACAO;
  if (status >= 400) return CATEGORIA.SCRIPT;
  if (status !== statusEsperado) return CATEGORIA.APLICACAO;
  return conteudoValido ? CATEGORIA.OK : CATEGORIA.APLICACAO;
}

function lerJson(res) {
  if (!res.body) return null;
  try {
    return JSON.parse(res.body);
  } catch (e) {
    return undefined;
  }
}

export function validarResposta(res, endpoint, { contrato = {}, fase = 'teste' } = {}) {
  const tag = tagDoEndpoint(endpoint, fase);
  const statusOk = res.status === endpoint.sucesso;
  const corpo = statusOk ? lerJson(res) : null;

  // Checks de conteúdo só fazem sentido quando o status é o de sucesso.
  const resultadosConteudo = {};
  if (statusOk) {
    if (endpoint.sucesso !== 204) {
      resultadosConteudo['corpo é JSON'] = corpo !== undefined && corpo !== null;
    }
    for (const [nome, regra] of Object.entries(contrato)) {
      let aprovado = false;
      try {
        aprovado = regra(corpo) === true;
      } catch (e) {
        aprovado = false; // campo ausente/inesperado no corpo
      }
      resultadosConteudo[nome] = aprovado;
    }
  }
  const conteudoValido = Object.values(resultadosConteudo).every(Boolean);

  const verificacoes = { [`${tag}: status ${endpoint.sucesso}`]: () => statusOk };
  for (const [nome, aprovado] of Object.entries(resultadosConteudo)) {
    verificacoes[`${tag}: ${nome}`] = () => aprovado;
  }
  check(res, verificacoes, { endpoint: tag });

  const categoria = classificar(res.status, endpoint.sucesso, conteudoValido);
  const tags = { endpoint: tag };
  errosAplicacao.add(categoria === CATEGORIA.APLICACAO, tags);
  errosScript.add(categoria === CATEGORIA.SCRIPT, tags);
  falhasTransporte.add(categoria === CATEGORIA.TRANSPORTE, tags);

  if (categoria !== CATEGORIA.OK) {
    const checksReprovados = Object.keys(resultadosConteudo).filter((nome) => !resultadosConteudo[nome]);
    registrarFalha({
      categoria,
      endpointTag: tag,
      rota: rotuloDoEndpoint(endpoint),
      res,
      detalhe: checksReprovados.length ? `conteúdo fora do contrato: ${checksReprovados.join('; ')}` : undefined,
    });
  }

  return { ok: categoria === CATEGORIA.OK, categoria, status: res.status, corpo, res };
}
