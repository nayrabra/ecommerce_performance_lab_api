// =============================================================================
// Sessão do comprador por VU (requisito 6 e isolamento de carrinhos)
// -----------------------------------------------------------------------------
// O carrinho da API é indexado pelo usuário do token. Se dois VUs usassem o
// mesmo token, um esvaziaria/compraria o carrinho do outro. Por isso:
//   - o setup() prepara UMA conta por VU (cadastro + login) e devolve os JWTs;
//   - cada VU pega a conta de índice exec.vu.idInTest - 1 e a reaproveita em
//     todas as suas iterações, sem novo login;
//   - se faltar conta no pool (configuração alterada), o VU cadastra uma conta
//     própria e única, nunca a de outro VU.
// Este módulo é instanciado por VU, então `sessao` nunca é compartilhada.
// =============================================================================

import { autenticar, registrar } from '../services/auth.service.js';
import { usuariosCadastrados } from '../metrics/custom-metrics.js';
import { gerarUsuarioUnico } from './data-generator.js';
import { vuAtual } from './execution-info.js';

let sessao = null;
let contaDoSetupRejeitada = false;

export function sessaoDoComprador(dadosSetup) {
  if (sessao) return sessao;

  const contaPreparada = dadosSetup.compradores[vuAtual() - 1];
  if (contaPreparada && !contaDoSetupRejeitada) {
    sessao = { ...contaPreparada, origem: 'setup' };
    return sessao;
  }

  const usuario = gerarUsuarioUnico(dadosSetup.runId, 'comprador');
  const cadastro = registrar(usuario);
  if (!cadastro.ok) return null;
  usuariosCadastrados.add(1, { origem: 'comprador' });
  const login = autenticar(usuario.email, usuario.password);
  if (!login.ok) return null;
  sessao = { userId: login.corpo.user.id, email: usuario.email, token: login.corpo.token, origem: 'vu' };
  return sessao;
}

// Token rejeitado (401): descarta a sessão para que a próxima iteração
// obtenha um token novo em vez de repetir a falha.
export function descartarSessaoSeNaoAutorizado(resultado) {
  if (resultado && resultado.status === 401 && sessao) {
    if (sessao.origem === 'setup') contaDoSetupRejeitada = true;
    sessao = null;
  }
}
