#!/usr/bin/env node
// =============================================================================
// Relatório por endpoint a partir das MÉTRICAS BRUTAS do k6
// -----------------------------------------------------------------------------
// Lê <pasta>/metricas-brutas.json.gz (saída `--out json`) e escreve
// <pasta>/relatorio-slo.md com, por endpoint: requisições, média, p95, máximo,
// erros da aplicação, erros do script, falhas de transporte, status HTTP e o
// veredito frente aos SLOs. Também confere os números com o resumo.json do k6.
//
// Uso: node test/k6/scripts/relatorio-slo.mjs <pasta-de-resultados> [janela_s]
// Requer Node 18+. Não altera nenhum outro arquivo.
// =============================================================================

import { createReadStream, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';

const SLO_MEDIA_MS = 400;
const SLO_TAXA_ERRO = 0.01;

const pasta = process.argv[2];
const janelaSegundos = Number(process.argv[3] || 15);
if (!pasta || !existsSync(join(pasta, 'metricas-brutas.json.gz'))) {
  console.error('Uso: node relatorio-slo.mjs <pasta-com-metricas-brutas.json.gz> [janela_s]');
  process.exit(2);
}

// Percentil com interpolação linear, mesmo método do TrendSink do k6.
function percentil(ordenados, p) {
  if (ordenados.length === 0) return 0;
  if (ordenados.length === 1) return ordenados[0];
  const i = (p / 100) * (ordenados.length - 1);
  const baixo = ordenados[Math.floor(i)];
  const alto = ordenados[Math.ceil(i)];
  return baixo + (alto - baixo) * (i - Math.floor(i));
}

function tempoMs(iso) {
  // O k6 grava nanossegundos; Date.parse precisa de até 3 casas decimais.
  return Date.parse(iso.replace(/(\.\d{3})\d+/, '$1'));
}

const porEndpoint = new Map();
function endpoint(tag) {
  if (!porEndpoint.has(tag)) {
    porEndpoint.set(tag, {
      tag,
      rota: '',
      duracoes: [],
      soma: 0,
      aplicacao: 0,
      script: 0,
      transporte: 0,
      classificadas: 0,
      status: new Map(),
    });
  }
  return porEndpoint.get(tag);
}

const janelas = new Map();
function janela(ms) {
  const chave = Math.floor(ms / (janelaSegundos * 1000)) * janelaSegundos * 1000;
  if (!janelas.has(chave)) janelas.set(chave, { requisicoes: 0, duracao: new Map(), erros: new Map() });
  return janelas.get(chave);
}

const jornadas = new Map();
const contadores = new Map();
const valoresPedido = [];
let primeiro = Infinity;
let ultimo = -Infinity;
let requisicoesSetup = 0;
let droppedIterations = 0;
let iteracoes = 0;
let vusAtivosMax = 0;
let vusAlocadosMax = 0;
let teste = '';

const linhas = createInterface({
  input: createReadStream(join(pasta, 'metricas-brutas.json.gz')).pipe(createGunzip()),
  crlfDelay: Infinity,
});

for await (const linha of linhas) {
  if (!linha.includes('"type":"Point"')) continue;
  const { metric, data } = JSON.parse(linha);
  const tags = data.tags || {};
  if (!teste && tags.teste) teste = tags.teste;

  switch (metric) {
    case 'http_req_duration': {
      if (tags.fase === 'setup') {
        requisicoesSetup += 1;
        break;
      }
      const ms = tempoMs(data.time);
      primeiro = Math.min(primeiro, ms);
      ultimo = Math.max(ultimo, ms);
      const e = endpoint(tags.endpoint || '(sem tag)');
      e.rota = tags.name || e.rota;
      e.duracoes.push(data.value);
      e.soma += data.value;
      const status = String(tags.status ?? '?');
      e.status.set(status, (e.status.get(status) || 0) + 1);
      const j = janela(ms);
      j.requisicoes += 1;
      const d = j.duracao.get(e.tag) || { soma: 0, n: 0 };
      d.soma += data.value;
      d.n += 1;
      j.duracao.set(e.tag, d);
      break;
    }
    case 'erros_aplicacao':
    case 'erros_script':
    case 'falhas_transporte': {
      if (!tags.endpoint || tags.endpoint.startsWith('setup_')) break;
      const e = endpoint(tags.endpoint);
      if (metric === 'erros_aplicacao') {
        e.classificadas += 1;
        e.aplicacao += data.value;
        const j = janela(tempoMs(data.time));
        const err = j.erros.get(e.tag) || { falhas: 0, n: 0 };
        err.falhas += data.value;
        err.n += 1;
        j.erros.set(e.tag, err);
      } else if (metric === 'erros_script') {
        e.script += data.value;
      } else {
        e.transporte += data.value;
      }
      break;
    }
    case 'duracao_jornada': {
      const chave = `${tags.jornada}|${tags.resultado}`;
      if (!jornadas.has(chave)) jornadas.set(chave, []);
      jornadas.get(chave).push(data.value);
      break;
    }
    case 'valor_pedido':
      valoresPedido.push(data.value);
      break;
    case 'usuarios_cadastrados':
    case 'pedidos_criados':
    case 'itens_adicionados_carrinho':
    case 'reuso_token_jwt':
    case 'compras_evitadas_por_estoque':
      contadores.set(metric, (contadores.get(metric) || 0) + data.value);
      break;
    case 'dropped_iterations':
      droppedIterations += data.value;
      break;
    case 'iterations':
      iteracoes += data.value;
      break;
    case 'vus':
      vusAtivosMax = Math.max(vusAtivosMax, data.value);
      break;
    case 'vus_max':
      vusAlocadosMax = Math.max(vusAlocadosMax, data.value);
      break;
    default:
  }
}

// ---------------------------------------------------------------------------
const fmt = (n, casas = 1) => (Number.isFinite(n) ? n.toFixed(casas).replace('.', ',') : '–');
const pct = (n) => `${fmt(n * 100, 2)}%`;
const duracaoTeste = (ultimo - primeiro) / 1000;
const totalReq = [...porEndpoint.values()].reduce((s, e) => s + e.duracoes.length, 0);

const linhasEndpoint = [...porEndpoint.values()]
  .filter((e) => e.duracoes.length > 0)
  .sort((a, b) => a.tag.localeCompare(b.tag))
  .map((e) => {
    e.duracoes.sort((a, b) => a - b);
    const n = e.duracoes.length;
    const media = e.soma / n;
    const taxaAplicacao = e.classificadas ? e.aplicacao / e.classificadas : 0;
    return {
      ...e,
      n,
      media,
      p95: percentil(e.duracoes, 95),
      max: e.duracoes[n - 1],
      taxaAplicacao,
      taxaScript: e.classificadas ? e.script / e.classificadas : 0,
      taxaTransporte: e.classificadas ? e.transporte / e.classificadas : 0,
      violaDuracao: media > SLO_MEDIA_MS,
      violaErros: taxaAplicacao > SLO_TAXA_ERRO,
    };
  });

const metadados = existsSync(join(pasta, 'execucao.txt'))
  ? Object.fromEntries(
      readFileSync(join(pasta, 'execucao.txt'), 'utf8')
        .split('\n')
        .filter((l) => l.includes('='))
        .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1)]),
    )
  : {};

