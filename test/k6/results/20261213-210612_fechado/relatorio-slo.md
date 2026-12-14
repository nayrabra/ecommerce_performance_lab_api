# Relatório por endpoint — carga-modelo-fechado

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-13T21:06:13-0300 → 2026-12-13T21:11:04-0300 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **99**
- Janela com tráfego: 282 s · requisições: **18760** (+304 no setup) · vazão média: **66,4 req/s**
- Iterações: 3248 · VUs ativos (máx.): 150 · VUs alocados (máx.): 150 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 527 | 19,3 | 27,5 | 52,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 527 | 1,5 | 4,9 | 19,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 527 | 19,9 | 34,6 | 54,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 1446 | 1,8 | 6,3 | 45,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 1317 | 1,2 | 1,9 | 34,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 1446 | 1,6 | 5,3 | 28,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 1275 | 0,8 | 1,2 | 22,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 1142 | 52,8 | 62,1 | 84,8 | 88,70% (1013) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `orders_get` | GET /orders/{id} | 129 | 1,6 | 5,4 | 23,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 1142 | 52,5 | 61,3 | 95,5 | 27,41% (313) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `products_get` | GET /products/{id} | 2417 | 1,4 | 5,6 | 28,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 1579 | 743,8 | 813,0 | 2501,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 2342 | 1,4 | 6,9 | 37,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 2417 | 1777,5 | 2010,4 | 2035,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `users_me` | GET /users/me | 527 | 1,7 | 7,6 | 21,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Endpoints que violam o SLO (4):** `orders_create` (erros 88,70%); `orders_list` (erros 27,41%); `products_list` (média 743,8 ms); `search_products` (média 1777,5 ms)

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 | 503 |
|---|---:|---:|---:|---:|
| `auth_login` | 527 | 0 | 0 | 0 |
| `auth_me` | 527 | 0 | 0 | 0 |
| `auth_register` | 0 | 527 | 0 | 0 |
| `cart_add_item` | 0 | 1446 | 0 | 0 |
| `cart_clear` | 0 | 0 | 1317 | 0 |
| `cart_get` | 1446 | 0 | 0 | 0 |
| `categories_list` | 1275 | 0 | 0 | 0 |
| `orders_create` | 0 | 129 | 0 | 1013 |
| `orders_get` | 129 | 0 | 0 | 0 |
| `orders_list` | 829 | 0 | 0 | 313 |
| `products_get` | 2417 | 0 | 0 | 0 |
| `products_list` | 1579 | 0 | 0 | 0 |
| `products_stock` | 2342 | 0 | 0 | 0 |
| `search_products` | 2417 | 0 | 0 | 0 |
| `users_me` | 527 | 0 | 0 | 0 |

## Linha do tempo dos endpoints que violaram o SLO (janelas de 15 s)

| t (s) | req/s | orders_create erros | orders_list erros | products_list média (ms) | search_products média (ms) |
|---:|---:|---:|---:|---:|---:|
| 0 | 4,4 | – | – | 52 | 53 |
| 15 | 26,1 | 73,33% | 0,00% | 119 | 54 |
| 30 | 48,7 | 90,24% | 18,18% | 270 | 185 |
| 45 | 65,7 | 92,45% | 23,53% | 582 | 1301 |
| 60 | 75,9 | 92,31% | 19,40% | 802 | 2003 |
| 75 | 82,6 | 84,15% | 30,00% | 803 | 2003 |
| 90 | 78,9 | 89,04% | 30,14% | 820 | 1991 |
| 105 | 80,3 | 93,59% | 33,33% | 819 | 2003 |
| 120 | 79,5 | 87,88% | 28,79% | 781 | 1955 |
| 135 | 80,2 | 89,33% | 32,88% | 796 | 2003 |
| 150 | 77,9 | 87,32% | 26,32% | 797 | 1935 |
| 165 | 79,5 | 84,38% | 28,81% | 803 | 2003 |
| 180 | 79,7 | 87,65% | 38,96% | 845 | 1989 |
| 195 | 81,1 | 87,69% | 26,03% | 803 | 2002 |
| 210 | 80,9 | 94,05% | 33,78% | 875 | 2002 |
| 225 | 78,5 | 79,03% | 29,17% | 828 | 1952 |
| 240 | 77,7 | 94,59% | 30,14% | 791 | 1921 |
| 255 | 56,7 | 92,19% | 16,67% | 547 | 1079 |
| 270 | 16,0 | 79,31% | 6,06% | 116 | 52 |
| 285 | 0,3 | – | 0,00% | – | – |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 304 | 744,2 | 819,0 |
| cadastro | sucesso | 527 | 42,4 | 59,0 |
| compra | falha | 1050 | 1897,7 | 2130,9 |
| compra | sucesso | 92 | 1819,2 | 2132,8 |
| navegacao | sucesso | 1275 | 2524,9 | 2823,8 |

## Métricas de negócio

- `usuarios_cadastrados`: 527
- `pedidos_criados`: 129
- `itens_adicionados_carrinho`: 1446
- `reuso_token_jwt`: 7676
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 129 pedidos, média R$ 2665,65

## Recursos durante a carga (56 amostras de 5 s)

- CPU do processo da API: média 12%, máx. 18% (100% = 1 núcleo)
- Memória (RSS) da API: máx. 103 MB
- CPU total da máquina (k6 + API): média 11%, máx. 15%
- Antes da carga (setup: cadastro/login das contas, bcrypt): CPU da API até 90%

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 19,3 | não | 0,00% | não |
| `auth_me` | 1,5 | não | 0,00% | não |
| `auth_register` | 19,9 | não | 0,00% | não |
| `cart_add_item` | 1,8 | não | 0,00% | não |
| `cart_clear` | 1,2 | não | 0,00% | não |
| `cart_get` | 1,6 | não | 0,00% | não |
| `categories_list` | 0,8 | não | 0,00% | não |
| `orders_create` | 52,8 | não | 88,70% | sim |
| `orders_get` | 1,6 | não | 0,00% | não |
| `orders_list` | 52,5 | não | 27,41% | sim |
| `products_get` | 1,4 | não | 0,00% | não |
| `products_list` | 743,8 | sim | 0,00% | não |
| `products_stock` | 1,4 | não | 0,00% | não |
| `search_products` | 1777,5 | sim | 0,00% | não |
| `users_me` | 1,7 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
