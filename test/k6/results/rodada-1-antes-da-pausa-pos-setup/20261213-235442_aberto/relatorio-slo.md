# Relatório por endpoint — carga-modelo-aberto

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-13T23:54:42+0000 → 2026-12-13T23:55:52+0000 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **99**
- Janela com tráfego: 63 s · requisições: **4274** (+404 no setup) · vazão média: **68,3 req/s**
- Iterações: 721 · VUs ativos (máx.): 27 · VUs alocados (máx.): 40 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 88 | 17,9 | 19,4 | 21,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 88 | 0,9 | 2,2 | 3,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 88 | 18,4 | 20,4 | 22,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 347 | 1,1 | 1,6 | 20,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 326 | 0,7 | 1,1 | 3,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 347 | 0,7 | 1,1 | 8,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 286 | 0,8 | 1,4 | 4,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 280 | 51,4 | 52,5 | 66,5 | 92,50% (259) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `orders_get` | GET /orders/{id} | 21 | 0,9 | 1,3 | 3,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 280 | 52,1 | 61,4 | 67,2 | 26,79% (75) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `products_get` | GET /products/{id} | 566 | 1,0 | 1,8 | 19,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 353 | 715,6 | 802,4 | 2501,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 550 | 1,0 | 2,1 | 19,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 566 | 1695,6 | 2003,3 | 2020,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `users_me` | GET /users/me | 88 | 0,7 | 1,4 | 3,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Endpoints que violam o SLO (4):** `orders_create` (erros 92,50%); `orders_list` (erros 26,79%); `products_list` (média 715,6 ms); `search_products` (média 1695,6 ms)

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 | 503 |
|---|---:|---:|---:|---:|
| `auth_login` | 88 | 0 | 0 | 0 |
| `auth_me` | 88 | 0 | 0 | 0 |
| `auth_register` | 0 | 88 | 0 | 0 |
| `cart_add_item` | 0 | 347 | 0 | 0 |
| `cart_clear` | 0 | 0 | 326 | 0 |
| `cart_get` | 347 | 0 | 0 | 0 |
| `categories_list` | 286 | 0 | 0 | 0 |
| `orders_create` | 0 | 21 | 0 | 259 |
| `orders_get` | 21 | 0 | 0 | 0 |
| `orders_list` | 205 | 0 | 0 | 75 |
| `products_get` | 566 | 0 | 0 | 0 |
| `products_list` | 353 | 0 | 0 | 0 |
| `products_stock` | 550 | 0 | 0 | 0 |
| `search_products` | 566 | 0 | 0 | 0 |
| `users_me` | 88 | 0 | 0 | 0 |

## Linha do tempo dos endpoints que violaram o SLO (janelas de 15 s)

| t (s) | req/s | orders_create erros | orders_list erros | products_list média (ms) | search_products média (ms) |
|---:|---:|---:|---:|---:|---:|
| 0 | 38,9 | 94,12% | 23,53% | 541 | 1057 |
| 15 | 71,9 | 94,37% | 26,76% | 707 | 1735 |
| 30 | 69,5 | 87,69% | 24,62% | 770 | 1695 |
| 45 | 72,7 | 94,94% | 29,11% | 747 | 1827 |
| 60 | 32,0 | 90,32% | 29,03% | 785 | 1946 |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 67 | 678,5 | 805,9 |
| cadastro | sucesso | 88 | 37,9 | 42,1 |
| compra | falha | 264 | 1793,3 | 2139,9 |
| compra | sucesso | 16 | 1628,1 | 2148,0 |
| navegacao | sucesso | 286 | 2442,6 | 2807,6 |

## Métricas de negócio

- `usuarios_cadastrados`: 88
- `pedidos_criados`: 21
- `itens_adicionados_carrinho`: 347
- `reuso_token_jwt`: 1777
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 21 pedidos, média R$ 2787,64

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 17,9 | não | 0,00% | não |
| `auth_me` | 0,9 | não | 0,00% | não |
| `auth_register` | 18,4 | não | 0,00% | não |
| `cart_add_item` | 1,1 | não | 0,00% | não |
| `cart_clear` | 0,7 | não | 0,00% | não |
| `cart_get` | 0,7 | não | 0,00% | não |
| `categories_list` | 0,8 | não | 0,00% | não |
| `orders_create` | 51,4 | não | 92,50% | sim |
| `orders_get` | 0,9 | não | 0,00% | não |
| `orders_list` | 52,1 | não | 26,79% | sim |
| `products_get` | 1,0 | não | 0,00% | não |
| `products_list` | 715,6 | sim | 0,00% | não |
| `products_stock` | 1,0 | não | 0,00% | não |
| `search_products` | 1695,6 | sim | 0,00% | não |
| `users_me` | 0,7 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
- `dropped_iterations`: 0 · threshold violado? não
