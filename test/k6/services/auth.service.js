// Serviços de cadastro e autenticação: /auth/register, /auth/login,
// /auth/me e /users/me. Contratos conforme src/app.js e o Swagger.

import { ENDPOINTS } from '../config/endpoints.js';
import { enviar } from '../utils/http-client.js';
import { validarResposta } from '../utils/response-validator.js';

// POST /auth/register → 201 { user: { id, name, email } }
export function registrar(usuario, { fase = 'teste' } = {}) {
  const res = enviar(ENDPOINTS.AUTH_REGISTER, { body: usuario, fase });
  return validarResposta(res, ENDPOINTS.AUTH_REGISTER, {
    fase,
    contrato: {
      'retorna o id do usuário': (b) => Number.isInteger(b.user.id),
      'e-mail confere com o enviado': (b) => b.user.email === usuario.email.toLowerCase(),
      'não expõe a senha': (b) => !('password' in b.user),
    },
  });
}

// POST /auth/login → 200 { token, user }
export function autenticar(email, password, { fase = 'teste' } = {}) {
  const res = enviar(ENDPOINTS.AUTH_LOGIN, { body: { email, password }, fase });
  return validarResposta(res, ENDPOINTS.AUTH_LOGIN, {
    fase,
    contrato: {
      'retorna token JWT': (b) => typeof b.token === 'string' && b.token.split('.').length === 3,
      'retorna o usuário autenticado': (b) => b.user.email === String(email).toLowerCase(),
    },
  });
}

// GET /auth/me → 200 { user: { id, name, email } }
export function consultarUsuarioAutenticado(token, esperado, { fase = 'teste' } = {}) {
  const res = enviar(ENDPOINTS.AUTH_ME, { token, fase });
  return validarResposta(res, ENDPOINTS.AUTH_ME, {
    fase,
    contrato: {
      'token identifica o usuário correto': (b) => b.user.id === esperado.userId,
    },
  });
}

// GET /users/me → 200 { id, name, email }
export function consultarPerfil(token, esperado, { fase = 'teste' } = {}) {
  const res = enviar(ENDPOINTS.USERS_ME, { token, fase });
  return validarResposta(res, ENDPOINTS.USERS_ME, {
    fase,
    contrato: {
      'perfil pertence ao usuário do token': (b) => b.id === esperado.userId && b.email === esperado.email,
    },
  });
}