const out = [];
out.push(`# Relatório por endpoint — ${teste || metadados.teste || pasta}`);
out.push('');
out.push(`Gerado por \`test/k6/scripts/relatorio-slo.mjs\` a partir de \`metricas-brutas.json.gz\` (amostras da fase de carga; o setup fica de fora).`);
out.push('');
out.push(`- Execução: ${metadados.inicio || '?'} → ${metadados.fim || '?'} · ${metadados.k6 || 'k6'} · código de saída do k6: **${metadados.codigo_saida_k6 ?? '?'}**`);
out.push(`- Janela com tráfego: ${fmt(duracaoTeste, 0)} s · requisições: **${totalReq}** (+${requisicoesSetup} no setup) · vazão média: **${fmt(totalReq / duracaoTeste, 1)} req/s**`);
out.push(`- Iterações: ${iteracoes} · VUs ativos (máx.): ${vusAtivosMax} · VUs alocados (máx.): ${vusAlocadosMax} · dropped_iterations: **${droppedIterations}**`);
out.push('');
out.push(`## SLO por endpoint (média ≤ ${SLO_MEDIA_MS} ms · erros da aplicação ≤ ${SLO_TAXA_ERRO * 100}%)`);
out.push('');
out.push('| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |');
out.push('|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|');
for (const e of linhasEndpoint) {
  out.push(
    `| \`${e.tag}\` | ${e.rota} | ${e.n} | ${fmt(e.media)} | ${fmt(e.p95)} | ${fmt(e.max)} | ${pct(e.taxaAplicacao)} (${e.aplicacao}) | ${pct(e.taxaScript)} (${e.script}) | ${pct(e.taxaTransporte)} (${e.transporte}) | ${e.violaDuracao ? '❌ viola' : '✅ ok'} | ${e.violaErros ? '❌ viola' : '✅ ok'} |`,
  );
}
const violadores = linhasEndpoint.filter((e) => e.violaDuracao || e.violaErros);
out.push('');
out.push(
  violadores.length
    ? `**Endpoints que violam o SLO (${violadores.length}):** ${violadores.map((e) => `\`${e.tag}\` (${[e.violaDuracao ? `média ${fmt(e.media)} ms` : '', e.violaErros ? `erros ${pct(e.taxaAplicacao)}` : ''].filter(Boolean).join(', ')})`).join('; ')}`
    : '**Nenhum endpoint violou o SLO nesta execução.**',
);
out.push('');

out.push('## Status HTTP por endpoint');
out.push('');
const todosStatus = [...new Set(linhasEndpoint.flatMap((e) => [...e.status.keys()]))].sort();
out.push(`| Endpoint | ${todosStatus.map((s) => (s === '0' ? '0 (sem resposta)' : s)).join(' | ')} |`);
out.push(`|---|${todosStatus.map(() => '---:').join('|')}|`);
for (const e of linhasEndpoint) out.push(`| \`${e.tag}\` | ${todosStatus.map((s) => e.status.get(s) || 0).join(' | ')} |`);
out.push('');

