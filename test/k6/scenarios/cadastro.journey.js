// =============================================================================
// Jornada de cadastro e autenticação
// Novo visitante cria a conta, faz login e consulta os próprios dados.
//   POST /auth/register → POST /auth/login → GET /auth/me → GET /users/me
// =============================================================================

import { usuariosCadastrados } from '../metrics/custom-metrics.js';
import { autenticar, consultarPerfil, consultarUsuarioAutenticado, registrar } from '../services/auth.service.js';
import { gerarUsuarioUnico } from '../utils/data-generator.js';
import { executarJornada } from '../utils/journey.js';

export function jornadaCadastro(ctx) {
  return executarJornada('cadastro', () => {
    const usuario = gerarUsuarioUnico(ctx.dados.runId, 'cadastro');
    const cadastro = registrar(usuario);
    if (!cadastro.ok) return false;
    usuariosCadastrados.add(1, { origem: 'jornada_cadastro' });
    ctx.pensar();

    const login = autenticar(usuario.email, usuario.password);
    if (!login.ok) return false;
    // JWT e id obtidos no login são reaproveitados nos próximos passos.
    const token = login.corpo.token;
    const esperado = { userId: cadastro.corpo.user.id, email: usuario.email };
    ctx.pensar();

    const me = consultarUsuarioAutenticado(token, esperado);
    ctx.pensar();

    const perfil = consultarPerfil(token, esperado);
    return me.ok && perfil.ok;
  });
}
