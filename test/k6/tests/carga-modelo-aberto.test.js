// =============================================================================
// CARGA — MODELO ABERTO (constant-arrival-rate)
// -----------------------------------------------------------------------------
// Novas jornadas chegam a uma taxa fixa (OPEN_RATE por OPEN_TIME_UNIT),
// independentemente de a API estar rápida ou lenta. Quando a API fica lenta,
// o k6 aloca mais VUs (até OPEN_MAX_VUS); se faltarem VUs, a iteração é
// descartada e contada em dropped_iterations (monitorada por threshold).
// Sem think time: o ritmo vem do executor, não do sleep.
//
// Padrão: 12 jornadas/s por 3 minutos, 40 VUs pré-alocados, máximo de 200.
//
//   k6 run test/k6/tests/carga-modelo-aberto.test.js
// =============================================================================

import { montarOptions } from '../config/options.js';
import { cenarioModeloAberto, maximoDeVUs } from '../config/scenarios.js';
import { THRESHOLD_DROPPED_ITERATIONS } from '../config/thresholds.js';
import { criarContexto } from '../scenarios/contexto.js';
import { executarMixDeJornadas } from '../scenarios/mix.js';
import { prepararTeste } from '../scenarios/setup.js';

const scenarios = { modelo_aberto: cenarioModeloAberto() };

export const options = montarOptions({
  teste: 'carga-modelo-aberto',
  scenarios,
  thresholdsExtras: THRESHOLD_DROPPED_ITERATIONS,
});

export function setup() {
  return prepararTeste({ contasCompradores: maximoDeVUs(scenarios) });
}

export function modeloAberto(dados) {
  executarMixDeJornadas(criarContexto(dados, { thinkTime: false }));
}
