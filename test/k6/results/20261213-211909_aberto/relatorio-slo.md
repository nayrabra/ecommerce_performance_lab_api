# Relatório por endpoint — carga-modelo-aberto

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-13T21:19:10-0300 → 2026-12-13T21:22:22-0300 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **99**
- Janela com tráfego: 183 s · requisições: **12469** (+404 no setup) · vazão média: **68,3 req/s**
- Iterações: 2161 · VUs ativos (máx.): 26 · VUs alocados (máx.): 40 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 313 | 18,1 | 20,3 | 27,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 313 | 0,8 | 1,8 | 6,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 313 | 18,9 | 22,4 | 31,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 965 | 1,4 | 1,8 | 28,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 900 | 0,8 | 1,4 | 21,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 965 | 0,6 | 1,2 | 22,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 883 | 0,8 | 1,3 | 7,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 747 | 51,5 | 53,7 | 67,7 | 91,30% (682) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `orders_get` | GET /orders/{id} | 65 | 1,1 | 1,2 | 17,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 747 | 52,5 | 62,9 | 82,6 | 30,12% (225) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `products_get` | GET /products/{id} | 1630 | 1,0 | 1,6 | 28,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 1101 | 696,6 | 802,2 | 2502,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 1584 | 1,3 | 3,0 | 24,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 1630 | 1551,6 | 2004,2 | 2028,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `users_me` | GET /users/me | 313 | 0,6 | 1,4 | 7,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Endpoints que violam o SLO (4):** `orders_create` (erros 91,30%); `orders_list` (erros 30,12%); `products_list` (média 696,6 ms); `search_products` (média 1551,6 ms)

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 | 503 |
|---|---:|---:|---:|---:|
| `auth_login` | 313 | 0 | 0 | 0 |
| `auth_me` | 313 | 0 | 0 | 0 |
| `auth_register` | 0 | 313 | 0 | 0 |
| `cart_add_item` | 0 | 965 | 0 | 0 |
| `cart_clear` | 0 | 0 | 900 | 0 |
| `cart_get` | 965 | 0 | 0 | 0 |
| `categories_list` | 883 | 0 | 0 | 0 |
| `orders_create` | 0 | 65 | 0 | 682 |
| `orders_get` | 65 | 0 | 0 | 0 |
| `orders_list` | 522 | 0 | 0 | 225 |
| `products_get` | 1630 | 0 | 0 | 0 |
| `products_list` | 1101 | 0 | 0 | 0 |
| `products_stock` | 1584 | 0 | 0 | 0 |
| `search_products` | 1630 | 0 | 0 | 0 |
| `users_me` | 313 | 0 | 0 | 0 |

## Linha do tempo dos endpoints que violaram o SLO (janelas de 15 s)

| t (s) | req/s | orders_create erros | orders_list erros | products_list média (ms) | search_products média (ms) |
|---:|---:|---:|---:|---:|---:|
| 0 | 43,5 | 90,00% | 17,50% | 542 | 990 |
| 15 | 67,4 | 96,08% | 19,61% | 666 | 1444 |
| 30 | 68,0 | 91,38% | 31,03% | 666 | 1397 |
| 45 | 68,7 | 93,44% | 29,51% | 682 | 1512 |
| 60 | 71,6 | 88,31% | 39,47% | 777 | 1702 |
| 75 | 70,7 | 86,44% | 33,90% | 725 | 1543 |
| 90 | 68,7 | 90,48% | 31,25% | 724 | 1537 |
| 105 | 70,3 | 94,29% | 28,99% | 698 | 1569 |
| 120 | 69,1 | 94,92% | 32,20% | 709 | 1652 |
| 135 | 71,9 | 90,91% | 31,17% | 741 | 1648 |
| 150 | 69,5 | 89,66% | 27,12% | 759 | 1718 |
| 165 | 66,2 | 96,23% | 32,69% | 647 | 1615 |
| 180 | 25,7 | 76,19% | 27,27% | 681 | 1682 |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 218 | 706,5 | 805,9 |
| cadastro | sucesso | 313 | 38,5 | 43,8 |
| compra | falha | 701 | 1749,2 | 2143,7 |
| compra | sucesso | 46 | 1519,6 | 2143,9 |
| navegacao | sucesso | 883 | 2186,7 | 2806,7 |

## Métricas de negócio

- `usuarios_cadastrados`: 313
- `pedidos_criados`: 65
- `itens_adicionados_carrinho`: 965
- `reuso_token_jwt`: 5015
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 65 pedidos, média R$ 2455,79

## Recursos durante a carga (36 amostras de 5 s)

- CPU do processo da API: média 11%, máx. 14% (100% = 1 núcleo)
- Memória (RSS) da API: máx. 101 MB
- CPU total da máquina (k6 + API): média 9%, máx. 12%
- Antes da carga (setup: cadastro/login das contas, bcrypt): CPU da API até 94%

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 18,1 | não | 0,00% | não |
| `auth_me` | 0,8 | não | 0,00% | não |
| `auth_register` | 18,9 | não | 0,00% | não |
| `cart_add_item` | 1,4 | não | 0,00% | não |
| `cart_clear` | 0,8 | não | 0,00% | não |
| `cart_get` | 0,6 | não | 0,00% | não |
| `categories_list` | 0,8 | não | 0,00% | não |
| `orders_create` | 51,5 | não | 91,30% | sim |
| `orders_get` | 1,1 | não | 0,00% | não |
| `orders_list` | 52,5 | não | 30,12% | sim |
| `products_get` | 1,0 | não | 0,00% | não |
| `products_list` | 696,6 | sim | 0,00% | não |
| `products_stock` | 1,3 | não | 0,00% | não |
| `search_products` | 1551,6 | sim | 0,00% | não |
| `users_me` | 0,6 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
- `dropped_iterations`: 0 · threshold violado? não
