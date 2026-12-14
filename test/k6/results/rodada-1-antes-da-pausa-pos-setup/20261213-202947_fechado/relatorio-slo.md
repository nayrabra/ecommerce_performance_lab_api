# Relatório por endpoint — carga-modelo-fechado

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-13T20:29:47-0300 → 2026-12-13T20:34:40-0300 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **99**
- Janela com tráfego: 286 s · requisições: **18627** (+304 no setup) · vazão média: **65,1 req/s**
- Iterações: 3224 · VUs ativos (máx.): 150 · VUs alocados (máx.): 150 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 479 | 19,7 | 27,2 | 50,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 479 | 1,5 | 4,1 | 18,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 479 | 20,4 | 33,9 | 54,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 1448 | 1,9 | 7,2 | 30,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 1314 | 1,1 | 1,6 | 35,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 1448 | 1,8 | 9,4 | 25,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 1297 | 0,8 | 1,4 | 36,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 1124 | 52,7 | 63,5 | 77,3 | 88,08% (990) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `orders_get` | GET /orders/{id} | 134 | 1,2 | 1,9 | 10,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 1124 | 52,5 | 62,7 | 75,8 | 30,78% (346) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `products_get` | GET /products/{id} | 2421 | 1,5 | 7,8 | 34,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 1621 | 737,4 | 812,5 | 2515,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 2359 | 1,4 | 5,7 | 42,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 2421 | 1774,7 | 2010,9 | 2051,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `users_me` | GET /users/me | 479 | 1,5 | 5,7 | 17,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Endpoints que violam o SLO (4):** `orders_create` (erros 88,08%); `orders_list` (erros 30,78%); `products_list` (média 737,4 ms); `search_products` (média 1774,7 ms)

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 | 503 |
|---|---:|---:|---:|---:|
| `auth_login` | 479 | 0 | 0 | 0 |
| `auth_me` | 479 | 0 | 0 | 0 |
| `auth_register` | 0 | 479 | 0 | 0 |
| `cart_add_item` | 0 | 1448 | 0 | 0 |
| `cart_clear` | 0 | 0 | 1314 | 0 |
| `cart_get` | 1448 | 0 | 0 | 0 |
| `categories_list` | 1297 | 0 | 0 | 0 |
| `orders_create` | 0 | 134 | 0 | 990 |
| `orders_get` | 134 | 0 | 0 | 0 |
| `orders_list` | 778 | 0 | 0 | 346 |
| `products_get` | 2421 | 0 | 0 | 0 |
| `products_list` | 1621 | 0 | 0 | 0 |
| `products_stock` | 2359 | 0 | 0 | 0 |
| `search_products` | 2421 | 0 | 0 | 0 |
| `users_me` | 479 | 0 | 0 | 0 |

## Linha do tempo dos endpoints que violaram o SLO (janelas de 15 s)

| t (s) | req/s | orders_create erros | orders_list erros | products_list média (ms) | search_products média (ms) |
|---:|---:|---:|---:|---:|---:|
| 0 | 2,1 | – | – | 52 | 53 |
| 15 | 21,5 | 90,00% | 0,00% | 72 | 52 |
| 30 | 45,3 | 86,11% | 17,14% | 209 | 52 |
| 45 | 62,2 | 88,37% | 23,40% | 568 | 1069 |
| 60 | 74,6 | 88,33% | 28,07% | 791 | 2003 |
| 75 | 77,7 | 86,36% | 31,25% | 803 | 1991 |
| 90 | 79,4 | 94,59% | 48,00% | 857 | 1989 |
| 105 | 78,4 | 90,79% | 30,99% | 802 | 1990 |
| 120 | 78,9 | 88,06% | 32,81% | 803 | 2003 |
| 135 | 80,5 | 84,00% | 30,77% | 803 | 2004 |
| 150 | 80,5 | 95,89% | 43,84% | 835 | 1928 |
| 165 | 79,7 | 87,21% | 36,59% | 802 | 2002 |
| 180 | 79,1 | 88,31% | 34,88% | 837 | 2003 |
| 195 | 79,6 | 83,54% | 33,78% | 825 | 1962 |
| 210 | 78,1 | 90,77% | 26,15% | 803 | 2002 |
| 225 | 80,7 | 84,72% | 36,00% | 803 | 2003 |
| 240 | 78,2 | 91,04% | 18,03% | 820 | 1956 |
| 255 | 63,9 | 88,89% | 20,29% | 619 | 1331 |
| 270 | 20,6 | 75,76% | 10,81% | 169 | 52 |
| 285 | 0,9 | 0,00% | 0,00% | – | – |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 324 | 720,3 | 821,0 |
| cadastro | sucesso | 479 | 43,1 | 59,4 |
| compra | falha | 1031 | 1907,0 | 2133,9 |
| compra | sucesso | 93 | 1715,4 | 2131,4 |
| navegacao | sucesso | 1297 | 2518,1 | 2824,5 |

## Métricas de negócio

- `usuarios_cadastrados`: 479
- `pedidos_criados`: 134
- `itens_adicionados_carrinho`: 1448
- `reuso_token_jwt`: 7550
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 134 pedidos, média R$ 2377,26

## Recursos durante a carga (56 amostras de 5 s)

- CPU do processo da API: média 11%, máx. 17% (100% = 1 núcleo)
- Memória (RSS) da API: máx. 103 MB
- CPU total da máquina (k6 + API): média 10%, máx. 14%
- Antes da carga (setup: cadastro/login das contas, bcrypt): CPU da API até 90%

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 19,7 | não | 0,00% | não |
| `auth_me` | 1,5 | não | 0,00% | não |
| `auth_register` | 20,4 | não | 0,00% | não |
| `cart_add_item` | 1,9 | não | 0,00% | não |
| `cart_clear` | 1,1 | não | 0,00% | não |
| `cart_get` | 1,8 | não | 0,00% | não |
| `categories_list` | 0,8 | não | 0,00% | não |
| `orders_create` | 52,7 | não | 88,08% | sim |
| `orders_get` | 1,2 | não | 0,00% | não |
| `orders_list` | 52,5 | não | 30,78% | sim |
| `products_get` | 1,5 | não | 0,00% | não |
| `products_list` | 737,4 | sim | 0,00% | não |
| `products_stock` | 1,4 | não | 0,00% | não |
| `search_products` | 1774,7 | sim | 0,00% | não |
| `users_me` | 1,5 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
