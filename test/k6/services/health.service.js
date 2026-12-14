import { ENDPOINTS } from '../config/endpoints.js';
import { enviar } from '../utils/http-client.js';
import { validarResposta } from '../utils/response-validator.js';

// GET /status — usado no setup() como health check.
export function verificarDisponibilidade({ fase = 'setup' } = {}) {
  const res = enviar(ENDPOINTS.STATUS, { fase });
  return validarResposta(res, ENDPOINTS.STATUS, {
    fase,
    contrato: {
      'API reporta status ok': (b) => b.status === 'ok',
    },
  });
}
