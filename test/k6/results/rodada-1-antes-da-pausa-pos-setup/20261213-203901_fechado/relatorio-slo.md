# Relatório por endpoint — carga-modelo-fechado

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-13T20:39:01-0300 → 2026-12-13T20:43:52-0300 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **99**
- Janela com tráfego: 284 s · requisições: **18640** (+304 no setup) · vazão média: **65,5 req/s**
- Iterações: 3206 · VUs ativos (máx.): 150 · VUs alocados (máx.): 150 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 453 | 19,7 | 27,1 | 43,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 453 | 1,7 | 8,5 | 29,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 453 | 20,2 | 27,7 | 53,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 1515 | 1,9 | 5,6 | 36,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 1381 | 1,0 | 1,5 | 32,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 1515 | 1,6 | 5,4 | 25,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 1238 | 0,7 | 1,1 | 21,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 1160 | 52,4 | 61,3 | 93,7 | 88,45% (1026) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `orders_get` | GET /orders/{id} | 134 | 1,8 | 4,2 | 18,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 1160 | 52,6 | 62,7 | 79,9 | 28,53% (331) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `products_get` | GET /products/{id} | 2398 | 1,4 | 6,2 | 24,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 1593 | 736,2 | 811,4 | 2501,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 2336 | 1,4 | 6,2 | 30,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 2398 | 1781,6 | 2012,3 | 2030,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `users_me` | GET /users/me | 453 | 1,8 | 7,0 | 24,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Endpoints que violam o SLO (4):** `orders_create` (erros 88,45%); `orders_list` (erros 28,53%); `products_list` (média 736,2 ms); `search_products` (média 1781,6 ms)

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 | 503 |
|---|---:|---:|---:|---:|
| `auth_login` | 453 | 0 | 0 | 0 |
| `auth_me` | 453 | 0 | 0 | 0 |
| `auth_register` | 0 | 453 | 0 | 0 |
| `cart_add_item` | 0 | 1515 | 0 | 0 |
| `cart_clear` | 0 | 0 | 1381 | 0 |
| `cart_get` | 1515 | 0 | 0 | 0 |
| `categories_list` | 1238 | 0 | 0 | 0 |
| `orders_create` | 0 | 134 | 0 | 1026 |
| `orders_get` | 134 | 0 | 0 | 0 |
| `orders_list` | 829 | 0 | 0 | 331 |
| `products_get` | 2398 | 0 | 0 | 0 |
| `products_list` | 1593 | 0 | 0 | 0 |
| `products_stock` | 2336 | 0 | 0 | 0 |
| `search_products` | 2398 | 0 | 0 | 0 |
| `users_me` | 453 | 0 | 0 | 0 |

## Linha do tempo dos endpoints que violaram o SLO (janelas de 15 s)

| t (s) | req/s | orders_create erros | orders_list erros | products_list média (ms) | search_products média (ms) |
|---:|---:|---:|---:|---:|---:|
| 0 | 2,6 | – | – | 52 | 53 |
| 15 | 23,2 | 86,67% | 0,00% | 67 | 53 |
| 30 | 46,2 | 86,84% | 27,78% | 237 | 74 |
| 45 | 62,0 | 88,52% | 31,58% | 575 | 1206 |
| 60 | 75,1 | 87,93% | 28,57% | 756 | 1925 |
| 75 | 80,3 | 91,14% | 27,63% | 866 | 2003 |
| 90 | 79,1 | 90,67% | 28,17% | 806 | 2003 |
| 105 | 80,7 | 90,24% | 31,25% | 803 | 2003 |
| 120 | 78,5 | 90,79% | 27,50% | 802 | 2003 |
| 135 | 80,1 | 90,12% | 23,68% | 836 | 2003 |
| 150 | 80,1 | 94,67% | 35,00% | 803 | 2002 |
| 165 | 79,4 | 80,30% | 34,78% | 802 | 2004 |
| 180 | 78,5 | 88,89% | 23,81% | 818 | 2003 |
| 195 | 79,4 | 91,67% | 35,62% | 802 | 2002 |
| 210 | 78,7 | 93,75% | 34,85% | 803 | 1991 |
| 225 | 79,1 | 88,46% | 28,79% | 803 | 2003 |
| 240 | 78,6 | 87,14% | 35,06% | 775 | 1954 |
| 255 | 59,6 | 79,10% | 23,81% | 521 | 1340 |
| 270 | 20,8 | 76,92% | 4,00% | 167 | 52 |
| 285 | 0,6 | 0,00% | 0,00% | – | – |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 355 | 739,5 | 820,9 |
| cadastro | sucesso | 453 | 43,4 | 58,4 |
| compra | falha | 1065 | 1882,2 | 2131,0 |
| compra | sucesso | 95 | 1766,5 | 2128,4 |
| navegacao | sucesso | 1238 | 2541,6 | 2823,6 |

## Métricas de negócio

- `usuarios_cadastrados`: 453
- `pedidos_criados`: 134
- `itens_adicionados_carrinho`: 1515
- `reuso_token_jwt`: 7771
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 134 pedidos, média R$ 2379,22

## Recursos durante a carga (56 amostras de 5 s)

- CPU do processo da API: média 11%, máx. 17% (100% = 1 núcleo)
- Memória (RSS) da API: máx. 104 MB
- CPU total da máquina (k6 + API): média 10%, máx. 14%
- Antes da carga (setup: cadastro/login das contas, bcrypt): CPU da API até 90%

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 19,7 | não | 0,00% | não |
| `auth_me` | 1,7 | não | 0,00% | não |
| `auth_register` | 20,2 | não | 0,00% | não |
| `cart_add_item` | 1,9 | não | 0,00% | não |
| `cart_clear` | 1,0 | não | 0,00% | não |
| `cart_get` | 1,6 | não | 0,00% | não |
| `categories_list` | 0,7 | não | 0,00% | não |
| `orders_create` | 52,4 | não | 88,45% | sim |
| `orders_get` | 1,8 | não | 0,00% | não |
| `orders_list` | 52,6 | não | 28,53% | sim |
| `products_get` | 1,4 | não | 0,00% | não |
| `products_list` | 736,2 | sim | 0,00% | não |
| `products_stock` | 1,4 | não | 0,00% | não |
| `search_products` | 1781,6 | sim | 0,00% | não |
| `users_me` | 1,8 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
