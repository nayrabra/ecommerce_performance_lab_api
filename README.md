# Testes de performance com Grafana k6 — E-commerce Performance Lab API

Trabalho acadêmico da pós-graduação em automação de testes. Suíte de testes de performance em **JavaScript com Grafana k6** para a API de e-commerce disponibilizada pelo professor ([tiagotaq/ecommerce_performance_lab_api](https://github.com/tiagotaq/ecommerce_performance_lab_api), commit `2aa7a15`).

- O código da API (`src/`, `tests/`, `package.json`) **não foi alterado**: lentidões e falhas são do comportamento original. A documentação original da API está preservada em [`docs/API-README-original.md`](docs/API-README-original.md).
- A suíte fica em [`test/k6`](test/k6). As evidências das execuções reais ficam em [`test/k6/results`](test/k6/results) e estão analisadas em [`docs/EVIDENCIAS.md`](docs/EVIDENCIAS.md).

## Sumário

1. [Visão geral](#1-visão-geral)
2. [Estrutura do projeto](#2-estrutura-do-projeto)
3. [Instalação](#3-instalação)
4. [Execução](#4-execução)
5. [Os 13 requisitos obrigatórios](#5-os-13-requisitos-obrigatórios)
6. [Demais exigências do enunciado](#6-demais-exigências-do-enunciado)
7. [Resultados obtidos](#7-resultados-obtidos)
8. [Achados sobre a API](#8-achados-sobre-a-api)
9. [Limitações conhecidas](#9-limitações-conhecidas)

---

## 1. Visão geral

| Item | Escolha |
|---|---|
| Ferramenta | Grafana k6 **v1.8.3** (versão usada nas execuções) |
| Testes | `smoke`, carga no **modelo fechado** (`ramping-vus`) e carga no **modelo aberto** (`constant-arrival-rate`) |
| Jornadas | cadastro + autenticação, navegação + busca, compra (carrinho + pedido) e abandono de carrinho |
| Endpoints medidos | 15 rotas, cada uma com tag estável `endpoint` (ex.: `orders_create`) |
| SLO por endpoint | duração média ≤ **400 ms** e taxa de erros da aplicação ≤ **1%** |
| Classificação de erros | aplicação (5xx / contrato violado) × script (4xx) × transporte (sem resposta HTTP) |
| Evidências por execução | dashboard HTML nativo, resumo JSON, métricas brutas, logs, relatório por endpoint |

Mix de jornadas nos testes de carga (pesos configuráveis): 15% cadastro, 40% navegação, 35% compra, 10% abandono de carrinho. No smoke as quatro jornadas rodam em sequência.

| Jornada | Passos (rotas reais da API) |
|---|---|
| Cadastro | `POST /auth/register` → `POST /auth/login` → `GET /auth/me` → `GET /users/me` |
| Navegação | `GET /categories` → `GET /products?category&minPrice&maxPrice&page&limit` → `GET /products/{id}` → `GET /search/products?q…` → `GET /products/{id}/stock` |
| Compra | `GET /search/products` → `GET /products/{id}` → `GET /products/{id}/stock` → `POST /cart/items` → `GET /cart` → `POST /orders` → `GET /orders/{id}` → `GET /orders` (se o pedido falhar: `DELETE /cart` → `GET /orders`) |
| Abandono | `GET /products?category…` → `POST /cart/items` → `GET /cart` → `DELETE /cart` |

## 2. Estrutura do projeto

```text
.
├── src/ · tests/ · package.json      API do professor (inalterada)
├── Dockerfile · .dockerignore        imagem da API para o Docker Compose
├── docker-compose.yml                API + k6 + relatório em containers
├── docs/
│   ├── EVIDENCIAS.md                 documento de evidências (resultados reais)
│   ├── exemplos-requisicoes.md       requisições/respostas reais capturadas
│   ├── API-README-original.md        README original da API
│   └── img/                          capturas dos dashboards do k6
└── test/k6/
    ├── config/
    │   ├── env.js                    variáveis de ambiente (URL, credenciais, carga)
    │   ├── endpoints.js              catálogo de rotas e tags estáveis
    │   ├── thresholds.js             SLOs por endpoint + guardas de validade
    │   ├── scenarios.js              executores: smoke, ramping-vus, constant-arrival-rate
    │   └── options.js                montagem das options do k6
    ├── data/
    │   ├── massa-de-dados.js         SharedArray (DDT)
    │   ├── termos-busca.json         17 buscas (termo, categoria, preço)
    │   ├── filtros-catalogo.json     12 filtros de catálogo
    │   └── clientes.json             20 nomes para cadastro
    ├── metrics/custom-metrics.js     Trend, Rate e Counter customizados
    ├── services/                     uma função por rota (request + checks de contrato)
    │   ├── auth.service.js · catalog.service.js · search.service.js
    │   └── cart.service.js · orders.service.js · health.service.js
    ├── scenarios/                    jornadas de usuário, mix e setup()
    │   ├── cadastro.journey.js · navegacao.journey.js
    │   ├── compra.journey.js · abandono-carrinho.journey.js
    │   └── mix.js · contexto.js · setup.js
    ├── utils/                        cliente HTTP, validação/classificação, sessão,
    │   └── …                         think time, gerador de dados, log, aleatoriedade
    ├── tests/
    │   ├── smoke.test.js
    │   ├── carga-modelo-fechado.test.js
    │   └── carga-modelo-aberto.test.js
    ├── scripts/
    │   ├── run.sh                    executa um teste e salva todas as evidências
    │   └── relatorio-slo.mjs         relatório por endpoint a partir das métricas brutas
    └── results/                      uma pasta por execução (+ rodada-1-…/ como histórico)
```

A suíte não depende de bibliotecas remotas (`jslib`): tudo roda offline, só com o k6.

## 3. Instalação

### 3.1 API

Requisito: Node.js 18 ou superior (as execuções usaram Node 22).

```bash
git clone <este repositório>
cd ecommerce_performance_lab_api
npm ci          # ou npm install
npm start       # API em http://localhost:3000 (Swagger em /api-docs)
```

Teste rápido: `curl http://localhost:3000/status` deve responder `{"status":"ok",...}`.

### 3.2 k6

Use a versão **1.8.3**, a mesma das execuções (outras versões 1.x devem funcionar, mas não foram testadas). Guia oficial: <https://grafana.com/docs/k6/latest/set-up/install-k6/>.

| Sistema | Comando |
|---|---|
| Windows | `winget install k6 --source winget` ou `choco install k6` |
| macOS | `brew install k6` |
| Linux | pacote `.deb`/`.rpm` do repositório da Grafana ou o binário em <https://github.com/grafana/k6/releases> |
| Docker | `grafana/k6:1.8.3` (já configurado no `docker-compose.yml`) |

Confira com `k6 version`. Node.js também é usado (opcionalmente) para o relatório por endpoint (`scripts/relatorio-slo.mjs`).

## 4. Execução

### 4.1 Ordem recomendada

1. **Smoke** — valida o script com 1 VU. Deve terminar com **código 0** (todos os thresholds aprovados).
2. **Carga, modelo fechado** — ~5 min (1 min de ramp-up, 3 min de platô com 150 VUs, 30 s de ramp-down).
3. **Carga, modelo aberto** — ~3 min a 12 jornadas/s.

Para medir sempre a partir do mesmo estado, reinicie a API antes de cada teste de carga (a API guarda tudo em memória: usuários, carrinhos, pedidos e estoque).

### 4.2 CLI local — Linux, macOS, WSL ou Git Bash

Com a API rodando em outro terminal (`npm start`), na raiz do projeto:

```bash
test/k6/scripts/run.sh smoke
test/k6/scripts/run.sh fechado
test/k6/scripts/run.sh aberto
```

Ou deixe o próprio script subir uma API limpa para o teste e derrubá-la ao final (também grava `api.log.gz` e `recursos.csv` com CPU/memória):

```bash
INICIAR_API=1 test/k6/scripts/run.sh fechado
```

Mudando a intensidade (variáveis de ambiente ou `-e` repassado ao k6):

```bash
CLOSED_VUS=80 STEADY=2m test/k6/scripts/run.sh fechado
test/k6/scripts/run.sh aberto -e OPEN_RATE=20 -e OPEN_DURATION=5m
```

### 4.3 Windows (PowerShell), sem o script

O `run.sh` precisa de um shell POSIX. No PowerShell, rode o k6 diretamente, a partir da raiz do projeto e com a API no ar:

```powershell
New-Item -ItemType Directory -Force test\k6\results\manual | Out-Null
$env:K6_WEB_DASHBOARD = "true"
$env:K6_WEB_DASHBOARD_EXPORT = "test/k6/results/manual/dashboard.html"
k6 run `
  --summary-export test/k6/results/manual/resumo.json `
  --out json=test/k6/results/manual/metricas-brutas.json.gz `
  --console-output test/k6/results/manual/k6-console.log `
  test/k6/tests/smoke.test.js
node test/k6/scripts/relatorio-slo.mjs test/k6/results/manual
```

Troque `smoke.test.js` por `carga-modelo-fechado.test.js` ou `carga-modelo-aberto.test.js` (use uma pasta por execução). Variáveis: `$env:CLOSED_VUS = "80"` ou `k6 run -e CLOSED_VUS=80 ...`.

### 4.4 Docker Compose

Não precisa de Node nem de k6 instalados.

```bash
docker compose up -d --build api                 # API em http://localhost:3000
docker compose run --rm k6 smoke                 # smoke
docker compose up -d --force-recreate api        # API limpa antes de cada carga
docker compose run --rm k6 fechado               # modelo fechado
docker compose up -d --force-recreate api
docker compose run --rm k6 aberto                # modelo aberto
docker compose run --rm relatorio results/<pasta-da-execucao>   # relatório por endpoint
docker compose --profile testes down
```

- Intensidade/credenciais: `docker compose run --rm -e CLOSED_VUS=80 -e STEADY=2m k6 fechado`.
- Dashboard ao vivo em <http://localhost:5665>: acrescente `--service-ports` ao `docker compose run`.
- As evidências aparecem em `test/k6/results/` na sua máquina. Dentro do container o relógio é UTC, então o nome da pasta usa horário UTC.

### 4.5 Variáveis de ambiente

| Variável | Padrão | Uso |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | URL da API (no Compose: `http://api:3000`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@ecommerce.local` / `123456` | usuário de demonstração autenticado no `setup()` |
| `USER_PASSWORD` | `Senha@123` | senha dos usuários gerados (mín. 6 caracteres) |
| `EMAIL_DOMAIN` | `k6.perf.test` | domínio dos e-mails gerados |
| `SMOKE_VUS` / `SMOKE_ITERATIONS` | `1` / `2` | intensidade do smoke |
| `SMOKE_THINK_TIME_MIN` / `_MAX` | `0.5` / `1` | think time do smoke (s) |
| `CLOSED_VUS` | `150` | VUs no platô do modelo fechado |
| `RAMP_UP` / `STEADY` / `RAMP_DOWN` | `1m` / `3m` / `30s` | duração dos stages |
| `THINK_TIME_MIN` / `THINK_TIME_MAX` | `1` / `3` | think time do modelo fechado (s) |
| `OPEN_RATE` / `OPEN_TIME_UNIT` | `12` / `1s` | taxa de chegada do modelo aberto |
| `OPEN_DURATION` | `3m` | duração do modelo aberto |
| `OPEN_PREALLOCATED_VUS` / `OPEN_MAX_VUS` | `40` / `200` | VUs do modelo aberto |
| `MIX_CADASTRO` / `MIX_NAVEGACAO` / `MIX_COMPRA` / `MIX_ABANDONO` | `15` / `40` / `35` / `10` | pesos das jornadas |
| `STOCK_RESERVE` | `10` | só compra produtos com estoque acima deste valor |
| `PAUSA_POS_SETUP` | `2` | pausa (s) entre o `setup()` e a carga |
| `HTTP_TIMEOUT` | `30s` | timeout de cada requisição |
| `INICIAR_API` | `0` | só no `run.sh`: `1` sobe uma API limpa para o teste |

Os SLOs (400 ms e 1%) **não** são configuráveis por variável: mudar o limite para o teste passar seria mascarar o resultado.

### 4.6 O que é gerado em cada execução

Cada execução cria `test/k6/results/<AAAAMMDD-HHMMSS>_<teste>/`:

| Arquivo | Conteúdo |
|---|---|
| `dashboard.html` | web dashboard nativo do k6 (`K6_WEB_DASHBOARD=true` + `K6_WEB_DASHBOARD_EXPORT`); abre offline no navegador |
| `resumo.json` | resumo de fim de teste (`--summary-export`); em cada threshold, `true` = violado |
| `metricas-brutas.json.gz` | todas as amostras de todas as métricas (`--out json`) |
| `k6-saida.log` | saída completa do k6, com a seção `THRESHOLDS` (✓/✗ e o valor medido) |
| `k6-console.log` | logs do script: linha do `setup()` e falhas amostradas (1ª, 10ª, 100ª… por VU) |
| `execucao.txt` | início/fim, versão do k6, variáveis usadas (sem senhas), código de saída |
| `relatorio-slo.md` | tabela por endpoint × SLO, status HTTP, linha do tempo, jornadas, conferência com o `resumo.json` |
| `api.log.gz`, `recursos.csv` | log da API e CPU/memória a cada 5 s (com `INICIAR_API=1`) |

### 4.7 Quando os thresholds falham (código 99)

Nos testes de carga **é esperado** que o k6 termine com:

```text
level=error msg="thresholds on metrics '...' have been crossed"
```

e **código de saída 99**. Isso não é erro de execução: significa que endpoints violaram o SLO por problemas reais da API (ver seção 7). Todos os artefatos são gerados mesmo assim e o `run.sh` informa `Resultado: thresholds VIOLADOS (código 99)`. Para o teste ser considerado **válido**, confira no `k6-saida.log`:

- `erros_script ✓ 'rate==0'` — o script não provocou nenhum 4xx;
- `falhas_transporte ✓ 'rate<=0.01'` — a rede/conexão não interferiu;
- `dropped_iterations ✓ 'count==0'` (modelo aberto) — a taxa configurada foi realmente injetada.

Outros códigos: `108` = o `setup()` abortou (API fora do ar, credenciais erradas ou massa inconsistente; veja `k6-console.log`); `0` = todos os thresholds aprovados (esperado no smoke). Em pipelines que não devem parar com 99, use `run.sh fechado || [ $? -eq 99 ]`.

---

## 5. Os 13 requisitos obrigatórios

Os caminhos abaixo são relativos a `test/k6/`. As linhas indicam onde está o trecho principal.

### Requisito 1 — Ramp-up e ramp-down com stages

O modelo fechado usa `ramping-vus` com três stages: sobe de 0 até `CLOSED_VUS` (ramp-up), mantém (platô) e volta a 0 (ramp-down), com `gracefulRampDown` de 30 s para as iterações em andamento terminarem.

- `config/scenarios.js` → `cenarioModeloFechado()` (linhas 23–35)

```js
executor: 'ramping-vus',
startVUs: 0,
stages: [
  { duration: ENV.closed.rampUp, target: ENV.closed.vus }, // ramp-up
  { duration: ENV.closed.steady, target: ENV.closed.vus }, // platô
  { duration: ENV.closed.rampDown, target: 0 }, // ramp-down
],
gracefulRampDown: '30s',
```

Evidência: gráfico **VUs** do dashboard (0 → 150 → 0) e as primeiras/últimas linhas da linha do tempo do `relatorio-slo.md` do modelo fechado.

### Requisito 2 — Think time com `sleep` no modelo fechado

`criarThinkTime()` devolve uma função que chama `sleep()` com duração aleatória entre mínimo e máximo. As jornadas chamam `ctx.pensar()` entre um passo e outro. O modelo fechado liga o think time (1–3 s); o modelo aberto desliga, porque lá o ritmo é dado pela taxa de chegada.

- `utils/think-time.js` → `criarThinkTime()` (linhas 12–15)
- `tests/carga-modelo-fechado.test.js` → `modeloFechado()` (linha 32): `thinkTime: true, min: ENV.thinkTimeMin, max: ENV.thinkTimeMax`
- `tests/carga-modelo-aberto.test.js` → `modeloAberto()` (linha 35): `thinkTime: false`
- chamadas `ctx.pensar()` em `scenarios/*.journey.js`

```js
export function criarThinkTime({ habilitado, min, max }) {
  if (!habilitado) return () => {};
  return () => sleep(min + Math.random() * (max - min));
}
```

Evidência: `iteration_duration` médio de **10,6 s** no modelo fechado (quase todo think time) contra **1,6 s** no aberto, com tempo de espera pela API (`duracao_jornada`) parecido nos dois (1,7 s e 1,6 s) — execuções `20261213-210612_fechado` e `20261213-211104_aberto`.

### Requisito 3 — Checks de status HTTP e de conteúdo

Toda resposta passa por `validarResposta()`: um check do status de sucesso do endpoint e, se o status bateu, checks do contrato definidos em cada serviço (IDs, dono do recurso, filtros respeitados, totais).

- `utils/response-validator.js` → `validarResposta()` (linhas 54–101)
- contratos por rota em `services/*.service.js` — ex.: `services/orders.service.js` → `criarPedido()` (linhas 8–20)

```js
// services/orders.service.js
contrato: {
  'retorna o id do pedido': (b) => Number.isInteger(b.id),
  'pedido pertence ao usuário': (b) => b.userId === userId,
  'pedido contém o produto do carrinho': (b) => b.items.some((i) => i.productId === productId),
  'status inicial PENDING': (b) => b.status === 'PENDING',
  'total confere com os itens': (b) =>
    Math.abs(b.total - b.items.reduce((soma, i) => soma + i.quantity * i.unitPrice, 0)) < 0.01,
},
```

Evidência: no smoke, `checks ✓ 'rate==1' rate=100.00%` (187/187); em toda a rodada 2 nenhum check de conteúdo falhou, e os checks de status reprovados são exatamente as respostas 503 (seção 8 de `docs/EVIDENCIAS.md`).

### Requisito 4 — Thresholds por endpoint (média ≤ 400 ms e erros da aplicação ≤ 1%)

`thresholdsDeSlo()` gera dois thresholds para **cada um dos 15 endpoints** das jornadas, filtrando pela tag estável `endpoint`.

- `config/thresholds.js` → `SLO` e `thresholdsDeSlo()` (linhas 15–27)
- `config/options.js` → `montarOptions()` (aplica em todos os testes)

```js
thresholds[`http_req_duration{endpoint:${endpoint.tag}}`] = [`avg<=${SLO.duracaoMediaMaxMs}`];
thresholds[`erros_aplicacao{endpoint:${endpoint.tag}}`] = [`rate<=${SLO.taxaErrosAplicacaoMax}`];
```

Evidência: seção `█ THRESHOLDS` do `k6-saida.log` de cada execução e os campos `thresholds` do `resumo.json`.

### Requisito 5 — Geração dinâmica de dados únicos para cadastro

O e-mail combina o `runId` da execução (criado no `setup()`), a origem, o ID do VU no teste, um contador do VU e um sufixo aleatório. O nome vem da massa `clientes.json`.

- `utils/data-generator.js` → `gerarUsuarioUnico()` (linhas 23–32)

```js
const identificador = `${runId}.${origem}.vu${vuAtual()}.${sequencia}.${tokenAleatorio(4)}`;
// e-mail real gerado no setup da execução 20261213-210612_fechado:
// k6.mxmiidknzwd.setup.vu0.1.i100@k6.perf.test
```

Evidência: em todas as execuções `POST /auth/register` só retornou 201 (nenhum 409 "E-mail já cadastrado") e `erros_script` ficou em 0%.

### Requisito 6 — Reaproveitamento de tokens JWT e IDs

- **JWT**: o `setup()` cadastra e autentica uma conta por VU; cada VU guarda o token em `sessaoDoComprador()` e o usa em todas as iterações, sem novo login. Na jornada de cadastro, o token do login é usado em `/auth/me` e `/users/me`. Cada requisição autenticada incrementa o Counter `reuso_token_jwt`.
- **IDs**: o ID da categoria vem de `GET /categories`; o ID do produto vem da busca/listagem e segue para detalhe, estoque, carrinho e pedido; o ID do pedido vem do `POST /orders` e é usado em `GET /orders/{id}`; o `userId` do login valida a posse de carrinho e pedidos.

- `utils/session.js` → `sessaoDoComprador()` (linhas 22–39)
- `utils/http-client.js` → `enviar()` (linhas 32–60)
- `scenarios/compra.journey.js` (linhas 50–92) e `scenarios/navegacao.journey.js`

```js
// scenarios/compra.journey.js
const produtoId = escolher(candidatos).id;          // ID vindo da busca
const item = adicionarItem(sessao.token, produtoId, 1); // JWT reaproveitado
...
const consulta = consultarPedido(sessao.token, pedido.corpo.id, sessao.userId); // ID do pedido criado
```

Evidência: na execução `20261213-210612_fechado`, o Counter `reuso_token_jwt` registrou 7.676 requisições autenticadas feitas com tokens de apenas 677 logins (150 no setup + 527 na jornada de cadastro); os checks de posse e ID (`orders_get: retorna o pedido solicitado`, `cart_get: carrinho do usuário contém o item adicionado`) não tiveram nenhuma falha em toda a rodada.

### Requisito 7 — Variáveis de ambiente para URL, credenciais e intensidade

Todas as configurações externas passam por `config/env.js`, com padrões e validação no init (configuração inválida aborta antes da carga). Tabela completa na seção 4.5.

- `config/env.js` → `ENV` (linhas 25–84) e validações (linhas 86–101)

```js
baseUrl: texto('BASE_URL', 'http://localhost:3000').replace(/\/+$/, ''),
adminEmail: texto('ADMIN_EMAIL', 'admin@ecommerce.local'),
adminPassword: texto('ADMIN_PASSWORD', '123456'),
userPassword: texto('USER_PASSWORD', 'Senha@123'),
closed: Object.freeze({ vus: inteiro('CLOSED_VUS', 150), rampUp: texto('RAMP_UP', '1m'), ... }),
open: Object.freeze({ rate: inteiro('OPEN_RATE', 12), ... }),
```

Evidência: `execucao.txt` das execuções com `OPEN_RATE=4`/`OPEN_RATE=1` e da execução via Compose (`BASE_URL=http://api:3000`, `-e OPEN_DURATION=1m`).

### Requisito 8 — Data Driven Testing com SharedArray e JSON externo

Três arquivos JSON são carregados uma única vez e compartilhados entre os VUs. Os valores foram conferidos contra o seed da API.

- `data/massa-de-dados.js` → `carregar()` (linhas 16–24)
- `data/termos-busca.json`, `data/filtros-catalogo.json`, `data/clientes.json`
- uso: `scenarios/navegacao.journey.js`, `scenarios/compra.journey.js`, `scenarios/abandono-carrinho.journey.js`, `utils/data-generator.js`

```js
function carregar(nome, arquivo) {
  return new SharedArray(nome, () => {
    const itens = JSON.parse(open(arquivo));
    ...
  });
}
export const termosBusca = carregar('termos-busca', './termos-busca.json');
```

Evidência: check `search_products: total condiz com a massa de dados` aprovado em todas as respostas 200 e o `setup()` validando as categorias da massa contra `GET /categories`.

### Requisito 9 — `setup()` para autenticação e preparação dos dados

`prepararTeste()` roda uma vez: health check; login do usuário de demonstração (credenciais por variável) validado em `/auth/me`; resolução das categorias da massa DDT para IDs reais; criação de uma conta de comprador por VU (cadastro + login) e pausa de 2 s antes da carga. Falhas abortam o teste (`exec.test.abort`). As requisições do setup recebem tags `setup_*` e ficam fora dos SLOs.

- `scenarios/setup.js` → `prepararTeste()` (linhas 36–90)
- `tests/*.test.js` → `export function setup()`

```js
export function setup() {
  return prepararTeste({ contasCompradores: maximoDeVUs(scenarios) });
}
```

Evidência: linha `[setup] runId=... compradores=150 categorias=50` no `k6-console.log` e as requisições `setup_*` no relatório.

### Requisito 10 — Métricas customizadas (Trend, Rate e Counter)

- `metrics/custom-metrics.js` (linhas 14–33)

| Tipo | Métrica | Significado |
|---|---|---|
| Rate | `erros_aplicacao` | 5xx, status inesperado ou conteúdo fora do contrato (tag `endpoint`) |
| Rate | `erros_script` | 4xx: a API rejeitou o que o script enviou |
| Rate | `falhas_transporte` | sem resposta HTTP (timeout, conexão recusada/resetada) |
| Trend | `duracao_jornada` | soma dos tempos de resposta da jornada, sem think time (tags `jornada`, `resultado`) |
| Trend | `valor_pedido` | valor (R$) de cada pedido criado |
| Counter | `usuarios_cadastrados`, `pedidos_criados`, `itens_adicionados_carrinho` | volume de negócio |
| Counter | `reuso_token_jwt` | requisições autenticadas com JWT já obtido |
| Counter | `compras_evitadas_por_estoque` | compras não iniciadas por proteção de estoque |

Evidência: seção `CUSTOM` do `k6-saida.log` e o resumo do `dashboard.html`.

### Requisito 11 — Modelo fechado com `ramping-vus`

- `tests/carga-modelo-fechado.test.js` (cenário `modelo_fechado`, função `modeloFechado`)
- `config/scenarios.js` → `cenarioModeloFechado()` (linhas 23–35)

Número fixo de usuários; cada VU só envia o próximo passo depois da resposta anterior e do think time. Se a API fica lenta, a vazão cai junto.

### Requisito 12 — Modelo aberto com `constant-arrival-rate`

- `tests/carga-modelo-aberto.test.js` (cenário `modelo_aberto`, função `modeloAberto`)
- `config/scenarios.js` → `cenarioModeloAberto()` (linhas 37–47)
- `config/thresholds.js` → `THRESHOLD_DROPPED_ITERATIONS` (`dropped_iterations: ['count==0']`)

```js
executor: 'constant-arrival-rate',
rate: ENV.open.rate,
timeUnit: ENV.open.timeUnit,
duration: ENV.open.duration,
preAllocatedVUs: ENV.open.preAllocatedVUs,
maxVUs: ENV.open.maxVUs,
```

Novas jornadas chegam a uma taxa fixa, independentemente da velocidade da API; se faltarem VUs, o k6 descarta iterações e o threshold de `dropped_iterations` acusa.

### Requisito 13 — Modularização

| Camada | Pasta | Responsabilidade |
|---|---|---|
| Configurações | `config/` | ambiente, endpoints/tags, SLOs, executores, options |
| Massa de dados | `data/` | JSON + SharedArray |
| Métricas | `metrics/` | métricas customizadas |
| Serviços | `services/` | uma função por rota, com o contrato daquela rota |
| Cenários | `scenarios/` | jornadas, mix, contexto e `setup()` |
| Utilitários | `utils/` | cliente HTTP, validação/classificação, sessão, think time, gerador, log |
| Testes | `tests/` | pontos de entrada (`k6 run`) — só juntam as peças |

Os serviços nunca chamam `k6/http` diretamente (só via `utils/http-client.js`), e os testes não contêm lógica de requisição. Para incluir uma rota nova: um item em `config/endpoints.js`, uma função em `services/` e o uso em uma jornada; o threshold passa a existir automaticamente se a rota entrar em `ENDPOINTS_DAS_JORNADAS`.

---

## 6. Demais exigências do enunciado

| Exigência | Como foi atendida | Onde |
|---|---|---|
| Jornadas realistas conforme contratos reais | 4 jornadas montadas a partir de `src/app.js` e do Swagger; contratos validados por checks | `scenarios/*.journey.js`, `services/*.service.js` |
| Evitar compartilhamento de carrinhos | uma conta (e um JWT) por VU, criada no `setup()`; o módulo de sessão é instanciado por VU | `scenarios/setup.js`, `utils/session.js` |
| Evitar esgotamento de estoque pelo teste | produto sorteado entre resultados de página aleatória (compras espalhadas pelo catálogo), quantidade 1, estoque conferido duas vezes (busca e `/stock`) com reserva mínima `STOCK_RESERVE`; carrinho esvaziado se o checkout falhar | `scenarios/compra.journey.js` |
| Evitar duplicidade de cadastros | e-mail com `runId` + VU + sequência + sufixo aleatório | `utils/data-generator.js` |
| Smoke test | 1 VU × 2 iterações, todas as jornadas, `checks rate==1` | `tests/smoke.test.js` |
| Cenários de carga configuráveis | stages, VUs, taxa, duração, think time e mix por variável | `config/env.js`, `config/scenarios.js` |
| Tags estáveis por endpoint | `endpoint` (ex.: `products_get`) e `name` (ex.: `GET /products/{id}`) independentes do ID na URL | `config/endpoints.js`, `utils/http-client.js` |
| Monitorar `dropped_iterations` | threshold `count==0` no modelo aberto + contagem no relatório | `config/thresholds.js`, `scripts/relatorio-slo.mjs` |
| Erros da aplicação × do script × transporte | três Rates exclusivas, cada uma com threshold próprio | `utils/response-validator.js` → `classificar()` |
| Não mascarar thresholds | SLOs fixos no código, sem variável para relaxar | `config/thresholds.js` |
| Dashboard HTML nativo | `K6_WEB_DASHBOARD=true` e `K6_WEB_DASHBOARD_EXPORT` | `scripts/run.sh` |
| Métricas brutas, resumo JSON, logs | `--out json`, `--summary-export`, `--console-output`, `tee` | `scripts/run.sh` |
| Docker Compose e CLI local | serviços `api`, `k6`, `relatorio`; `run.sh` para CLI | `docker-compose.yml`, `Dockerfile`, `scripts/run.sh` |
| Documento de evidências | metodologia, ambiente, resultados reais, trechos, conclusões e matriz de rastreabilidade | `docs/EVIDENCIAS.md` |

## 7. Resultados obtidos

Resumo das execuções oficiais (rodada 2, API reiniciada antes de cada uma). Análise completa, metodologia, gráficos e matriz de rastreabilidade em [`docs/EVIDENCIAS.md`](docs/EVIDENCIAS.md).

| Execução | Pasta (`test/k6/results/`) | Vazão média | Código k6 | Resultado |
|---|---|---:|:---:|---|
| Smoke (CLI) | `20261213-210538_smoke` | 1,4 req/s | 0 | 15 endpoints dentro do SLO; 187/187 checks |
| Fechado #1 (150 VUs) | `20261213-210612_fechado` | 66,4 req/s (platô ~80) | 99 | 4 endpoints violam o SLO |
| Aberto #1 (12 jornadas/s) | `20261213-211104_aberto` | 68,5 req/s | 99 | 4 endpoints violam o SLO; 0 iterações descartadas |
| Fechado #2 (repetição) | `20261213-211418_fechado` | 66,6 req/s | 99 | mesmos 4 endpoints |
| Aberto #2 (repetição) | `20261213-211909_aberto` | 68,3 req/s | 99 | mesmos 4 endpoints |
| Aberto intermediário (4 jornadas/s) | `20261213-212222_aberto` | 22,7 req/s | 99 | só `POST /orders` viola |
| Aberto controle (1 jornada/s) | `20261213-212432_aberto` | 5,9 req/s | 0 | todos dentro do SLO |
| Smoke (Docker Compose) | `20261214-002649_smoke` | 1,3 req/s | 0 | 187/187 checks |
| Aberto 1 min (Docker Compose) | `20261214-002738_aberto` | 67,3 req/s | 99 | mesmos 4 endpoints |

Endpoints que violam o SLO (execuções principais):

| Endpoint | SLO violado | Modelo fechado | Modelo aberto | Causa no código da API |
|---|---|---:|---:|---|
| `POST /orders` | erros ≤ 1% | **88,70%** de 503 | **91,41%** de 503 | `abrupt-errors`: 90% acima de 10 req/s |
| `GET /orders` | erros ≤ 1% | **27,41%** de 503 | **28,01%** de 503 | `gradual-errors`: 30% entre 61 e 100 req/s |
| `GET /products` | média ≤ 400 ms | **743,8 ms** | **688,0 ms** | `gradual-latency`: 800 ms entre 61 e 100 req/s |
| `GET /search/products` | média ≤ 400 ms | **1.777,5 ms** | **1.579,9 ms** | `abrupt-latency`: 2.000 ms acima de 60 req/s |

Os outros 11 endpoints ficaram com média ≤ 20 ms e 0% de erros em todas as execuções. Em todas elas: `erros_script` = 0%, `falhas_transporte` = 0%, `dropped_iterations` = 0, nenhuma resposta 4xx, nenhum check de conteúdo reprovado, e o número de 503 medido pelo k6 é idêntico ao registrado no log da API. A CPU da API ficou em ~10–12% de um núcleo durante as cargas: a degradação é da lógica da aplicação, não de falta de recurso.

A rodada 1 (`test/k6/results/rodada-1-antes-da-pausa-pos-setup/`) chegou aos mesmos quatro endpoints e revelou um efeito do próprio script — a rajada de cadastros do `setup()` contaminava a janela de 1 s usada pela API. A correção (pausa de 2 s após o setup) e o efeito medido estão descritos nas seções 3.6 e 5.5 das evidências.

## 8. Achados sobre a API

Encontrados na análise do código e confirmados nas execuções (nenhum foi corrigido, por exigência do trabalho):

1. **Degradação intencional por vazão** (`src/utils/performance.js`, função `applyProfile`): a API conta as requisições de **todas** as rotas na última janela de 1 s e escolhe latência/erro por faixa. `GET /products`: 50 → 200 → 800 → 2500 ms (limites 30/60/100 req/s). `GET /search/products`: 50 → 2000 ms acima de 60 req/s. `GET /orders`: 0 → 15% → 30% → 80% de 503. `POST /orders`: 0 → 90% de 503 acima de **10 req/s**.
2. **Swagger incompleto**: não documenta as respostas 503 de `GET/POST /orders`, nem o 400 "Carrinho vazio" de `POST /orders`; declara 400 para `/auth/login`, mas o código responde 401.
3. **Exemplo do README original sem resultado**: `GET /search/products?q=notebook&category=Computers...` retorna 0 itens — no seed, notebooks estão nas categorias `Electronics*`. Por isso a massa DDT foi conferida contra o seed.
4. **Teste Jest da própria API instável**: `npm test` falhou em "adiciona item ao carrinho, cria pedido e atualiza estoque" (esperado 201, recebido 503), porque a suíte Jest dispara mais de 10 req/s e cai no perfil de erros do `POST /orders`.

## 9. Limitações conhecidas

- k6 e API rodaram na **mesma máquina** (2 vCPUs, 8 GB). A CPU medida durante a carga ficou baixa (ver evidências), mas em outra máquina os números absolutos podem variar; os limites de degradação dependem de vazão, não de hardware.
- A API mede vazão em janela de 1 s; médias por minuto escondem rajadas. Por isso o modelo aberto sem think time pode gerar falhas mesmo com vazão média baixa (ver controle a 1 jornada/s nas evidências).
- **Docker Compose**: neste ambiente o Docker Hub estava bloqueado. O `docker-compose.yml` foi validado com `docker compose config` e executado com imagens substitutas locais de mesmo nome (mesmo k6 v1.8.3 e mesmo código da API sobre Node 22). O `docker build` com `node:22-alpine` e a imagem oficial `grafana/k6:1.8.3` **não** puderam ser executados aqui. Detalhes em `docs/EVIDENCIAS.md`.
