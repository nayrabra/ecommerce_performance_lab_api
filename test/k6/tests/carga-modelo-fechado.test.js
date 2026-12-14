// =============================================================================
// CARGA — MODELO FECHADO (ramping-vus + think time)
// -----------------------------------------------------------------------------
// Número fixo de usuários concorrentes; cada um só inicia o próximo passo
// depois da resposta anterior + think time. Se a API fica lenta, a vazão cai
// junto (o próprio sistema "freia" a carga).
//
// Stages padrão: 0 → 150 VUs em 1m (ramp-up), 3m no platô, 30s até 0
// (ramp-down). Configurável por CLOSED_VUS, RAMP_UP, STEADY, RAMP_DOWN,
// THINK_TIME_MIN e THINK_TIME_MAX.
//
//   k6 run test/k6/tests/carga-modelo-fechado.test.js
// =============================================================================

import { ENV } from '../config/env.js';
import { montarOptions } from '../config/options.js';
import { cenarioModeloFechado, maximoDeVUs } from '../config/scenarios.js';
import { criarContexto } from '../scenarios/contexto.js';
import { executarMixDeJornadas } from '../scenarios/mix.js';
import { prepararTeste } from '../scenarios/setup.js';

const scenarios = { modelo_fechado: cenarioModeloFechado() };

export const options = montarOptions({ teste: 'carga-modelo-fechado', scenarios });

export function setup() {
  return prepararTeste({ contasCompradores: maximoDeVUs(scenarios) });
}

export function modeloFechado(dados) {
  executarMixDeJornadas(
    criarContexto(dados, { thinkTime: true, min: ENV.thinkTimeMin, max: ENV.thinkTimeMax }),
  );
}
