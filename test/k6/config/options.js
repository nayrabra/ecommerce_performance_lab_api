// =============================================================================
// Montagem das `options` do k6, comuns a todos os testes
// =============================================================================

import { ENV } from './env.js';
import { THRESHOLDS_DE_VALIDADE, thresholdsDeSlo } from './thresholds.js';

export function montarOptions({ teste, scenarios, thresholdsExtras = {} }) {
  return {
    scenarios,
    thresholds: {
      ...thresholdsDeSlo(),
      ...THRESHOLDS_DE_VALIDADE,
      ...thresholdsExtras,
    },
    // `count` mostra quantas amostras cada endpoint teve no resumo final,
    // o que evita confundir "sem amostras" (avg=0) com "dentro do SLO".
    summaryTrendStats: ['count', 'avg', 'min', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
    setupTimeout: '5m',
    userAgent: 'k6-pgats-ecommerce-performance-lab/1.0',
    tags: { teste, alvo: ENV.baseUrl },
  };
}
