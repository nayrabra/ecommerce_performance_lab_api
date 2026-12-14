// =============================================================================
// Execução e medição de jornadas
// -----------------------------------------------------------------------------
// Cada VU roda uma jornada por vez, então um acumulador no escopo do módulo é
// seguro: cada VU tem sua própria instância deste módulo.
// =============================================================================

import { duracaoJornada, errosScript } from '../metrics/custom-metrics.js';

let jornadaAtual = null;

// Chamado pelo cliente HTTP a cada resposta.
export function contabilizarRequisicao(res) {
  if (!jornadaAtual) return;
  jornadaAtual.tempoEsperaMs += res.timings.duration;
  jornadaAtual.requisicoes += 1;
}

// `passos` devolve true quando a jornada termina com sucesso.
export function executarJornada(nome, passos) {
  jornadaAtual = { nome, tempoEsperaMs: 0, requisicoes: 0 };
  let resultado = 'falha';
  try {
    resultado = passos() === true ? 'sucesso' : 'falha';
  } catch (erro) {
    // Exceção de JavaScript é sempre defeito do script: entra em erros_script
    // (threshold rate==0) para nunca passar despercebida.
    resultado = 'excecao';
    errosScript.add(true, { endpoint: 'excecao_script', jornada: nome });
    console.error(`Exceção na jornada "${nome}": ${erro && erro.stack ? erro.stack : erro}`);
  } finally {
    if (jornadaAtual.requisicoes > 0) {
      duracaoJornada.add(jornadaAtual.tempoEsperaMs, { jornada: nome, resultado });
    }
    jornadaAtual = null;
  }
  return resultado === 'sucesso';
}
