// Contexto passado às jornadas: dados do setup() e a função de think time
// adequada ao modelo de carga (ligada no fechado, desligada no aberto).

import { criarThinkTime } from '../utils/think-time.js';

export function criarContexto(dadosSetup, { thinkTime, min = 0, max = 0 }) {
  return {
    dados: dadosSetup,
    pensar: criarThinkTime({ habilitado: thinkTime, min, max }),
  };
}
