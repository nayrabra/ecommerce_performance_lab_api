# Relatório por endpoint — carga-modelo-aberto

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-13T20:47:20-0300 → 2026-12-13T20:49:27-0300 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **99**
- Janela com tráfego: 120 s · requisições: **2717** (+404 no setup) · vazão média: **22,6 req/s**
- Iterações: 481 · VUs ativos (máx.): 1 · VUs alocados (máx.): 40 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 75 | 18,3 | 20,6 | 21,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 75 | 0,8 | 1,2 | 2,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 75 | 18,6 | 21,3 | 23,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 200 | 1,1 | 1,7 | 5,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 185 | 0,8 | 1,2 | 2,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 200 | 0,7 | 1,1 | 8,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 206 | 0,9 | 1,3 | 5,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 150 | 51,4 | 52,3 | 53,6 | 90,00% (135) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `orders_get` | GET /orders/{id} | 15 | 1,2 | 1,9 | 2,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 150 | 51,3 | 52,0 | 56,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_get` | GET /products/{id} | 356 | 0,8 | 1,2 | 3,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 256 | 54,9 | 52,5 | 203,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 343 | 0,7 | 1,2 | 9,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 356 | 52,0 | 53,0 | 56,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `users_me` | GET /users/me | 75 | 0,6 | 1,0 | 2,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Endpoints que violam o SLO (1):** `orders_create` (erros 90,00%)

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 | 503 |
|---|---:|---:|---:|---:|
| `auth_login` | 75 | 0 | 0 | 0 |
| `auth_me` | 75 | 0 | 0 | 0 |
| `auth_register` | 0 | 75 | 0 | 0 |
| `cart_add_item` | 0 | 200 | 0 | 0 |
| `cart_clear` | 0 | 0 | 185 | 0 |
| `cart_get` | 200 | 0 | 0 | 0 |
| `categories_list` | 206 | 0 | 0 | 0 |
| `orders_create` | 0 | 15 | 0 | 135 |
| `orders_get` | 15 | 0 | 0 | 0 |
| `orders_list` | 150 | 0 | 0 | 0 |
| `products_get` | 356 | 0 | 0 | 0 |
| `products_list` | 256 | 0 | 0 | 0 |
| `products_stock` | 343 | 0 | 0 | 0 |
| `search_products` | 356 | 0 | 0 | 0 |
| `users_me` | 75 | 0 | 0 | 0 |

## Linha do tempo dos endpoints que violaram o SLO (janelas de 15 s)

| t (s) | req/s | orders_create erros |
|---:|---:|---:|
| 0 | 3,3 | 100,00% |
| 15 | 23,3 | 95,24% |
| 30 | 22,7 | 85,00% |
| 45 | 23,0 | 90,00% |
| 60 | 22,1 | 87,50% |
| 75 | 22,7 | 80,00% |
| 90 | 22,2 | 93,75% |
| 105 | 22,8 | 95,00% |
| 120 | 19,1 | 93,75% |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 50 | 60,1 | 56,5 |
| cadastro | sucesso | 75 | 38,4 | 42,4 |
| compra | falha | 135 | 158,6 | 161,8 |
| compra | sucesso | 15 | 160,5 | 165,8 |
| navegacao | sucesso | 206 | 108,6 | 109,5 |

## Métricas de negócio

- `usuarios_cadastrados`: 75
- `pedidos_criados`: 15
- `itens_adicionados_carrinho`: 200
- `reuso_token_jwt`: 1050
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 15 pedidos, média R$ 2445,42

## Recursos durante a carga (23 amostras de 5 s)

- CPU do processo da API: média 4%, máx. 6% (100% = 1 núcleo)
- Memória (RSS) da API: máx. 99 MB
- CPU total da máquina (k6 + API): média 4%, máx. 5%
- Antes da carga (setup: cadastro/login das contas, bcrypt): CPU da API até 94%

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 18,3 | não | 0,00% | não |
| `auth_me` | 0,8 | não | 0,00% | não |
| `auth_register` | 18,6 | não | 0,00% | não |
| `cart_add_item` | 1,1 | não | 0,00% | não |
| `cart_clear` | 0,8 | não | 0,00% | não |
| `cart_get` | 0,7 | não | 0,00% | não |
| `categories_list` | 0,9 | não | 0,00% | não |
| `orders_create` | 51,4 | não | 90,00% | sim |
| `orders_get` | 1,2 | não | 0,00% | não |
| `orders_list` | 51,3 | não | 0,00% | não |
| `products_get` | 0,8 | não | 0,00% | não |
| `products_list` | 54,9 | não | 0,00% | não |
| `products_stock` | 0,7 | não | 0,00% | não |
| `search_products` | 52,0 | não | 0,00% | não |
| `users_me` | 0,6 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
- `dropped_iterations`: 0 · threshold violado? não
