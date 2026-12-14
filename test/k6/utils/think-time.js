// =============================================================================
// Think time (requisito 2)
// -----------------------------------------------------------------------------
// No modelo fechado cada VU representa um usuário que lê a página antes do
// próximo clique: `sleep()` com duração aleatória entre min e max segundos.
// No modelo aberto o ritmo é dado pela taxa de chegada do executor, então o
// think time é desligado (a função vira um no-op).
// =============================================================================

import { sleep } from 'k6';

export function criarThinkTime({ habilitado, min, max }) {
  if (!habilitado) return () => {};
  return () => sleep(min + Math.random() * (max - min));
}
