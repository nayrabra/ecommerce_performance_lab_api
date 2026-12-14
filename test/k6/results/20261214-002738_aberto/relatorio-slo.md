# Relatório por endpoint — carga-modelo-aberto

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-14T00:27:38+0000 → 2026-12-14T00:28:51+0000 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **99**
- Janela com tráfego: 62 s · requisições: **4201** (+404 no setup) · vazão média: **67,3 req/s**
- Iterações: 721 · VUs ativos (máx.): 28 · VUs alocados (máx.): 40 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 96 | 19,1 | 24,7 | 28,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 96 | 1,0 | 2,3 | 3,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 96 | 19,6 | 23,1 | 30,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 338 | 1,6 | 1,9 | 26,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 305 | 0,9 | 1,5 | 9,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 338 | 0,8 | 1,2 | 20,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 287 | 1,0 | 1,5 | 7,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 262 | 52,0 | 53,3 | 71,0 | 87,40% (229) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `orders_get` | GET /orders/{id} | 33 | 1,2 | 2,8 | 3,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 262 | 52,5 | 62,4 | 81,6 | 30,53% (80) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `products_get` | GET /products/{id} | 549 | 1,2 | 2,3 | 25,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 363 | 687,8 | 802,7 | 2501,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 531 | 1,1 | 1,8 | 26,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 549 | 1565,7 | 2003,8 | 2028,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `users_me` | GET /users/me | 96 | 0,9 | 2,6 | 9,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Endpoints que violam o SLO (4):** `orders_create` (erros 87,40%); `orders_list` (erros 30,53%); `products_list` (média 687,8 ms); `search_products` (média 1565,7 ms)

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 | 503 |
|---|---:|---:|---:|---:|
| `auth_login` | 96 | 0 | 0 | 0 |
| `auth_me` | 96 | 0 | 0 | 0 |
| `auth_register` | 0 | 96 | 0 | 0 |
| `cart_add_item` | 0 | 338 | 0 | 0 |
| `cart_clear` | 0 | 0 | 305 | 0 |
| `cart_get` | 338 | 0 | 0 | 0 |
| `categories_list` | 287 | 0 | 0 | 0 |
| `orders_create` | 0 | 33 | 0 | 229 |
| `orders_get` | 33 | 0 | 0 | 0 |
| `orders_list` | 182 | 0 | 0 | 80 |
| `products_get` | 549 | 0 | 0 | 0 |
| `products_list` | 363 | 0 | 0 | 0 |
| `products_stock` | 531 | 0 | 0 | 0 |
| `search_products` | 549 | 0 | 0 | 0 |
| `users_me` | 96 | 0 | 0 | 0 |

## Linha do tempo dos endpoints que violaram o SLO (janelas de 15 s)

| t (s) | req/s | orders_create erros | orders_list erros | products_list média (ms) | search_products média (ms) |
|---:|---:|---:|---:|---:|---:|
| 0 | 46,1 | 88,89% | 24,44% | 511 | 1051 |
| 15 | 69,7 | 83,08% | 29,69% | 694 | 1720 |
| 30 | 72,7 | 87,50% | 39,73% | 759 | 1805 |
| 45 | 66,9 | 91,07% | 32,14% | 698 | 1457 |
| 60 | 24,6 | 87,50% | 12,50% | 746 | 1634 |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 76 | 652,7 | 807,0 |
| cadastro | sucesso | 96 | 40,7 | 49,4 |
| compra | falha | 240 | 1691,4 | 2144,3 |
| compra | sucesso | 22 | 1494,3 | 2143,7 |
| navegacao | sucesso | 287 | 2267,6 | 2808,1 |

## Métricas de negócio

- `usuarios_cadastrados`: 96
- `pedidos_criados`: 33
- `itens_adicionados_carrinho`: 338
- `reuso_token_jwt`: 1730
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 33 pedidos, média R$ 2622,36

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 19,1 | não | 0,00% | não |
| `auth_me` | 1,0 | não | 0,00% | não |
| `auth_register` | 19,6 | não | 0,00% | não |
| `cart_add_item` | 1,6 | não | 0,00% | não |
| `cart_clear` | 0,9 | não | 0,00% | não |
| `cart_get` | 0,8 | não | 0,00% | não |
| `categories_list` | 1,0 | não | 0,00% | não |
| `orders_create` | 52,0 | não | 87,40% | sim |
| `orders_get` | 1,2 | não | 0,00% | não |
| `orders_list` | 52,5 | não | 30,53% | sim |
| `products_get` | 1,2 | não | 0,00% | não |
| `products_list` | 687,8 | sim | 0,00% | não |
| `products_stock` | 1,1 | não | 0,00% | não |
| `search_products` | 1565,7 | sim | 0,00% | não |
| `users_me` | 0,9 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
- `dropped_iterations`: 0 · threshold violado? não
