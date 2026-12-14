# Relatório por endpoint — carga-modelo-fechado

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-13T21:14:18-0300 → 2026-12-13T21:19:08-0300 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **99**
- Janela com tráfego: 281 s · requisições: **18750** (+304 no setup) · vazão média: **66,6 req/s**
- Iterações: 3245 · VUs ativos (máx.): 150 · VUs alocados (máx.): 150 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 525 | 18,8 | 24,2 | 42,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 525 | 1,8 | 9,2 | 24,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 525 | 19,4 | 27,5 | 52,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 1457 | 1,9 | 8,3 | 21,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 1342 | 1,1 | 1,5 | 20,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 1457 | 1,6 | 6,1 | 29,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 1263 | 0,7 | 1,0 | 27,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 1145 | 52,8 | 63,5 | 78,0 | 89,96% (1030) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `orders_get` | GET /orders/{id} | 115 | 1,6 | 5,9 | 23,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 1145 | 52,6 | 63,1 | 78,5 | 27,51% (315) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `products_get` | GET /products/{id} | 2408 | 1,5 | 7,1 | 37,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 1575 | 742,8 | 812,9 | 2503,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 2335 | 1,2 | 4,6 | 23,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 2408 | 1783,3 | 2011,5 | 2029,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `users_me` | GET /users/me | 525 | 1,7 | 8,8 | 20,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Endpoints que violam o SLO (4):** `orders_create` (erros 89,96%); `orders_list` (erros 27,51%); `products_list` (média 742,8 ms); `search_products` (média 1783,3 ms)

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 | 503 |
|---|---:|---:|---:|---:|
| `auth_login` | 525 | 0 | 0 | 0 |
| `auth_me` | 525 | 0 | 0 | 0 |
| `auth_register` | 0 | 525 | 0 | 0 |
| `cart_add_item` | 0 | 1457 | 0 | 0 |
| `cart_clear` | 0 | 0 | 1342 | 0 |
| `cart_get` | 1457 | 0 | 0 | 0 |
| `categories_list` | 1263 | 0 | 0 | 0 |
| `orders_create` | 0 | 115 | 0 | 1030 |
| `orders_get` | 115 | 0 | 0 | 0 |
| `orders_list` | 830 | 0 | 0 | 315 |
| `products_get` | 2408 | 0 | 0 | 0 |
| `products_list` | 1575 | 0 | 0 | 0 |
| `products_stock` | 2335 | 0 | 0 | 0 |
| `search_products` | 2408 | 0 | 0 | 0 |
| `users_me` | 525 | 0 | 0 | 0 |

## Linha do tempo dos endpoints que violaram o SLO (janelas de 15 s)

| t (s) | req/s | orders_create erros | orders_list erros | products_list média (ms) | search_products média (ms) |
|---:|---:|---:|---:|---:|---:|
| 0 | 0,7 | – | – | 53 | 54 |
| 15 | 16,5 | 88,89% | 0,00% | 52 | 53 |
| 30 | 40,6 | 87,10% | 16,67% | 183 | 53 |
| 45 | 59,0 | 93,48% | 13,33% | 499 | 819 |
| 60 | 72,9 | 88,33% | 40,68% | 754 | 1788 |
| 75 | 79,9 | 96,55% | 31,15% | 847 | 2002 |
| 90 | 78,2 | 90,00% | 31,37% | 802 | 1991 |
| 105 | 79,5 | 92,50% | 34,62% | 808 | 1977 |
| 120 | 81,1 | 92,11% | 23,75% | 796 | 1915 |
| 135 | 79,5 | 84,00% | 26,03% | 789 | 1966 |
| 150 | 80,1 | 84,62% | 29,11% | 802 | 2003 |
| 165 | 77,8 | 88,57% | 37,31% | 802 | 2003 |
| 180 | 80,1 | 92,41% | 31,71% | 796 | 1977 |
| 195 | 79,9 | 94,52% | 27,78% | 791 | 2003 |
| 210 | 79,8 | 93,15% | 25,00% | 820 | 2003 |
| 225 | 80,8 | 92,11% | 30,56% | 819 | 2003 |
| 240 | 81,3 | 89,74% | 29,11% | 836 | 2003 |
| 255 | 68,2 | 89,71% | 23,38% | 783 | 1759 |
| 270 | 32,3 | 86,00% | 7,84% | 217 | 181 |
| 285 | 1,7 | 0,00% | 0,00% | – | 52 |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 312 | 752,9 | 821,0 |
| cadastro | sucesso | 525 | 41,8 | 55,3 |
| compra | falha | 1060 | 1909,1 | 2133,9 |
| compra | sucesso | 85 | 1725,1 | 2130,1 |
| navegacao | sucesso | 1263 | 2528,5 | 2823,5 |

## Métricas de negócio

- `usuarios_cadastrados`: 525
- `pedidos_criados`: 115
- `itens_adicionados_carrinho`: 1457
- `reuso_token_jwt`: 7711
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 115 pedidos, média R$ 2427,19

## Recursos durante a carga (55 amostras de 5 s)

- CPU do processo da API: média 12%, máx. 18% (100% = 1 núcleo)
- Memória (RSS) da API: máx. 104 MB
- CPU total da máquina (k6 + API): média 10%, máx. 14%
- Antes da carga (setup: cadastro/login das contas, bcrypt): CPU da API até 89%

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 18,8 | não | 0,00% | não |
| `auth_me` | 1,8 | não | 0,00% | não |
| `auth_register` | 19,4 | não | 0,00% | não |
| `cart_add_item` | 1,9 | não | 0,00% | não |
| `cart_clear` | 1,1 | não | 0,00% | não |
| `cart_get` | 1,6 | não | 0,00% | não |
| `categories_list` | 0,7 | não | 0,00% | não |
| `orders_create` | 52,8 | não | 89,96% | sim |
| `orders_get` | 1,6 | não | 0,00% | não |
| `orders_list` | 52,6 | não | 27,51% | sim |
| `products_get` | 1,5 | não | 0,00% | não |
| `products_list` | 742,8 | sim | 0,00% | não |
| `products_stock` | 1,2 | não | 0,00% | não |
| `search_products` | 1783,3 | sim | 0,00% | não |
| `users_me` | 1,7 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
