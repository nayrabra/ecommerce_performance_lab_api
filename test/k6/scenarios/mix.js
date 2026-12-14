// =============================================================================
// Mix de jornadas
// -----------------------------------------------------------------------------
// Nos testes de carga, cada iteração sorteia UMA jornada segundo os pesos
// MIX_* (padrão: 15% cadastro, 40% navegação, 35% compra, 10% abandono).
// No smoke, todas as jornadas rodam em sequência para validar o script.
// =============================================================================

import { ENV } from '../config/env.js';
import { escolherPorPeso } from '../utils/random.js';
import { jornadaAbandonoCarrinho } from './abandono-carrinho.journey.js';
import { jornadaCadastro } from './cadastro.journey.js';
import { jornadaCompra } from './compra.journey.js';
import { jornadaNavegacao } from './navegacao.journey.js';

const JORNADAS = {
  cadastro: jornadaCadastro,
  navegacao: jornadaNavegacao,
  compra: jornadaCompra,
  abandono: jornadaAbandonoCarrinho,
};

export function executarMixDeJornadas(ctx) {
  return JORNADAS[escolherPorPeso(ENV.mix)](ctx);
}

export function executarTodasAsJornadas(ctx) {
  for (const jornada of [jornadaCadastro, jornadaNavegacao, jornadaCompra, jornadaAbandonoCarrinho]) {
    jornada(ctx);
    ctx.pensar();
  }
}
