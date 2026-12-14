// =============================================================================
// Geração dinâmica de dados únicos para cadastro (requisito 5)
// -----------------------------------------------------------------------------
// O e-mail combina:
//   runId     → identificador da execução, criado no setup() (muda a cada run;
//               a API guarda os usuários em memória entre execuções)
//   origem    → quem cadastrou (setup, cadastro, comprador)
//   vuN       → exec.vu.idInTest (único no teste)
//   sequência → contador do próprio VU (único dentro do VU)
//   sufixo    → 4 caracteres aleatórios (proteção extra)
// Assim dois VUs, duas iterações ou duas execuções nunca geram o mesmo e-mail,
// e a API não devolve 409 "E-mail já cadastrado".
// O nome vem da massa DDT (clientes.json).
// =============================================================================

import { ENV } from '../config/env.js';
import { clientes } from '../data/massa-de-dados.js';
import { vuAtual } from './execution-info.js';
import { escolher, tokenAleatorio } from './random.js';

let sequencia = 0;

export function gerarUsuarioUnico(runId, origem) {
  sequencia += 1;
  const pessoa = escolher(clientes);
  const identificador = `${runId}.${origem}.vu${vuAtual()}.${sequencia}.${tokenAleatorio(4)}`;
  return {
    name: `${pessoa.nome} ${pessoa.sobrenome}`,
    email: `k6.${identificador}@${ENV.emailDomain}`.toLowerCase(),
    password: ENV.userPassword,
  };
}
