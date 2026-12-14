// =============================================================================
// Executores (perfis de carga) configuráveis por variável de ambiente
// -----------------------------------------------------------------------------
// - smoke:          per-vu-iterations, carga mínima para validar o script.
// - modelo fechado: ramping-vus com stages de ramp-up, platô e ramp-down
//                   (requisitos 1 e 11). Usa think time (requisito 2).
// - modelo aberto:  constant-arrival-rate (requisito 12). A taxa de chegada
//                   é fixa e independe do tempo de resposta da API.
// =============================================================================

import { ENV } from './env.js';

export function cenarioSmoke() {
  return {
    executor: 'per-vu-iterations',
    vus: ENV.smoke.vus,
    iterations: ENV.smoke.iterations,
    maxDuration: '10m',
    exec: 'smoke',
  };
}

export function cenarioModeloFechado() {
  return {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: ENV.closed.rampUp, target: ENV.closed.vus }, // ramp-up
      { duration: ENV.closed.steady, target: ENV.closed.vus }, // platô
      { duration: ENV.closed.rampDown, target: 0 }, // ramp-down
    ],
    gracefulRampDown: '30s',
    exec: 'modeloFechado',
  };
}

export function cenarioModeloAberto() {
  return {
    executor: 'constant-arrival-rate',
    rate: ENV.open.rate,
    timeUnit: ENV.open.timeUnit,
    duration: ENV.open.duration,
    preAllocatedVUs: ENV.open.preAllocatedVUs,
    maxVUs: ENV.open.maxVUs,
    exec: 'modeloAberto',
  };
}

// Maior número de VUs que um conjunto de cenários pode usar ao mesmo tempo.
// O setup() usa esse valor para preparar uma conta de comprador por VU.
export function maximoDeVUs(scenarios) {
  return Object.values(scenarios).reduce((total, cenario) => {
    if (cenario.maxVUs) return total + cenario.maxVUs;
    if (cenario.stages) return total + Math.max(cenario.startVUs || 0, ...cenario.stages.map((s) => s.target));
    return total + (cenario.vus || 1);
  }, 0);
}
