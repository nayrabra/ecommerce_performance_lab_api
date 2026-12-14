// =============================================================================
// SMOKE TEST
// -----------------------------------------------------------------------------
// Carga mínima (1 VU, 2 iterações por padrão) passando por TODAS as jornadas
// e endpoints. Objetivo: provar que o script está correto antes da carga.
// Critério extra em relação à carga: 100% dos checks aprovados e nenhuma
// falha de transporte.
//
//   k6 run test/k6/tests/smoke.test.js
// =============================================================================

import { ENV } from '../config/env.js';
import { montarOptions } from '../config/options.js';
import { cenarioSmoke, maximoDeVUs } from '../config/scenarios.js';
import { criarContexto } from '../scenarios/contexto.js';
import { executarTodasAsJornadas } from '../scenarios/mix.js';
import { prepararTeste } from '../scenarios/setup.js';

const scenarios = { smoke: cenarioSmoke() };

export const options = montarOptions({
  teste: 'smoke',
  scenarios,
  thresholdsExtras: {
    checks: ['rate==1'],
    falhas_transporte: ['rate==0'],
  },
});

export function setup() {
  return prepararTeste({ contasCompradores: maximoDeVUs(scenarios) });
}

export function smoke(dados) {
  executarTodasAsJornadas(
    criarContexto(dados, { thinkTime: true, min: ENV.smoke.thinkTimeMin, max: ENV.smoke.thinkTimeMax }),
  );
}
