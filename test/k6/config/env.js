// =============================================================================
// Variáveis de ambiente (requisito 7)
// -----------------------------------------------------------------------------
// Toda configuração externa passa por este módulo: URL da API, credenciais e
// intensidade da carga. Os valores padrão permitem rodar sem nenhuma variável,
// e qualquer um deles pode ser sobrescrito com `k6 run -e NOME=valor` ou com
// variáveis de ambiente do sistema (ex.: `BASE_URL=... k6 run ...`).
// =============================================================================

function texto(nome, padrao) {
  const valor = __ENV[nome];
  return valor === undefined || valor === '' ? padrao : String(valor).trim();
}

function inteiro(nome, padrao) {
  const valor = parseInt(texto(nome, ''), 10);
  return Number.isFinite(valor) ? valor : padrao;
}

function decimal(nome, padrao) {
  const valor = parseFloat(texto(nome, ''));
  return Number.isFinite(valor) ? valor : padrao;
}

export const ENV = Object.freeze({
  // --- Alvo -------------------------------------------------------------
  baseUrl: texto('BASE_URL', 'http://localhost:3000').replace(/\/+$/, ''),
  httpTimeout: texto('HTTP_TIMEOUT', '30s'),

  // --- Credenciais ------------------------------------------------------
  // Usuário de demonstração da API (README do professor), usado no setup().
  adminEmail: texto('ADMIN_EMAIL', 'admin@ecommerce.local'),
  adminPassword: texto('ADMIN_PASSWORD', '123456'),
  // Senha dos usuários gerados dinamicamente (a API exige 6+ caracteres).
  userPassword: texto('USER_PASSWORD', 'Senha@123'),
  emailDomain: texto('EMAIL_DOMAIN', 'k6.perf.test'),

  // --- Think time (somente no modelo fechado) -----------------------------
  thinkTimeMin: decimal('THINK_TIME_MIN', 1),
  thinkTimeMax: decimal('THINK_TIME_MAX', 3),

  // --- Proteção de estoque ----------------------------------------------
  // A jornada só compra produtos cujo estoque esteja ACIMA desta reserva.
  stockReserve: inteiro('STOCK_RESERVE', 10),

  // --- Pausa entre o setup() e a carga (segundos) ------------------------
  // A API escolhe latência/erros pela vazão da última janela de 1 s, somando
  // TODAS as rotas. Sem a pausa, a rajada de cadastros/logins do setup ainda
  // estaria nessa janela quando a carga começa e contaminaria a medição.
  pausaPosSetup: decimal('PAUSA_POS_SETUP', 2),

  // --- Intensidade: smoke -----------------------------------------------
  smoke: Object.freeze({
    vus: inteiro('SMOKE_VUS', 1),
    iterations: inteiro('SMOKE_ITERATIONS', 2),
    thinkTimeMin: decimal('SMOKE_THINK_TIME_MIN', 0.5),
    thinkTimeMax: decimal('SMOKE_THINK_TIME_MAX', 1),
  }),

  // --- Intensidade: modelo fechado (ramping-vus) ------------------------
  closed: Object.freeze({
    vus: inteiro('CLOSED_VUS', 150),
    rampUp: texto('RAMP_UP', '1m'),
    steady: texto('STEADY', '3m'),
    rampDown: texto('RAMP_DOWN', '30s'),
  }),

  // --- Intensidade: modelo aberto (constant-arrival-rate) ---------------
  open: Object.freeze({
    rate: inteiro('OPEN_RATE', 12),
    timeUnit: texto('OPEN_TIME_UNIT', '1s'),
    duration: texto('OPEN_DURATION', '3m'),
    preAllocatedVUs: inteiro('OPEN_PREALLOCATED_VUS', 40),
    maxVUs: inteiro('OPEN_MAX_VUS', 200),
  }),

  // --- Mix de jornadas (pesos relativos) --------------------------------
  mix: Object.freeze({
    cadastro: inteiro('MIX_CADASTRO', 15),
    navegacao: inteiro('MIX_NAVEGACAO', 40),
    compra: inteiro('MIX_COMPRA', 35),
    abandono: inteiro('MIX_ABANDONO', 10),
  }),
});

// Falha cedo (no init) quando a configuração é inválida: um erro de
// configuração não pode virar "erro da aplicação" durante a carga.
const problemas = [];
if (!/^https?:\/\//.test(ENV.baseUrl)) problemas.push(`BASE_URL inválida: "${ENV.baseUrl}"`);
if (ENV.userPassword.length < 6) problemas.push('USER_PASSWORD precisa ter ao menos 6 caracteres (regra da API)');
if (ENV.thinkTimeMin < 0 || ENV.thinkTimeMax < ENV.thinkTimeMin) problemas.push('THINK_TIME_MIN/MAX inválidos');
if (ENV.smoke.thinkTimeMin < 0 || ENV.smoke.thinkTimeMax < ENV.smoke.thinkTimeMin) problemas.push('SMOKE_THINK_TIME_MIN/MAX inválidos');
if (ENV.stockReserve < 0) problemas.push('STOCK_RESERVE não pode ser negativo');
if (ENV.pausaPosSetup < 0) problemas.push('PAUSA_POS_SETUP não pode ser negativa');
if (Object.values(ENV.mix).some((peso) => peso < 0) || Object.values(ENV.mix).every((peso) => peso === 0)) {
  problemas.push('MIX_*: pesos devem ser >= 0 e ao menos um deve ser > 0');
}
if (ENV.open.maxVUs < ENV.open.preAllocatedVUs) problemas.push('OPEN_MAX_VUS deve ser >= OPEN_PREALLOCATED_VUS');
if (problemas.length) {
  throw new Error(`Configuração inválida:\n - ${problemas.join('\n - ')}`);
}