if (violadores.length) {
  out.push(`## Linha do tempo dos endpoints que violaram o SLO (janelas de ${janelaSegundos} s)`);
  out.push('');
  const colunas = [];
  for (const e of violadores) {
    if (e.violaDuracao) colunas.push({ titulo: `${e.tag} média (ms)`, valor: (j) => { const d = j.duracao.get(e.tag); return d ? fmt(d.soma / d.n, 0) : '–'; } });
    if (e.violaErros) colunas.push({ titulo: `${e.tag} erros`, valor: (j) => { const x = j.erros.get(e.tag); return x ? pct(x.falhas / x.n) : '–'; } });
  }
  out.push(`| t (s) | req/s | ${colunas.map((c) => c.titulo).join(' | ')} |`);
  out.push(`|---:|---:|${colunas.map(() => '---:').join('|')}|`);
  const inicioJanelas = Math.min(...janelas.keys());
  for (const chave of [...janelas.keys()].sort((a, b) => a - b)) {
    const j = janelas.get(chave);
    out.push(`| ${(chave - inicioJanelas) / 1000} | ${fmt(j.requisicoes / janelaSegundos, 1)} | ${colunas.map((c) => c.valor(j)).join(' | ')} |`);
  }
  out.push('');
}

out.push('## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)');
out.push('');
out.push('| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |');
out.push('|---|---|---:|---:|---:|');
for (const chave of [...jornadas.keys()].sort()) {
  const valores = jornadas.get(chave).sort((a, b) => a - b);
  const [nome, resultado] = chave.split('|');
  out.push(`| ${nome} | ${resultado} | ${valores.length} | ${fmt(valores.reduce((s, v) => s + v, 0) / valores.length)} | ${fmt(percentil(valores, 95))} |`);
}
out.push('');

