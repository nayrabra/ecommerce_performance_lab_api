# Documento de evidências — Testes de performance com Grafana k6

**Sistema sob teste:** E-commerce Performance Lab API ([tiagotaq/ecommerce_performance_lab_api](https://github.com/tiagotaq/ecommerce_performance_lab_api), commit `2aa7a15`), executada sem nenhuma alteração.
**Suíte:** `test/k6` (descrita no [README](../README.md)).
**Data das execuções:** 13/12/2026.

> Todos os resultados deste documento foram copiados dos artefatos gerados pelas execuções listadas na seção 4 (`resumo.json`, `k6-saida.log`, `metricas-brutas.json.gz`, `api.log.gz`, `recursos.csv`). Nenhum resultado foi estimado ou arredondado para "fechar" uma conclusão; o único raciocínio prévio (escolha da intensidade, seção 3.3) está identificado como tal e conferido com os valores medidos. Diferenças na 2ª casa decimal entre o resumo do k6 e o `relatorio-slo.md` vêm de arredondamento (o k6 trunca, o relatório arredonda).

## Sumário

1. [Objetivo](#1-objetivo)
2. [Ambiente](#2-ambiente)
3. [Metodologia](#3-metodologia)
4. [Execuções realizadas](#4-execuções-realizadas)
5. [Resultados](#5-resultados)
6. [Endpoints problemáticos](#6-endpoints-problemáticos)
7. [Comparação consolidada com os SLOs](#7-comparação-consolidada-com-os-slos)
8. [Validação cruzada: k6 × log da API](#8-validação-cruzada-k6--log-da-api)
9. [Exemplos de requisições válidas](#9-exemplos-de-requisições-válidas)
10. [Trechos de código](#10-trechos-de-código)
11. [Dashboards do k6](#11-dashboards-do-k6)
12. [Conclusões](#12-conclusões)
13. [Matriz de rastreabilidade](#13-matriz-de-rastreabilidade)
14. [Limitações e ameaças à validade](#14-limitações-e-ameaças-à-validade)

---

## 1. Objetivo

Medir, por endpoint, se a API atende aos SLOs definidos no enunciado — **duração média ≤ 400 ms** e **taxa de erros da aplicação ≤ 1%** — sob jornadas realistas de cadastro, autenticação, consulta de produtos, busca, carrinho e pedidos, nos modelos de carga fechado e aberto, e identificar os endpoints que violam esses SLOs.

## 2. Ambiente

| Item | Valor |
|---|---|
| Máquina | VM Linux x86_64, 2 vCPUs (Intel Xeon @ 2,30 GHz), 8 GB de RAM |
| Sistema | Ubuntu 24.04.5 LTS, kernel 6.18.44 |
| API | Node.js v22.23.5, npm 10.9.9, Express 4.22.3, `node src/server.js` na porta 3000 |
| Gerador de carga | k6 v1.8.3 (commit 58bbfd8e48, go1.26.11), binário oficial do GitHub, SHA-256 conferido |
| Rede | k6 e API na **mesma máquina**, via `localhost` (sem latência de rede) |
| Docker | Engine 29.10.1, Compose 5.8.1 (ver 5.6 sobre as imagens) |
| Estado inicial | API reiniciada antes de **cada** execução (`INICIAR_API=1`): mesmo seed de 100 usuários, 50 categorias e 5.000 produtos |
| Telemetria do host | `recursos.csv`: CPU/memória do processo da API e CPU total da máquina a cada 5 s |

## 3. Metodologia

### 3.1 Análise da API antes dos testes

Fontes: `src/app.js` (rotas e contratos), `src/utils/performance.js`, `src/middlewares/requestRate.js`, `src/services/requestRateMonitor.js`, o Swagger em `/api-docs/openapi.json` (17 caminhos) e o README original.

O middleware `requestRate` registra **toda** requisição recebida (qualquer rota) e `getRequestsPerSecond()` devolve quantas chegaram no último segundo. Quatro rotas passam por `applyProfile()` antes de responder:

| Rota | Perfil no código | Comportamento por vazão global (req/s na última janela de 1 s) |
|---|---|---|
| `GET /products` | `gradual-latency` | ≤30: 50 ms · ≤60: 200 ms · ≤100: 800 ms · >100: 2500 ms |
| `GET /search/products` | `abrupt-latency` | ≤60: 50 ms · >60: 2000 ms |
| `GET /orders` | `gradual-errors` | 50 ms; 503 com probabilidade 0% (≤30) · 15% (≤60) · 30% (≤100) · 80% (>100) |
| `POST /orders` | `abrupt-errors` | 50 ms; 503 com probabilidade 0% (≤10) · 90% (>10) |

Isso foi tratado como **hipótese**: os testes precisavam medir se, e em que nível de carga, cada endpoint viola o SLO. Outras observações da análise (detalhadas no README, seção 8): o Swagger não documenta os 503 nem o 400 "Carrinho vazio"; o exemplo de busca do README original (`q=notebook&category=Computers`) retorna 0 itens; o `npm test` da própria API falhou com 503 no `POST /orders` por disparar mais de 10 req/s.

Consequências diretas para o desenho da suíte:

- a massa DDT foi conferida contra o seed (`termos-busca.json` e `filtros-catalogo.json` só têm combinações com resultado, exceto um termo sem resultado proposital, `playstation`);
- o carrinho é por usuário (`db.carts` indexado pelo id do token) → **um token por VU**;
- o estoque só baixa no `POST /orders` e cada produto começa com 20 a 219 unidades → compras espalhadas, quantidade 1 e reserva mínima;
- o e-mail é único por usuário (409 em duplicidade) → gerador com `runId` + VU + sequência + sufixo aleatório.

### 3.2 Jornadas e mix

| Jornada | Peso | Passos |
|---|---:|---|
| Cadastro | 15% | `POST /auth/register` → `POST /auth/login` → `GET /auth/me` → `GET /users/me` |
| Navegação | 40% | `GET /categories` → `GET /products` (filtro DDT, ID da categoria vindo da resposta anterior) → `GET /products/{id}` → `GET /search/products` (termo DDT) → `GET /products/{id}/stock` |
| Compra | 35% | `GET /search/products` → `GET /products/{id}` → `GET /products/{id}/stock` → `POST /cart/items` → `GET /cart` → `POST /orders` → `GET /orders/{id}` → `GET /orders`; se o pedido falha: `DELETE /cart` → `GET /orders` |
| Abandono | 10% | `GET /products` (categoria resolvida no `setup()`) → `POST /cart/items` → `GET /cart` → `DELETE /cart` |

No smoke as quatro jornadas rodam em sequência; nas cargas cada iteração sorteia uma jornada pelos pesos.

### 3.3 Modelos de carga

| Teste | Executor | Configuração padrão | Think time |
|---|---|---|---|
| Smoke | `per-vu-iterations` | 1 VU × 2 iterações (todas as jornadas) | 0,5–1 s |
| Modelo fechado | `ramping-vus` | 0 → 150 VUs em 1 min; 3 min em 150; 150 → 0 em 30 s | 1–3 s |
| Modelo aberto | `constant-arrival-rate` | 12 jornadas/s por 3 min; 40 VUs pré-alocados, máximo 200 | sem (o ritmo é do executor) |

Escolha da intensidade (planejamento): o objetivo era colocar a vazão global entre 60 e 100 req/s, faixa em que, pelo código, as quatro rotas com perfil já se degradam, sem passar de 100 req/s, onde a degradação seria extrema. Conferência com o medido: cada jornada fez em média **5,8 requisições** (18.760 requisições em 3.248 jornadas no fechado #1; 12.488 em 2.161 no aberto #1); no modelo fechado, os 150 VUs geraram 76–83 req/s no platô (~0,53 req/s por VU, por causa do think time); no aberto, 12 jornadas/s × 5,8 resultaram em 68,5 req/s. Os níveis intermediário (4 jornadas/s → 22,7 req/s) e de controle (1 jornada/s → 5,9 req/s) mostram o comportamento abaixo dessas faixas.

### 3.4 SLOs, thresholds e classificação de erros

Thresholds definidos para cada um dos 15 endpoints das jornadas (tag `endpoint`):

```js
'http_req_duration{endpoint:<rota>}': ['avg<=400'],
'erros_aplicacao{endpoint:<rota>}':   ['rate<=0.01'],
```

Cada resposta cai em exatamente uma categoria (`utils/response-validator.js`, função `classificar`):

| Situação | Categoria | Métrica |
|---|---|---|
| sem resposta HTTP (status 0: timeout, conexão recusada/resetada, DNS) | transporte | `falhas_transporte` |
| 5xx | aplicação | `erros_aplicacao` |
| 4xx | script | `erros_script` |
| outro status diferente do esperado | aplicação | `erros_aplicacao` |
| status esperado, mas conteúdo fora do contrato | aplicação | `erros_aplicacao` |

Guardas de validade (não substituem os SLOs): `erros_script` `rate==0`, `falhas_transporte` `rate<=0.01`, `dropped_iterations` `count==0` (modelo aberto) e, no smoke, `checks` `rate==1`. Nenhum limite é configurável por variável de ambiente.

### 3.5 Procedimento

1. Smoke test para validar o script (corrigir problemas antes de qualquer carga).
2. Carga no modelo fechado e no modelo aberto, cada uma com a API reiniciada.
3. Repetição das duas cargas para confirmar os resultados.
4. Dois níveis menores no modelo aberto: intermediário (4 jornadas/s) e controle (1 jornada/s).
5. Execução pelo Docker Compose.
6. Relatório por endpoint (`scripts/relatorio-slo.mjs`) e conferência com o log da API.

Esse ciclo foi executado **duas vezes**. A rodada 1 revelou um problema do script (seção 3.6); depois da correção, todas as execuções foram refeitas (rodada 2). **Os resultados e conclusões deste documento são os da rodada 2**; a rodada 1 fica guardada em `test/k6/results/rodada-1-antes-da-pausa-pos-setup/` como histórico.

### 3.6 Problema encontrado no script e correção

Na rodada 1, a execução de controle (1 jornada/s, pasta `rodada-1-antes-da-pausa-pos-setup/20261213-210204_aberto`) registrou um `GET /products` de **203,2 ms**, valor da faixa de 31–60 req/s, num teste de ~6 req/s. Pelas métricas brutas:

```text
última requisição do setup  : 21:02:12.997
primeira requisição da carga: 21:02:13.001
GET /products de 203,2 ms   : 21:02:13.205
```

O `setup()` cria uma conta por VU: naquela execução foram 404 requisições de setup em 7,3 s (21:02:05,705 a 21:02:12,997), cerca de 55 req/s. Como a API mede a vazão de **todas** as rotas na última janela de 1 s, a rajada do setup ainda estava na janela quando a carga começou: o próprio teste contaminava as primeiras medições. Correção: `setup()` passou a aguardar `PAUSA_POS_SETUP` (padrão 2 s) antes de liberar a carga (`scenarios/setup.js`, passo 5; `config/env.js`, `pausaPosSetup`).

Na mesma execução houve 1 falha de `POST /orders` (1 de 49) às 21:02:23, 10 s depois do setup — essa não tem relação com o setup: é uma rajada da própria carga (ver 5.5).

Resumo da rodada 1 (mesmo código, exceto a pausa):

| Execução (rodada 1) | Vazão média | `orders_create` erros | `orders_list` erros | `products_list` média | `search_products` média |
|---|---:|---:|---:|---:|---:|
| fechado #1 (`20261213-202947_fechado`) | 65,1 req/s | 88,08% | 30,78% | 737,4 ms | 1.774,7 ms |
| fechado #2 (`20261213-203901_fechado`) | 65,5 req/s | 88,45% | 28,53% | 736,2 ms | 1.781,6 ms |
| aberto #1 (`20261213-203500_aberto`) | 68,9 req/s | 92,14% | 31,57% | 704,5 ms | 1.601,7 ms |
| aberto #2 (`20261213-204356_aberto`) | 68,6 req/s | 89,90% | 29,27% | 699,0 ms | 1.586,4 ms |
| intermediário 4/s (`20261213-204719_aberto`) | 22,6 req/s | 90,00% | 0,00% | 54,9 ms | 52,0 ms |
| controle 1/s (`20261213-210204_aberto`) | 6,0 req/s | 2,04% | 0,00% | 54,4 ms | 52,2 ms |

---

## 4. Execuções realizadas

Rodada 2 (versão final do script). Todas as execuções começaram com a API recém-iniciada: na CLI, `INICIAR_API=1 test/k6/scripts/run.sh <teste>`; no Docker Compose, `docker compose up -d --force-recreate api` antes de cada `docker compose run`. "Requisições (carga)" não inclui as do `setup()`.

| # | Pasta em `test/k6/results/` | Execução | Configuração | Requisições (carga) | Vazão média | Iterações | dropped | Checks OK | Código k6 |
|---:|---|---|---|---:|---:|---:|---:|---:|:---:|
| 1 | `20261213-210538_smoke` | Smoke (CLI) | padrão | 42 | 1,4 req/s | 2 | 0 | 100,00% (187/187) | 0 |
| 2 | `20261213-210612_fechado` | Fechado #1 | padrão | 18760 | 66,4 req/s | 3248 | 0 | 98,07% (67221/68547) | 99 |
| 3 | `20261213-211104_aberto` | Aberto #1 | padrão | 12488 | 68,5 req/s | 2161 | 0 | 98,05% (45468/46372) | 99 |
| 4 | `20261213-211418_fechado` | Fechado #2 | padrão | 18750 | 66,6 req/s | 3245 | 0 | 98,03% (66972/68317) | 99 |
| 5 | `20261213-211909_aberto` | Aberto #2 | padrão | 12469 | 68,3 req/s | 2161 | 0 | 98,05% (45497/46404) | 99 |
| 6 | `20261213-212222_aberto` | Aberto — intermediário (4 jornadas/s) | OPEN_RATE=4, OPEN_DURATION=2m | 2720 | 22,7 req/s | 481 | 0 | 98,74% (11452/11598) | 99 |
| 7 | `20261213-212432_aberto` | Aberto — controle (1 jornada/s) | OPEN_RATE=1, OPEN_DURATION=2m | 707 | 5,9 req/s | 121 | 0 | 100,00% (4683/4683) | 0 |
| 8 | `20261214-002649_smoke` | Smoke (Docker Compose) | padrão | 42 | 1,3 req/s | 2 | 0 | 100,00% (187/187) | 0 |
| 9 | `20261214-002738_aberto` | Aberto 1 min (Docker Compose) | OPEN_DURATION=1m | 4201 | 67,3 req/s | 721 | 0 | 98,16% (16505/16814) | 99 |

As pastas `20261214-*` são as execuções pelo Docker Compose: dentro do container o relógio é UTC (00:26 UTC = 21:26 no horário de Brasília, UTC−3). Código 0 = todos os thresholds atendidos; 99 = algum threshold violado.

## 5. Resultados

### 5.1 Smoke (`20261213-210538_smoke`)

1 VU, 2 iterações, as quatro jornadas em sequência: 42 requisições nos 15 endpoints (+6 no `setup()`), **187 de 187 checks aprovados**, 33 thresholds avaliados e nenhum violado, código de saída **0**. O smoke pelo Docker Compose (`20261214-002649_smoke`) teve o mesmo resultado (187/187 checks, código 0).

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros da aplicação | Média ≤ 400 ms | Erros ≤ 1% |
|---|---|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_register` | `POST /auth/register` | 2 | 18,4 | 18,5 | 18,5 | 0,00% (0) | ✅ | ✅ |
| `auth_login` | `POST /auth/login` | 2 | 18,6 | 18,6 | 18,6 | 0,00% (0) | ✅ | ✅ |
| `auth_me` | `GET /auth/me` | 2 | 1,4 | 1,7 | 1,7 | 0,00% (0) | ✅ | ✅ |
| `users_me` | `GET /users/me` | 2 | 1,9 | 2,4 | 2,5 | 0,00% (0) | ✅ | ✅ |
| `categories_list` | `GET /categories` | 2 | 1,2 | 1,2 | 1,2 | 0,00% (0) | ✅ | ✅ |
| `products_list` | `GET /products` | 4 | 52,2 | 52,8 | 52,9 | 0,00% (0) | ✅ | ✅ |
| `products_get` | `GET /products/{id}` | 4 | 1,4 | 1,8 | 1,9 | 0,00% (0) | ✅ | ✅ |
| `products_stock` | `GET /products/{id}/stock` | 4 | 1,2 | 1,5 | 1,5 | 0,00% (0) | ✅ | ✅ |
| `search_products` | `GET /search/products` | 4 | 53,1 | 53,6 | 53,7 | 0,00% (0) | ✅ | ✅ |
| `cart_add_item` | `POST /cart/items` | 4 | 1,9 | 2,3 | 2,3 | 0,00% (0) | ✅ | ✅ |
| `cart_get` | `GET /cart` | 4 | 1,3 | 1,7 | 1,7 | 0,00% (0) | ✅ | ✅ |
| `cart_clear` | `DELETE /cart` | 2 | 1,1 | 1,3 | 1,3 | 0,00% (0) | ✅ | ✅ |
| `orders_create` | `POST /orders` | 2 | 51,9 | 52,2 | 52,2 | 0,00% (0) | ✅ | ✅ |
| `orders_get` | `GET /orders/{id}` | 2 | 1,3 | 1,4 | 1,4 | 0,00% (0) | ✅ | ✅ |
| `orders_list` | `GET /orders` | 2 | 52,0 | 52,2 | 52,2 | 0,00% (0) | ✅ | ✅ |

### 5.2 Modelo fechado — execução principal (`20261213-210612_fechado`)

- Carga: 0 → 150 VUs em 1 min, 3 min no platô, 30 s até 0; think time de 1 a 3 s.
- Tráfego: **18.760 requisições** (+304 no `setup()`) em 282 s — média de 66,4 req/s; no platô, **76 a 83 req/s**.
- 3.248 jornadas; duração média da iteração 10,6 s (quase toda de think time).
- Validade: `erros_script` 0,00%, `falhas_transporte` 0,00%; só houve status 200, 201, 204 e 503. Os 1.326 checks reprovados (de 68.547) são exatamente as 1.013 + 313 respostas 503.
- Recursos durante a carga (`recursos.csv`): CPU do processo da API média de 12% de um núcleo (máx. 18%), memória até 103 MB; CPU total da máquina média de 11% (máx. 15%). A CPU da API só passou de 20% no `setup()` (até 90%, cadastro/login com bcrypt das 150 contas).

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros da aplicação | Média ≤ 400 ms | Erros ≤ 1% |
|---|---|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_register` | `POST /auth/register` | 527 | 19,9 | 34,6 | 54,5 | 0,00% (0) | ✅ | ✅ |
| `auth_login` | `POST /auth/login` | 527 | 19,3 | 27,5 | 52,6 | 0,00% (0) | ✅ | ✅ |
| `auth_me` | `GET /auth/me` | 527 | 1,5 | 4,9 | 19,9 | 0,00% (0) | ✅ | ✅ |
| `users_me` | `GET /users/me` | 527 | 1,7 | 7,6 | 21,0 | 0,00% (0) | ✅ | ✅ |
| `categories_list` | `GET /categories` | 1275 | 0,8 | 1,2 | 22,4 | 0,00% (0) | ✅ | ✅ |
| `products_list` | `GET /products` | 1579 | 743,8 | 813,0 | 2.501,9 | 0,00% (0) | ❌ viola | ✅ |
| `products_get` | `GET /products/{id}` | 2417 | 1,4 | 5,6 | 28,8 | 0,00% (0) | ✅ | ✅ |
| `products_stock` | `GET /products/{id}/stock` | 2342 | 1,4 | 6,9 | 37,4 | 0,00% (0) | ✅ | ✅ |
| `search_products` | `GET /search/products` | 2417 | 1.777,5 | 2.010,4 | 2.035,0 | 0,00% (0) | ❌ viola | ✅ |
| `cart_add_item` | `POST /cart/items` | 1446 | 1,8 | 6,3 | 45,2 | 0,00% (0) | ✅ | ✅ |
| `cart_get` | `GET /cart` | 1446 | 1,6 | 5,3 | 28,0 | 0,00% (0) | ✅ | ✅ |
| `cart_clear` | `DELETE /cart` | 1317 | 1,2 | 1,9 | 34,9 | 0,00% (0) | ✅ | ✅ |
| `orders_create` | `POST /orders` | 1142 | 52,8 | 62,1 | 84,8 | 88,70% (1013) | ✅ | ❌ viola |
| `orders_get` | `GET /orders/{id}` | 129 | 1,6 | 5,4 | 23,4 | 0,00% (0) | ✅ | ✅ |
| `orders_list` | `GET /orders` | 1142 | 52,5 | 61,3 | 95,5 | 27,41% (313) | ✅ | ❌ viola |

Linha do tempo (janelas de 15 s, do `relatorio-slo.md`). A degradação acompanha a vazão exatamente nas faixas do código: `GET /products` passa de 52 ms (≤30 req/s) para ~200 ms e ~800 ms; `GET /search/products` salta de ~54 ms para ~2.000 ms quando a vazão passa de 60 req/s; `GET /orders` vai de 0% a ~15–30% de 503; `POST /orders` já falha 73% na janela de 26 req/s e ~90% a partir de 49 req/s.

| t (s) | req/s | `orders_create` erros | `orders_list` erros | `products_list` média (ms) | `search_products` média (ms) |
|---:|---:|---:|---:|---:|---:|
| 0 | 4,4 | – | – | 52 | 53 |
| 15 | 26,1 | 73,33% | 0,00% | 119 | 54 |
| 30 | 48,7 | 90,24% | 18,18% | 270 | 185 |
| 45 | 65,7 | 92,45% | 23,53% | 582 | 1301 |
| 60 | 75,9 | 92,31% | 19,40% | 802 | 2003 |
| 75 | 82,6 | 84,15% | 30,00% | 803 | 2003 |
| 105 | 80,3 | 93,59% | 33,33% | 819 | 2003 |
| 150 | 77,9 | 87,32% | 26,32% | 797 | 1935 |
| 210 | 80,9 | 94,05% | 33,78% | 875 | 2002 |
| 240 | 77,7 | 94,59% | 30,14% | 791 | 1921 |
| 255 | 56,7 | 92,19% | 16,67% | 547 | 1079 |
| 270 | 16,0 | 79,31% | 6,06% | 116 | 52 |

(tabela completa com todas as janelas em `test/k6/results/20261213-210612_fechado/relatorio-slo.md`)

Jornadas e negócio: 527 usuários cadastrados; 1.142 tentativas de compra resultaram em **129 pedidos (11,3%)**, valor médio R$ 2.665,65; 1.446 itens no carrinho; **7.676** requisições autenticadas reaproveitando JWT obtidos antes (150 logins no `setup()` + 527 na jornada de cadastro); 0 compras evitadas por estoque. Tempo médio de espera pela API por jornada (sem think time): navegação 2.524,9 ms, compra 1.897,7 ms, abandono 744,2 ms, cadastro 42,4 ms.

### 5.3 Modelo aberto — execução principal (`20261213-211104_aberto`)

- Carga: 12 jornadas/s por 3 min, 40 VUs pré-alocados (máximo 200), sem think time.
- Tráfego: **12.488 requisições** (+404 no `setup()`) em 182 s — **68,5 req/s**.
- 2.161 jornadas iniciadas, **0 `dropped_iterations`**; no máximo 29 VUs ativos ao mesmo tempo (o k6 não precisou alocar além dos 40 pré-alocados).
- Validade: `erros_script` 0,00%, `falhas_transporte` 0,00%; 904 checks reprovados = 692 + 212 respostas 503.
- Recursos: CPU da API média de 10% (máx. 15%); CPU total da máquina média de 9% (máx. 11%).

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros da aplicação | Média ≤ 400 ms | Erros ≤ 1% |
|---|---|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_register` | `POST /auth/register` | 302 | 18,7 | 21,8 | 30,2 | 0,00% (0) | ✅ | ✅ |
| `auth_login` | `POST /auth/login` | 302 | 18,1 | 20,3 | 28,3 | 0,00% (0) | ✅ | ✅ |
| `auth_me` | `GET /auth/me` | 302 | 0,8 | 1,7 | 5,1 | 0,00% (0) | ✅ | ✅ |
| `users_me` | `GET /users/me` | 302 | 0,6 | 1,2 | 4,1 | 0,00% (0) | ✅ | ✅ |
| `categories_list` | `GET /categories` | 867 | 0,8 | 1,3 | 3,9 | 0,00% (0) | ✅ | ✅ |
| `products_list` | `GET /products` | 1102 | 688,0 | 802,2 | 2.501,7 | 0,00% (0) | ❌ viola | ✅ |
| `products_get` | `GET /products/{id}` | 1624 | 0,9 | 1,7 | 20,5 | 0,00% (0) | ✅ | ✅ |
| `products_stock` | `GET /products/{id}/stock` | 1573 | 1,2 | 2,5 | 28,3 | 0,00% (0) | ✅ | ✅ |
| `search_products` | `GET /search/products` | 1624 | 1.579,9 | 2.003,5 | 2.029,3 | 0,00% (0) | ❌ viola | ✅ |
| `cart_add_item` | `POST /cart/items` | 992 | 1,2 | 1,7 | 21,3 | 0,00% (0) | ✅ | ✅ |
| `cart_get` | `GET /cart` | 992 | 0,6 | 1,1 | 20,2 | 0,00% (0) | ✅ | ✅ |
| `cart_clear` | `DELETE /cart` | 927 | 0,8 | 1,3 | 19,3 | 0,00% (0) | ✅ | ✅ |
| `orders_create` | `POST /orders` | 757 | 51,7 | 54,2 | 69,3 | 91,41% (692) | ✅ | ❌ viola |
| `orders_get` | `GET /orders/{id}` | 65 | 0,9 | 1,3 | 3,6 | 0,00% (0) | ✅ | ✅ |
| `orders_list` | `GET /orders` | 757 | 52,3 | 62,7 | 70,1 | 28,01% (212) | ✅ | ❌ viola |

Linha do tempo (15 s): como a taxa de chegada é fixa, a vazão fica entre 61 e 74 req/s desde a primeira janela e a degradação aparece desde o início.

| t (s) | req/s | `orders_create` erros | `orders_list` erros | `products_list` média (ms) | `search_products` média (ms) |
|---:|---:|---:|---:|---:|---:|
| 0 | 60,9 | 90,00% | 32,00% | 525 | 1053 |
| 30 | 70,1 | 88,57% | 22,86% | 754 | 1803 |
| 60 | 68,9 | 85,96% | 24,56% | 701 | 1583 |
| 90 | 69,3 | 84,85% | 34,85% | 721 | 1645 |
| 120 | 67,5 | 94,92% | 28,81% | 703 | 1566 |
| 150 | 67,1 | 95,08% | 33,33% | 684 | 1597 |
| 165 | 73,6 | 92,11% | 31,17% | 699 | 1716 |

Jornadas e negócio: 302 cadastros; 757 tentativas de compra → **65 pedidos (8,6%)**; 992 itens no carrinho; 5.094 requisições reaproveitando JWT; 0 compras evitadas por estoque.

A média de `GET /search/products` é menor no modelo aberto (1.579,9 ms) que no fechado (1.777,5 ms) porque a vazão do aberto (61–74 req/s por janela) fica mais perto do limite de 60 req/s do que a do platô fechado (76–83 req/s): em mais segundos a janela da API fica abaixo do limite e a busca responde em ~50 ms. Nas métricas brutas, 21,7% das buscas do aberto (352 de 1.624) responderam em menos de 1 s, contra 11,5% no fechado (279 de 2.417). A média ainda assim é ~4 vezes o SLO.

### 5.4 Repetições

| Métrica | Fechado #1 | Fechado #2 | Aberto #1 | Aberto #2 |
|---|---:|---:|---:|---:|
| Vazão média | 66,4 req/s | 66,6 req/s | 68,5 req/s | 68,3 req/s |
| `POST /orders` erros | 88,70% | 89,96% | 91,41% | 91,30% |
| `GET /orders` erros | 27,41% | 27,51% | 28,01% | 30,12% |
| `GET /products` média | 743,8 ms | 742,8 ms | 688,0 ms | 696,6 ms |
| `GET /search/products` média | 1.777,5 ms | 1.783,3 ms | 1.579,9 ms | 1.551,6 ms |
| `erros_script` / `falhas_transporte` | 0% / 0% | 0% / 0% | 0% / 0% | 0% / 0% |
| `dropped_iterations` | – | – | 0 | 0 |

As repetições reproduzem os quatro endpoints violadores, com diferença de até 2,1 pontos percentuais nas taxas de erro e até 28 ms nas médias. A rodada 1 (seção 3.6) também chegou aos mesmos quatro endpoints.

### 5.5 Níveis menores de carga (modelo aberto)

**Intermediário — 4 jornadas/s por 2 min (`20261213-212222_aberto`):** 2.720 requisições, 22,7 req/s, 0 descartes. Só `POST /orders` violou o SLO: **91,82%** de erros (146 de 159), entre 78,95% e 100% em todas as janelas de 15 s. `GET /products` (média 51,4 ms), `GET /search/products` (51,9 ms) e `GET /orders` (0% de erros) ficaram dentro do SLO, como esperado abaixo de 30 req/s.

**Controle — 1 jornada/s por 2 min (`20261213-212432_aberto`):** 707 requisições, 5,9 req/s. **Todos os 33 thresholds foram atendidos (código 0)** e 4.683 de 4.683 checks aprovados; `POST /orders` com 0% de erros em 45 tentativas de pedido.

Na rodada 1, o controle equivalente teve 1 falha de `POST /orders` em 49 (2,04%) numa rajada: a média era 6 req/s, mas a API avalia a janela de 1 s, e duas jornadas sem think time começando quase juntas passam de 10 requisições nesse segundo. Ou seja, a ~6 req/s médios o SLO de `POST /orders` às vezes passa e às vezes não.

Efeito da correção da seção 3.6 (maior tempo de `GET /products` em cada execução):

| Execução | Rodada 1 (sem pausa) | Rodada 2 (pausa de 2 s) |
|---|---:|---:|
| Controle (1 jornada/s) | 203,2 ms | 53,0 ms |
| Intermediário (4 jornadas/s) | 203,5 ms | 55,5 ms |

No controle da rodada 2, a última requisição do `setup()` foi às 21:24:41,072 e a primeira da carga às 21:24:43,077.

### 5.6 Docker Compose

O Docker Hub (`registry-1.docker.io`) estava bloqueado neste ambiente (HTTP 403 no `docker pull`). Para executar o fluxo do Compose mesmo assim, foram criadas localmente, com `docker import`, duas imagens substitutas com os **mesmos nomes** usados no `docker-compose.yml`: `grafana/k6:1.8.3` (o mesmo binário k6 v1.8.3 + shell POSIX e utilitários) e `ecommerce-performance-lab-api:local` (Node 22 + o código da API e dependências de produção). Registro em `test/k6/results/20261214-002738_aberto/docker-validacao.txt`.

O que foi executado e comprovado pelo Compose: `docker compose config`; health check da API (`node -e fetch(...)`); `depends_on: service_healthy`; rede interna (`BASE_URL=http://api:3000`); repasse de variável com `-e OPEN_DURATION=1m`; gravação das evidências no volume `./test/k6`; código 99 propagado; e o serviço `relatorio`.

- `20261214-002649_smoke`: 42 requisições, 187/187 checks, código 0.
- `20261214-002738_aberto` (1 min): 4.201 requisições, 67,3 req/s, 721 jornadas, 0 descartes, código 99, os mesmos quatro endpoints violando (`POST /orders` 87,40%, `GET /orders` 30,53%, `GET /products` 687,8 ms, `GET /search/products` 1.565,7 ms); log do container da API com 229 + 80 falhas, iguais às medidas pelo k6.

Ajuste feito por causa desta validação: na primeira tentativa em container, o `run.sh` dependia do utilitário `dirname`; sem ele, o script resolvia a pasta errada e gravava as evidências fora do volume. O script passou a resolver o próprio diretório só com expansão de parâmetro POSIX e a abortar se não encontrar `tests/smoke.test.js`.

**Não executado aqui:** `docker compose build` (o `Dockerfile` parte de `node:22-alpine`) e a imagem oficial `grafana/k6:1.8.3`. Em uma máquina com acesso ao Docker Hub, os comandos são os da seção 4.4 do README.

## 6. Endpoints problemáticos

Quatro dos 15 endpoints violaram o SLO nas cargas, nos dois modelos e nas repetições. Os outros 11 ficaram com média ≤ 20 ms e 0% de erros em todas as execuções (seção 7).

### 6.1 `POST /orders` (`orders_create`) — taxa de erros (SLO ≤ 1%)

| | Fechado #1 | Fechado #2 | Aberto #1 | Aberto #2 | Intermediário | Controle |
|---|---:|---:|---:|---:|---:|---:|
| Erros da aplicação | **88,70%** (1.013/1.142) | **89,96%** | **91,41%** (692/757) | **91,30%** | **91,82%** | 0,00% |
| Duração média | 52,8 ms | 52,8 ms | 51,7 ms | 51,5 ms | 51,4 ms | 51,5 ms |

- Resposta de erro (registrada pelo script em `k6-console.log`): **HTTP 503** `{"error":"Falha temporária ao processar a solicitação"}` em ~52 ms.
- Log da API na mesma execução (`api.log.gz`):

  ```text
  [2026-12-14T00:06:30.674Z] Error: Falha temporária ao processar a solicitação
      at applyProfile (src/utils/performance.js:10:52)
      at async src/app.js:51:51
  ```

- Causa: perfil `abrupt-errors` — 90% de chance de 503 sempre que a API recebeu mais de 10 requisições (de qualquer rota) no último segundo.
- Impacto: só 11,3% (fechado) e 8,6% (aberto) das tentativas de compra viraram pedido. O endpoint é rápido; o problema é disponibilidade.

### 6.2 `GET /orders` (`orders_list`) — taxa de erros (SLO ≤ 1%)

| | Fechado #1 | Fechado #2 | Aberto #1 | Aberto #2 | Intermediário | Controle |
|---|---:|---:|---:|---:|---:|---:|
| Erros da aplicação | **27,41%** (313/1.142) | **27,51%** | **28,01%** (212/757) | **30,12%** | 0,00% | 0,00% |
| Duração média | 52,5 ms | 52,6 ms | 52,3 ms | 52,5 ms | 51,3 ms | 51,3 ms |

- Resposta de erro: HTTP 503 com o mesmo corpo; no log da API, `at async src/app.js:52:50`.
- Causa: perfil `gradual-errors` — 15% de 503 entre 31 e 60 req/s, 30% entre 61 e 100 req/s. A linha do tempo do fechado mostra 0% na janela de 26 req/s, 18% na de 49 req/s e entre 19% e 39% por janela no platô (76–83 req/s).

### 6.3 `GET /products` (`products_list`) — duração média (SLO ≤ 400 ms)

| | Fechado #1 | Fechado #2 | Aberto #1 | Aberto #2 | Intermediário | Controle |
|---|---:|---:|---:|---:|---:|---:|
| Média | **743,8 ms** | **742,8 ms** | **688,0 ms** | **696,6 ms** | 51,4 ms | 51,5 ms |
| p95 / máx. (#1) | 813,0 / 2.501,9 ms | | 802,2 / 2.501,7 ms | | | |

- Sem erros: o problema é só latência.
- Causa: perfil `gradual-latency` — 200 ms acima de 30 req/s, **800 ms acima de 60 req/s** e 2.500 ms acima de 100 req/s (o máximo de ~2.502 ms mostra segundos isolados acima de 100 req/s).

### 6.4 `GET /search/products` (`search_products`) — duração média (SLO ≤ 400 ms)

| | Fechado #1 | Fechado #2 | Aberto #1 | Aberto #2 | Intermediário | Controle |
|---|---:|---:|---:|---:|---:|---:|
| Média | **1.777,5 ms** | **1.783,3 ms** | **1.579,9 ms** | **1.551,6 ms** | 51,9 ms | 52,4 ms |
| p95 / máx. (#1) | 2.010,4 / 2.035,0 ms | | 2.003,5 / 2.029,3 ms | | | |

- Sem erros; pior violação de latência da API (média de 3,9 a 4,5 vezes o SLO).
- Causa: perfil `abrupt-latency` — salto de 50 ms para **2.000 ms** acima de 60 req/s. A busca está em duas das quatro jornadas (navegação e compra) e é a maior parte do tempo de espera delas: 2,5 s por navegação (com `GET /products`) e 1,9 s por compra.

## 7. Comparação consolidada com os SLOs

Os quatro endpoints violadores em todas as execuções de carga da rodada 2:

| Endpoint | SLO | Fechado #1 | Aberto #1 | Fechado #2 | Aberto #2 | Aberto — intermediário (4 jornadas/s) | Aberto — controle (1 jornada/s) | Aberto 1 min (Docker Compose) |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| `orders_create` | média ≤ 400 ms | 52,8 ms ✅ | 51,7 ms ✅ | 52,8 ms ✅ | 51,5 ms ✅ | 51,4 ms ✅ | 51,5 ms ✅ | 52,0 ms ✅ |
| `orders_create` | erros ≤ 1% | 88,70% ❌ | 91,41% ❌ | 89,96% ❌ | 91,30% ❌ | 91,82% ❌ | 0,00% ✅ | 87,40% ❌ |
| `orders_list` | média ≤ 400 ms | 52,5 ms ✅ | 52,3 ms ✅ | 52,6 ms ✅ | 52,5 ms ✅ | 51,3 ms ✅ | 51,3 ms ✅ | 52,5 ms ✅ |
| `orders_list` | erros ≤ 1% | 27,41% ❌ | 28,01% ❌ | 27,51% ❌ | 30,12% ❌ | 0,00% ✅ | 0,00% ✅ | 30,53% ❌ |
| `products_list` | média ≤ 400 ms | 743,8 ms ❌ | 688,0 ms ❌ | 742,8 ms ❌ | 696,6 ms ❌ | 51,4 ms ✅ | 51,5 ms ✅ | 687,8 ms ❌ |
| `products_list` | erros ≤ 1% | 0,00% ✅ | 0,00% ✅ | 0,00% ✅ | 0,00% ✅ | 0,00% ✅ | 0,00% ✅ | 0,00% ✅ |
| `search_products` | média ≤ 400 ms | 1.777,5 ms ❌ | 1.579,9 ms ❌ | 1.783,3 ms ❌ | 1.551,6 ms ❌ | 51,9 ms ✅ | 52,4 ms ✅ | 1.565,7 ms ❌ |
| `search_products` | erros ≤ 1% | 0,00% ✅ | 0,00% ✅ | 0,00% ✅ | 0,00% ✅ | 0,00% ✅ | 0,00% ✅ | 0,00% ✅ |

Os outros 11 endpoints, em todas as execuções:

| Execução | Maior média entre os outros 11 endpoints | Maior taxa de erros da aplicação entre eles | erros_script | falhas_transporte |
|---|---|---:|---:|---:|
| Smoke (CLI) | 18,6 ms (`auth_login`) | 0,00% | 0,00% | 0,00% |
| Fechado #1 | 19,9 ms (`auth_register`) | 0,00% | 0,00% | 0,00% |
| Aberto #1 | 18,7 ms (`auth_register`) | 0,00% | 0,00% | 0,00% |
| Fechado #2 | 19,4 ms (`auth_register`) | 0,00% | 0,00% | 0,00% |
| Aberto #2 | 18,9 ms (`auth_register`) | 0,00% | 0,00% | 0,00% |
| Aberto — intermediário (4 jornadas/s) | 18,9 ms (`auth_register`) | 0,00% | 0,00% | 0,00% |
| Aberto — controle (1 jornada/s) | 19,0 ms (`auth_register`) | 0,00% | 0,00% | 0,00% |
| Smoke (Docker Compose) | 19,6 ms (`auth_login`) | 0,00% | 0,00% | 0,00% |
| Aberto 1 min (Docker Compose) | 19,6 ms (`auth_register`) | 0,00% | 0,00% | 0,00% |

`auth_register` e `auth_login` são os mais lentos entre eles (~19 ms) por causa do hash bcrypt; mesmo assim ficam 20 vezes abaixo do SLO.

## 8. Validação cruzada: k6 × log da API

O log da API registra uma pilha para cada 503. A linha `src/app.js:51` é o `POST /orders` e a `src/app.js:52` é o `GET /orders`. Em todas as execuções, a contagem do log é **idêntica** à medida pelo k6 (`erros_aplicacao` por endpoint):

| Execução | 503 em `POST /orders` (k6) | `app.js:51` no log da API | 503 em `GET /orders` (k6) | `app.js:52` no log da API | Confere? |
|---|---:|---:|---:|---:|:---:|
| Smoke (CLI) | 0 | 0 | 0 | 0 | sim |
| Fechado #1 | 1013 | 1013 | 313 | 313 | sim |
| Aberto #1 | 692 | 692 | 212 | 212 | sim |
| Fechado #2 | 1030 | 1030 | 315 | 315 | sim |
| Aberto #2 | 682 | 682 | 225 | 225 | sim |
| Aberto — intermediário (4 jornadas/s) | 146 | 146 | 0 | 0 | sim |
| Aberto — controle (1 jornada/s) | 0 | 0 | 0 | 0 | sim |
| Aberto 1 min (Docker Compose) | 229 | 229 | 80 | 80 | sim |

Isso confirma que (1) as falhas medidas são da aplicação e não do script ou da rede e (2) a classificação de erros da suíte está correta.

Checks: nas 9 execuções da rodada 2, **nenhum check de conteúdo falhou** (por exemplo, `cart_get: carrinho do usuário contém o item adicionado` 5.489/5.489, `orders_create: pedido pertence ao usuário` 469/469, `search_products: total condiz com a massa de dados` 9.058/9.058). Os únicos checks reprovados foram `orders_create: status 201` (3.792) e `orders_list: status 200` (1.145) — exatamente a soma das respostas 503 da tabela acima.

Tags: na execução `20261213-210612_fechado`, as 19.064 requisições (incluindo o `setup()`) geraram só **20 valores distintos** de `name`, `url` e `endpoint` (15 rotas da carga + 5 do setup), embora as URLs de detalhe, estoque e pedido levem IDs variáveis.

## 9. Exemplos de requisições válidas

Capturados com `curl` contra a API recém-iniciada, em ritmo de ~1 requisição/s (abaixo de todos os limites de degradação). Corpos completos em [`docs/exemplos-requisicoes.md`](exemplos-requisicoes.md).

| Passo da jornada | Requisição | Status | Tempo |
|---|---|---:|---:|
| Health check (setup) | `GET /status` | 200 | 1,5 ms |
| Cadastro | `POST /auth/register` `{"name":"Ana Souza","email":"k6.exemplo.1797206236@k6.perf.test","password":"Senha@123"}` | 201 | 22,0 ms |
| Login | `POST /auth/login` | 200 | 19,9 ms |
| Usuário do token | `GET /auth/me` + `Authorization: Bearer <JWT>` | 200 | 3,0 ms |
| Perfil | `GET /users/me` | 200 | 2,2 ms |
| Categorias | `GET /categories` | 200 | 1,4 ms |
| Listagem filtrada | `GET /products?category=4&maxPrice=2000&page=1&limit=5` | 200 | 53,3 ms |
| Busca (DDT) | `GET /search/products?q=notebook&category=Electronics&page=2&limit=3` | 200 | 53,7 ms |
| Detalhe (ID da busca) | `GET /products/151` | 200 | 2,0 ms |
| Estoque | `GET /products/151/stock` → `{"productId":151,"stock":170}` | 200 | 1,7 ms |
| Carrinho | `POST /cart/items` `{"productId":151,"quantity":1}` | 201 | 2,0 ms |
| Carrinho | `GET /cart` → `{"items":[{"productId":151,"quantity":1}]}` | 200 | 1,6 ms |
| Pedido | `POST /orders` | 201 | 52,5 ms |
| Pedido (ID do POST) | `GET /orders/{id}` | 200 | 1,6 ms |
| Histórico | `GET /orders` | 200 | 52,1 ms |
| Abandono | `DELETE /cart` | 204 | 2,3 ms |

As mesmas requisições, montadas pelo k6 (exemplo do serviço de carrinho):

```js
// services/cart.service.js
export function adicionarItem(token, productId, quantity) {
  const res = enviar(ENDPOINTS.CART_ADD_ITEM, { token, body: { productId, quantity } });
  return validarResposta(res, ENDPOINTS.CART_ADD_ITEM, {
    contrato: {
      'carrinho contém o produto adicionado': (b) =>
        b.items.some((i) => i.productId === productId && i.quantity >= quantity),
    },
  });
}
```

## 10. Trechos de código

**Thresholds por endpoint** — `test/k6/config/thresholds.js`

```js
export const SLO = Object.freeze({
  duracaoMediaMaxMs: 400,
  taxaErrosAplicacaoMax: 0.01,
});

export function thresholdsDeSlo(endpoints = ENDPOINTS_DAS_JORNADAS) {
  const thresholds = {};
  for (const endpoint of endpoints) {
    thresholds[`http_req_duration{endpoint:${endpoint.tag}}`] = [`avg<=${SLO.duracaoMediaMaxMs}`];
    thresholds[`erros_aplicacao{endpoint:${endpoint.tag}}`] = [`rate<=${SLO.taxaErrosAplicacaoMax}`];
  }
  return thresholds;
}
```

**Classificação aplicação × script × transporte** — `test/k6/utils/response-validator.js`

```js
export function classificar(status, statusEsperado, conteudoValido) {
  if (status === 0) return CATEGORIA.TRANSPORTE;
  if (status >= 500) return CATEGORIA.APLICACAO;
  if (status >= 400) return CATEGORIA.SCRIPT;
  if (status !== statusEsperado) return CATEGORIA.APLICACAO;
  return conteudoValido ? CATEGORIA.OK : CATEGORIA.APLICACAO;
}
...
errosAplicacao.add(categoria === CATEGORIA.APLICACAO, tags);
errosScript.add(categoria === CATEGORIA.SCRIPT, tags);
falhasTransporte.add(categoria === CATEGORIA.TRANSPORTE, tags);
```

**Tags estáveis** — `test/k6/utils/http-client.js`

```js
tags: {
  endpoint: tagEndpoint, // ex.: products_get
  name: fase === 'setup' ? `[setup] ${rotuloDoEndpoint(endpoint)}` : rotuloDoEndpoint(endpoint), // ex.: GET /products/{id}
  fase,
},
```

**Executores** — `test/k6/config/scenarios.js`

```js
export function cenarioModeloFechado() {
  return {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: ENV.closed.rampUp, target: ENV.closed.vus }, // ramp-up
      { duration: ENV.closed.steady, target: ENV.closed.vus }, // platô
      { duration: ENV.closed.rampDown, target: 0 }, // ramp-down
    ],
    gracefulRampDown: '30s',
    exec: 'modeloFechado',
  };
}

export function cenarioModeloAberto() {
  return {
    executor: 'constant-arrival-rate',
    rate: ENV.open.rate,
    timeUnit: ENV.open.timeUnit,
    duration: ENV.open.duration,
    preAllocatedVUs: ENV.open.preAllocatedVUs,
    maxVUs: ENV.open.maxVUs,
    exec: 'modeloAberto',
  };
}
```

**Sessão por VU (sem carrinho compartilhado)** — `test/k6/utils/session.js`

```js
let sessao = null; // o módulo é instanciado por VU

export function sessaoDoComprador(dadosSetup) {
  if (sessao) return sessao; // JWT reaproveitado entre iterações
  const contaPreparada = dadosSetup.compradores[vuAtual() - 1]; // uma conta por VU, criada no setup()
  if (contaPreparada && !contaDoSetupRejeitada) {
    sessao = { ...contaPreparada, origem: 'setup' };
    return sessao;
  }
  ...
}
```

**Proteção de estoque e limpeza do carrinho** — `test/k6/scenarios/compra.journey.js`

```js
const candidatos = busca.corpo.items.filter((p) => p.stock > ENV.stockReserve);
...
const estoque = consultarEstoque(produtoId);
if (estoque.corpo.stock <= ENV.stockReserve) {
  comprasEvitadasPorEstoque.add(1);
  return false;
}
const item = adicionarItem(sessao.token, produtoId, 1); // quantidade 1
...
// Checkout falhou: o item continua no carrinho (a API não o consome).
esvaziarCarrinho(sessao.token);
```

**setup()** — `test/k6/scenarios/setup.js` (resumo)

```js
const status = verificarDisponibilidade(FASE);                       // 1. health check
const admin = autenticar(ENV.adminEmail, ENV.adminPassword, FASE);   // 2. autenticação
const me = consultarUsuarioAutenticado(admin.corpo.token, { userId: admin.corpo.user.id }, FASE);
const categorias = listarCategorias(FASE);                           // 3. massa DDT → IDs reais
for (let i = 0; i < contasCompradores; i++) {                        // 4. uma conta por VU
  const usuario = gerarUsuarioUnico(runId, 'setup');
  ...
  compradores.push({ userId: login.corpo.user.id, email: usuario.email, token: login.corpo.token });
}
sleep(ENV.pausaPosSetup);                                            // 5. esvazia a janela de 1 s da API
return { runId, iniciadoEm: new Date().toISOString(), categoriasPorNome, compradores };
```

**Causa das violações, no código da API** — `src/utils/performance.js` (inalterado)

```js
if (profile === 'gradual-latency') delay = rate <= 30 ? 50 : rate <= 60 ? 200 : rate <= 100 ? 800 : 2500;
if (profile === 'abrupt-latency') delay = rate <= 60 ? 50 : 2000;
if (profile === 'gradual-errors') { delay = 50; errorChance = rate <= 30 ? 0 : rate <= 60 ? .15 : rate <= 100 ? .30 : .80; }
if (profile === 'abrupt-errors') { delay = 50; errorChance = rate <= 10 ? 0 : .90; }
```

## 11. Dashboards do k6

Gerados pelo próprio k6 (`K6_WEB_DASHBOARD=true` + `K6_WEB_DASHBOARD_EXPORT`); as imagens são capturas do `dashboard.html` aberto no Chrome. Arquivos: `test/k6/results/20261213-210612_fechado/dashboard.html` e `test/k6/results/20261213-211104_aberto/dashboard.html`.

**Modelo fechado** — vazão (verde) subindo até ~80 req/s com o ramp-up de VUs, p95 em ~2 s no platô e o ramp-down no final:

![Dashboard do modelo fechado — visão geral](img/dashboard-fechado-visao-geral.png)

![Dashboard do modelo fechado — resumo das métricas](img/dashboard-fechado-resumo.png)

**Modelo aberto** — vazão constante desde o início (taxa de chegada fixa):

![Dashboard do modelo aberto — visão geral](img/dashboard-aberto-visao-geral.png)

![Dashboard do modelo aberto — resumo das métricas](img/dashboard-aberto-resumo.png)

Páginas completas: [`img/dashboard-fechado.png`](img/dashboard-fechado.png) e [`img/dashboard-aberto.png`](img/dashboard-aberto.png).

## 12. Conclusões

1. **Quatro endpoints violam os SLOs** nas quatro cargas principais (vazão média de 66–69 req/s, até 83 req/s por janela de 15 s), nos dois modelos e nas repetições: `POST /orders` (88,7–91,4% de erros), `GET /orders` (27,4–30,1% de erros), `GET /products` (média de 688–744 ms) e `GET /search/products` (média de 1,55–1,78 s). O enunciado pedia ao menos dois.
2. **Os outros 11 endpoints atendem com folga** (média ≤ 20 ms, 0% de erros) em todas as execuções.
3. **A causa está na lógica da API, não na infraestrutura.** Os valores medidos coincidem com as faixas de `applyProfile` (800 ms, 2.000 ms, 30%, 90%), a CPU da API ficou em ~10–12% durante a carga e o log da API confirma cada 503.
4. **Capacidade sob os SLOs:** `POST /orders` deixa de atender acima de 10 req/s globais (falhou a 22,7 req/s, passou a 5,9 req/s); `GET /orders` falha acima de 30 req/s; `GET /products` e `GET /search/products` acima de 60 req/s. Para a API inteira atender aos SLOs, a vazão global precisa ficar abaixo de ~10 req/s **em qualquer segundo** — médias baixas ainda podem esconder rajadas (rodada 1, controle).
5. **Impacto de negócio:** sob carga, só 8,6% a 11,3% das tentativas de compra viraram pedido, e a navegação passa a esperar ~2,5 s pela API por jornada.
6. **Os resultados são válidos:** 0 erros de script, 0 falhas de transporte e 0 iterações descartadas em todas as execuções; nenhuma resposta 4xx; contagens do k6 idênticas ao log da API.

Se fosse um sistema de produção, as recomendações seriam: tratar o `POST /orders` como prioridade (o fluxo de compra é o mais afetado), documentar os 503 no Swagger, oferecer `Retry-After`/retentativa com backoff no cliente e rever a estratégia das consultas de catálogo e busca (cache, paginação mais leve), repetindo estes testes após cada mudança.

## 13. Matriz de rastreabilidade

Legenda: **Comprovado** = implementado, executado e com evidência em artefato; **Comprovado com ressalva** = executado de forma parcial, ressalva descrita.

| # | Requisito do enunciado | Implementação | Execução | Evidência | Status |
|---:|---|---|---|---|---|
| 1 | Ramp-up e ramp-down com stages | `config/scenarios.js` → `cenarioModeloFechado()` | Fechado #1 e #2 | gráfico VUs 0→150→0 (seção 11); linha do tempo 4,4 → 80 → 16 req/s | Comprovado |
| 2 | Think time com `sleep` no modelo fechado | `utils/think-time.js`; `tests/carga-modelo-fechado.test.js` | Fechado #1 e #2; smoke | iteração média 10,6 s (fechado) × 1,6 s (aberto) com espera pela API semelhante | Comprovado |
| 3 | Checks de status e conteúdo | `utils/response-validator.js`; contratos em `services/*` | todas | smoke 187/187; nenhum check de conteúdo reprovado; checks de status reprovados = respostas 503 (seção 8) | Comprovado |
| 4 | Thresholds por endpoint (média ≤ 400 ms; erros ≤ 1%) | `config/thresholds.js` → `thresholdsDeSlo()` | todas | seção `THRESHOLDS` do `k6-saida.log`; `resumo.json`; seção 7 | Comprovado |
| 5 | Dados únicos para cadastro | `utils/data-generator.js` → `gerarUsuarioUnico()` | todas | 0 respostas 409; 527 + 150 cadastros no fechado #1 | Comprovado |
| 6 | Reaproveitamento de JWT e IDs | `utils/session.js`; `utils/http-client.js`; jornadas | todas | `reuso_token_jwt` = 7.676 (fechado #1); checks de posse/ID sem nenhuma falha (ex.: `orders_get: retorna o pedido solicitado` 469/469) | Comprovado |
| 7 | Variáveis de ambiente (URL, credenciais, carga) | `config/env.js` | intermediário, controle, Compose | `execucao.txt` com `OPEN_RATE`, `OPEN_DURATION`, `BASE_URL=http://api:3000` | Comprovado |
| 8 | DDT com SharedArray e JSON | `data/massa-de-dados.js`; `data/*.json` | todas | `search_products: total condiz com a massa de dados` 9.058/9.058 | Comprovado |
| 9 | `setup()` para autenticação e dados | `scenarios/setup.js` → `prepararTeste()` | todas | `[setup] runId=... compradores=150 categorias=50` no `k6-console.log`; requisições `setup_*` | Comprovado |
| 10 | Métricas customizadas Trend, Rate, Counter | `metrics/custom-metrics.js` | todas | seção `CUSTOM` do `k6-saida.log`; resumo do dashboard | Comprovado |
| 11 | Modelo fechado com `ramping-vus` | `tests/carga-modelo-fechado.test.js` | Fechado #1 e #2 | `k6-saida.log`: "modelo_fechado: Up to 150 looping VUs for 4m30s over 3 stages" | Comprovado |
| 12 | Modelo aberto com `constant-arrival-rate` | `tests/carga-modelo-aberto.test.js` | Aberto #1, #2, intermediário, controle, Compose | `k6-saida.log`: "modelo_aberto: 12.00 iterations/s for 3m0s (maxVUs: 40-200)"; 2.161 iterações; `dropped_iterations` 0 | Comprovado |
| 13 | Modularização | `config/`, `data/`, `metrics/`, `services/`, `scenarios/`, `utils/`, `tests/` | — | estrutura de pastas (README, seção 2); testes só importam módulos | Comprovado (inspeção) |
| – | Jornadas realistas conforme contratos | `scenarios/*.journey.js` | todas | 15 rotas exercitadas; checks de contrato | Comprovado |
| – | Sem compartilhamento de carrinhos | conta e JWT por VU | todas | 0 × 400 "Carrinho vazio"; `cart_get: carrinho do usuário contém o item adicionado` 5.489/5.489 e `orders_create: pedido pertence ao usuário` 469/469 | Comprovado |
| – | Sem esgotamento de estoque | `scenarios/compra.journey.js` | todas | 0 × 409 "Estoque insuficiente"; `compras_evitadas_por_estoque` = 0 | Comprovado |
| – | Sem duplicidade de cadastros | `utils/data-generator.js` | todas | 0 × 409 "E-mail já cadastrado" | Comprovado |
| – | Smoke test | `tests/smoke.test.js` | smoke CLI e Compose | código 0, 187/187 checks | Comprovado |
| – | Cenários de carga configuráveis | `config/env.js`, `config/scenarios.js` | intermediário, controle, Compose 1 min | `execucao.txt` | Comprovado |
| – | Tags estáveis por endpoint | `config/endpoints.js`, `utils/http-client.js` | todas | 20 valores distintos de `name` em 19.064 requisições | Comprovado |
| – | Monitorar `dropped_iterations` | `config/thresholds.js`; `relatorio-slo.md` | modelo aberto | `dropped_iterations ✓ 'count==0' count=0` | Comprovado |
| – | Erros da aplicação × script × transporte | `utils/response-validator.js` → `classificar()` | todas | três Rates com thresholds próprios; contagens = log da API | Comprovado |
| – | Não mascarar thresholds | SLO fixo em `config/thresholds.js` | cargas | código 99 nas cargas, sem ajuste de limite | Comprovado |
| – | Executar smoke, corrigir e depois a carga | processo da seção 3.5–3.6 | rodadas 1 e 2 | correção da pausa pós-setup e efeito medido (seção 5.5) | Comprovado |
| – | ≥ 2 endpoints violando SLO, confirmados | seções 6–7 | 2 repetições por modelo | 4 endpoints, mesmos em todas as cargas | Comprovado |
| – | Dashboard HTML nativo | `scripts/run.sh` | todas | `dashboard.html` em cada pasta; seção 11 | Comprovado |
| – | Métricas brutas, resumo JSON, logs | `scripts/run.sh` | todas | `metricas-brutas.json.gz`, `resumo.json`, `k6-saida.log`, `k6-console.log`, `api.log.gz` | Comprovado |
| – | Execução via CLI local | `scripts/run.sh` | 7 execuções da rodada 2 | pastas `20261213-*` | Comprovado |
| – | Execução via Docker Compose | `docker-compose.yml`, `Dockerfile` | smoke e aberto 1 min | pastas `20261214-*`, `docker-validacao.txt` | Comprovado com ressalva: imagens substitutas; `docker build` e imagem oficial do k6 não executados (Docker Hub bloqueado) |
| – | Documento de evidências e README | `docs/EVIDENCIAS.md`, `README.md` | — | este documento | Comprovado |

## 14. Limitações e ameaças à validade

- **Mesma máquina para k6 e API** (2 vCPUs): o gerador de carga disputa CPU com a API. A telemetria mostra que nenhum dos dois chegou perto do limite (CPU total ≤ 15% durante as cargas), e a degradação da API depende da vazão, não de hardware; mesmo assim, latências absolutas podem variar em outra máquina.
- **Sem rede real**: a comunicação foi por `localhost`. Em rede, a latência de cada requisição aumentaria alguns milissegundos, sem mudar as violações (que são de centenas de milissegundos ou de disponibilidade).
- **Comportamento probabilístico**: os 503 são sorteados (`Math.random()`); por isso as taxas variam entre execuções (até ~2 p.p. nas repetições).
- **Janela de 1 s da API**: médias por minuto escondem rajadas. O controle a ~6 req/s passou na rodada 2 e teve uma falha na rodada 1.
- **Docker Compose** executado com imagens substitutas (seção 5.6).
- **Durações**: 3 a 5 minutos por execução, suficientes para o regime estacionário desta API (sem aquecimento, cache ou crescimento de estado relevantes), mas não substituem um teste de resistência (soak).
