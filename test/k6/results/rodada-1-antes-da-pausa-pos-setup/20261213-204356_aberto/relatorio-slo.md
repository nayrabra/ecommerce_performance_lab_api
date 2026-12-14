# Relatório por endpoint — carga-modelo-aberto

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-13T20:43:56-0300 → 2026-12-13T20:47:06-0300 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **99**
- Janela com tráfego: 182 s · requisições: **12512** (+404 no setup) · vazão média: **68,6 req/s**
- Iterações: 2160 · VUs ativos (máx.): 26 · VUs alocados (máx.): 40 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 327 | 18,5 | 21,5 | 30,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 327 | 0,9 | 1,8 | 6,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 327 | 19,3 | 23,9 | 37,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 994 | 1,5 | 2,1 | 30,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 916 | 0,9 | 1,4 | 23,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 994 | 0,7 | 1,1 | 20,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 839 | 0,8 | 1,3 | 3,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 772 | 51,9 | 60,8 | 75,7 | 89,90% (694) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `orders_get` | GET /orders/{id} | 78 | 1,1 | 1,3 | 19,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 772 | 52,7 | 63,8 | 81,0 | 29,27% (226) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `products_get` | GET /products/{id} | 1611 | 1,1 | 2,1 | 22,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 1061 | 699,0 | 802,4 | 2501,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 1556 | 1,4 | 4,4 | 29,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 1611 | 1586,4 | 2004,7 | 2028,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `users_me` | GET /users/me | 327 | 0,7 | 1,7 | 5,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Endpoints que violam o SLO (4):** `orders_create` (erros 89,90%); `orders_list` (erros 29,27%); `products_list` (média 699,0 ms); `search_products` (média 1586,4 ms)

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 | 503 |
|---|---:|---:|---:|---:|
| `auth_login` | 327 | 0 | 0 | 0 |
| `auth_me` | 327 | 0 | 0 | 0 |
| `auth_register` | 0 | 327 | 0 | 0 |
| `cart_add_item` | 0 | 994 | 0 | 0 |
| `cart_clear` | 0 | 0 | 916 | 0 |
| `cart_get` | 994 | 0 | 0 | 0 |
| `categories_list` | 839 | 0 | 0 | 0 |
| `orders_create` | 0 | 78 | 0 | 694 |
| `orders_get` | 78 | 0 | 0 | 0 |
| `orders_list` | 546 | 0 | 0 | 226 |
| `products_get` | 1611 | 0 | 0 | 0 |
| `products_list` | 1061 | 0 | 0 | 0 |
| `products_stock` | 1556 | 0 | 0 | 0 |
| `search_products` | 1611 | 0 | 0 | 0 |
| `users_me` | 327 | 0 | 0 | 0 |

## Linha do tempo dos endpoints que violaram o SLO (janelas de 15 s)

| t (s) | req/s | orders_create erros | orders_list erros | products_list média (ms) | search_products média (ms) |
|---:|---:|---:|---:|---:|---:|
| 0 | 43,5 | 91,67% | 31,43% | 473 | 935 |
| 15 | 73,6 | 89,47% | 25,97% | 752 | 1492 |
| 30 | 68,3 | 94,03% | 26,87% | 680 | 1629 |
| 45 | 69,8 | 90,91% | 27,69% | 727 | 1615 |
| 60 | 67,7 | 80,00% | 39,29% | 707 | 1588 |
| 75 | 70,4 | 91,55% | 31,43% | 724 | 1751 |
| 90 | 69,1 | 92,06% | 31,25% | 708 | 1649 |
| 105 | 70,1 | 87,10% | 30,65% | 713 | 1607 |
| 120 | 66,9 | 93,22% | 30,51% | 622 | 1509 |
| 135 | 69,2 | 89,06% | 28,13% | 722 | 1712 |
| 150 | 70,1 | 82,81% | 26,98% | 697 | 1675 |
| 165 | 70,1 | 93,55% | 32,26% | 722 | 1642 |
| 180 | 25,5 | 96,30% | 10,71% | 898 | 1542 |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 222 | 703,6 | 805,5 |
| cadastro | sucesso | 327 | 39,4 | 47,3 |
| compra | falha | 716 | 1736,4 | 2145,8 |
| compra | sucesso | 56 | 1664,2 | 2142,5 |
| navegacao | sucesso | 839 | 2256,6 | 2807,0 |

## Métricas de negócio

- `usuarios_cadastrados`: 327
- `pedidos_criados`: 78
- `itens_adicionados_carrinho`: 994
- `reuso_token_jwt`: 5180
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 78 pedidos, média R$ 2515,48

## Recursos durante a carga (35 amostras de 5 s)

- CPU do processo da API: média 11%, máx. 18% (100% = 1 núcleo)
- Memória (RSS) da API: máx. 111 MB
- CPU total da máquina (k6 + API): média 9%, máx. 13%
- Antes da carga (setup: cadastro/login das contas, bcrypt): CPU da API até 93%

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 18,5 | não | 0,00% | não |
| `auth_me` | 0,9 | não | 0,00% | não |
| `auth_register` | 19,3 | não | 0,00% | não |
| `cart_add_item` | 1,5 | não | 0,00% | não |
| `cart_clear` | 0,9 | não | 0,00% | não |
| `cart_get` | 0,7 | não | 0,00% | não |
| `categories_list` | 0,8 | não | 0,00% | não |
| `orders_create` | 51,9 | não | 89,90% | sim |
| `orders_get` | 1,1 | não | 0,00% | não |
| `orders_list` | 52,7 | não | 29,27% | sim |
| `products_get` | 1,1 | não | 0,00% | não |
| `products_list` | 699,0 | sim | 0,00% | não |
| `products_stock` | 1,4 | não | 0,00% | não |
| `search_products` | 1586,4 | sim | 0,00% | não |
| `users_me` | 0,7 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
- `dropped_iterations`: 0 · threshold violado? não