out.push('## Métricas de negócio');
out.push('');
for (const nome of ['usuarios_cadastrados', 'pedidos_criados', 'itens_adicionados_carrinho', 'reuso_token_jwt', 'compras_evitadas_por_estoque']) {
  out.push(`- \`${nome}\`: ${contadores.get(nome) || 0}`);
}
if (valoresPedido.length) {
  out.push(`- \`valor_pedido\`: ${valoresPedido.length} pedidos, média R$ ${fmt(valoresPedido.reduce((s, v) => s + v, 0) / valoresPedido.length, 2)}`);
}
out.push('');

const caminhoRecursos = join(pasta, 'recursos.csv');
if (existsSync(caminhoRecursos)) {
  // timestamp,api_cpu_pct,api_rss_mb,host_cpu_pct — cada amostra cobre os 5 s anteriores.
  const amostras = readFileSync(caminhoRecursos, 'utf8')
    .trim()
    .split('\n')
    .slice(1)
    .map((l) => {
      const [quando, ...valores] = l.split(',');
      return { ms: Date.parse(quando.replace(/([+-]\d{2})(\d{2})$/, '$1:$2')), valores: valores.map(Number) };
    })
    .filter((a) => Number.isFinite(a.ms));
  const naCarga = amostras.filter((a) => a.ms - 5000 >= primeiro - 1000 && a.ms - 5000 <= ultimo);
  const antes = amostras.filter((a) => a.ms - 5000 < primeiro - 1000);
  if (naCarga.length) {
    const coluna = (lista, i) => lista.map((a) => a.valores[i]).filter(Number.isFinite);
    const media = (v) => v.reduce((s, x) => s + x, 0) / v.length;
    out.push(`## Recursos durante a carga (${naCarga.length} amostras de 5 s)`);
    out.push('');
    out.push(`- CPU do processo da API: média ${fmt(media(coluna(naCarga, 0)), 0)}%, máx. ${Math.max(...coluna(naCarga, 0))}% (100% = 1 núcleo)`);
    out.push(`- Memória (RSS) da API: máx. ${Math.max(...coluna(naCarga, 1))} MB`);
    out.push(`- CPU total da máquina (k6 + API): média ${fmt(media(coluna(naCarga, 2)), 0)}%, máx. ${Math.max(...coluna(naCarga, 2))}%`);
    if (antes.length) {
      out.push(`- Antes da carga (setup: cadastro/login das contas, bcrypt): CPU da API até ${Math.max(...coluna(antes, 0))}%`);
    }
    out.push('');
  }
}

const caminhoResumo = join(pasta, 'resumo.json');
if (existsSync(caminhoResumo)) {
  const resumo = JSON.parse(readFileSync(caminhoResumo, 'utf8'));
  out.push('## Conferência com o resumo do k6 (resumo.json)');
  out.push('');
  out.push('No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.');
  out.push('');
  out.push('| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |');
  out.push('|---|---:|:---:|---:|:---:|');
  for (const e of linhasEndpoint) {
    const d = resumo.metrics[`http_req_duration{endpoint:${e.tag}}`];
    const r = resumo.metrics[`erros_aplicacao{endpoint:${e.tag}}`];
    if (!d || !r) continue;
    out.push(`| \`${e.tag}\` | ${fmt(d.avg)} | ${Object.values(d.thresholds || {}).some(Boolean) ? 'sim' : 'não'} | ${pct(r.value)} | ${Object.values(r.thresholds || {}).some(Boolean) ? 'sim' : 'não'} |`);
  }
  const extras = ['erros_script', 'falhas_transporte', 'dropped_iterations', 'checks'];
  for (const nome of extras) {
    const m = resumo.metrics[nome];
    if (m && m.thresholds) {
      out.push(`- \`${nome}\`: ${m.value !== undefined ? pct(m.value) : m.count} · threshold violado? ${Object.values(m.thresholds).some(Boolean) ? 'sim' : 'não'}`);
    }
  }
  out.push('');
}

const texto = out.join('\n');
writeFileSync(join(pasta, 'relatorio-slo.md'), texto);
console.log(texto);
