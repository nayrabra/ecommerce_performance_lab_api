// =============================================================================
// setup(): autenticação e preparação dos dados (requisito 9)
// -----------------------------------------------------------------------------
// Roda uma única vez, antes da carga. O objeto retornado é entregue a todos
// os VUs (somente leitura). Etapas:
//   1. Health check (GET /status). API fora do ar → aborta o teste.
//   2. Autentica o usuário de demonstração (ADMIN_EMAIL/ADMIN_PASSWORD) e
//      valida o JWT em /auth/me: confirma credenciais e ambiente.
//   3. Resolve as categorias usadas na massa DDT para IDs (GET /categories).
//      Massa inconsistente com a API → aborta, em vez de gerar falsos erros.
//   4. Cria UMA conta de comprador por VU (cadastro + login). Os JWTs são
//      reaproveitados pelas jornadas de compra/abandono durante todo o teste.
//   5. Aguarda PAUSA_POS_SETUP segundos (padrão 2) antes de liberar a carga:
//      a API mede a vazão numa janela de 1 s e a rajada do passo 4 não pode
//      vazar para as primeiras requisições medidas.
// Requisições do setup são marcadas com fase=setup e ficam fora dos SLOs.
// =============================================================================

import { sleep } from 'k6';
import exec from 'k6/execution';
import { ENV } from '../config/env.js';
import { filtrosCatalogo, termosBusca } from '../data/massa-de-dados.js';
import { autenticar, consultarUsuarioAutenticado, registrar } from '../services/auth.service.js';
import { listarCategorias } from '../services/catalog.service.js';
import { verificarDisponibilidade } from '../services/health.service.js';
import { gerarUsuarioUnico } from '../utils/data-generator.js';
import { tokenAleatorio } from '../utils/random.js';

const FASE = { fase: 'setup' };

function abortar(motivo) {
  console.error(`[setup] ${motivo}`);
  exec.test.abort(motivo);
}

export function prepararTeste({ contasCompradores }) {
  const runId = `${Date.now().toString(36)}${tokenAleatorio(3)}`;

  // 1. Disponibilidade
  const status = verificarDisponibilidade(FASE);
  if (!status.ok) abortar(`API indisponível em ${ENV.baseUrl} (status ${status.status})`);

  // 2. Autenticação do usuário de demonstração
  const admin = autenticar(ENV.adminEmail, ENV.adminPassword, FASE);
  if (!admin.ok) abortar(`Falha ao autenticar ${ENV.adminEmail} (status ${admin.status}). Confira ADMIN_EMAIL/ADMIN_PASSWORD.`);
  const me = consultarUsuarioAutenticado(admin.corpo.token, { userId: admin.corpo.user.id }, FASE);
  if (!me.ok) abortar(`JWT do usuário de demonstração rejeitado em /auth/me (status ${me.status})`);

  // 3. Categorias da massa DDT → IDs reais
  const categorias = listarCategorias(FASE);
  if (!categorias.ok) abortar(`Falha ao listar categorias (status ${categorias.status})`);
  const categoriasPorNome = {};
  for (const categoria of categorias.corpo.items) categoriasPorNome[categoria.name] = categoria.id;
  const usadas = new Set();
  for (let i = 0; i < filtrosCatalogo.length; i++) usadas.add(filtrosCatalogo[i].categoria);
  for (let i = 0; i < termosBusca.length; i++) if (termosBusca[i].categoria) usadas.add(termosBusca[i].categoria);
  const ausentes = [...usadas].filter((nome) => categoriasPorNome[nome] === undefined);
  if (ausentes.length) abortar(`Massa DDT referencia categorias inexistentes na API: ${ausentes.join(', ')}`);

  // 4. Uma conta de comprador por VU
  const compradores = [];
  for (let i = 0; i < contasCompradores; i++) {
    const usuario = gerarUsuarioUnico(runId, 'setup');
    const cadastro = registrar(usuario, FASE);
    if (!cadastro.ok) continue;
    const login = autenticar(usuario.email, usuario.password, FASE);
    if (!login.ok) continue;
    compradores.push({ userId: login.corpo.user.id, email: usuario.email, token: login.corpo.token });
  }
  if (compradores.length === 0) abortar('Nenhuma conta de comprador pôde ser preparada');
  if (compradores.length < contasCompradores) {
    console.warn(
      `[setup] ${compradores.length}/${contasCompradores} contas preparadas; VUs sem conta cadastrarão a própria.`,
    );
  }

  console.log(
    `[setup] runId=${runId} alvo=${ENV.baseUrl} compradores=${compradores.length} categorias=${categorias.corpo.items.length}`,
  );

  // 5. Esvazia a janela de 1 s da API antes de a carga começar.
  sleep(ENV.pausaPosSetup);

  return {
    runId,
    iniciadoEm: new Date().toISOString(),
    categoriasPorNome,
    compradores,
  };
}
