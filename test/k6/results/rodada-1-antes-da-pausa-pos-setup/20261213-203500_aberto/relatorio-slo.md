# Relatório por endpoint — carga-modelo-aberto

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-13T20:35:01-0300 → 2026-12-13T20:38:11-0300 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **99**
- Janela com tráfego: 182 s · requisições: **12556** (+404 no setup) · vazão média: **68,9 req/s**
- Iterações: 2161 · VUs ativos (máx.): 26 · VUs alocados (máx.): 40 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 328 | 18,5 | 22,7 | 28,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 328 | 0,9 | 2,0 | 5,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 328 | 19,2 | 23,4 | 28,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 975 | 1,3 | 1,8 | 23,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 914 | 0,9 | 1,4 | 21,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 975 | 0,7 | 1,1 | 18,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 858 | 0,8 | 1,4 | 6,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 776 | 51,8 | 57,1 | 70,9 | 92,14% (715) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `orders_get` | GET /orders/{id} | 61 | 0,8 | 1,4 | 2,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 776 | 52,7 | 63,8 | 82,3 | 31,57% (245) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `products_get` | GET /products/{id} | 1634 | 1,1 | 1,8 | 27,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 1057 | 704,5 | 802,4 | 2518,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 1584 | 1,4 | 3,2 | 30,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 1634 | 1601,7 | 2004,9 | 2028,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `users_me` | GET /users/me | 328 | 0,7 | 1,5 | 16,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Endpoints que violam o SLO (4):** `orders_create` (erros 92,14%); `orders_list` (erros 31,57%); `products_list` (média 704,5 ms); `search_products` (média 1601,7 ms)

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 | 503 |
|---|---:|---:|---:|---:|
| `auth_login` | 328 | 0 | 0 | 0 |
| `auth_me` | 328 | 0 | 0 | 0 |
| `auth_register` | 0 | 328 | 0 | 0 |
| `cart_add_item` | 0 | 975 | 0 | 0 |
| `cart_clear` | 0 | 0 | 914 | 0 |
| `cart_get` | 975 | 0 | 0 | 0 |
| `categories_list` | 858 | 0 | 0 | 0 |
| `orders_create` | 0 | 61 | 0 | 715 |
| `orders_get` | 61 | 0 | 0 | 0 |
| `orders_list` | 531 | 0 | 0 | 245 |
| `products_get` | 1634 | 0 | 0 | 0 |
| `products_list` | 1057 | 0 | 0 | 0 |
| `products_stock` | 1584 | 0 | 0 | 0 |
| `search_products` | 1634 | 0 | 0 | 0 |
| `users_me` | 328 | 0 | 0 | 0 |

## Linha do tempo dos endpoints que violaram o SLO (janelas de 15 s)

| t (s) | req/s | orders_create erros | orders_list erros | products_list média (ms) | search_products média (ms) |
|---:|---:|---:|---:|---:|---:|
| 0 | 24,5 | 95,45% | 19,05% | 429 | 562 |
| 15 | 65,9 | 86,54% | 38,46% | 637 | 1389 |
| 30 | 70,0 | 94,03% | 25,00% | 714 | 1634 |
| 45 | 68,9 | 92,31% | 27,69% | 742 | 1767 |
| 60 | 71,9 | 91,43% | 35,71% | 770 | 1532 |
| 75 | 71,1 | 90,67% | 33,33% | 722 | 1591 |
| 90 | 73,5 | 92,59% | 34,57% | 771 | 1874 |
| 105 | 70,1 | 91,94% | 32,79% | 717 | 1591 |
| 120 | 69,5 | 92,65% | 26,09% | 746 | 1686 |
| 135 | 67,1 | 94,44% | 37,04% | 710 | 1730 |
| 150 | 71,9 | 98,51% | 38,81% | 747 | 1747 |
| 165 | 65,9 | 88,00% | 28,00% | 628 | 1413 |
| 180 | 46,7 | 88,37% | 23,26% | 673 | 1560 |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 199 | 685,9 | 806,8 |
| cadastro | sucesso | 328 | 39,3 | 47,5 |
| compra | falha | 737 | 1744,1 | 2145,1 |
| compra | sucesso | 39 | 1663,2 | 2148,1 |
| navegacao | sucesso | 858 | 2288,7 | 2807,1 |

## Métricas de negócio

- `usuarios_cadastrados`: 328
- `pedidos_criados`: 61
- `itens_adicionados_carrinho`: 975
- `reuso_token_jwt`: 5133
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 61 pedidos, média R$ 2521,51

## Recursos durante a carga (35 amostras de 5 s)

- CPU do processo da API: média 11%, máx. 16% (100% = 1 núcleo)
- Memória (RSS) da API: máx. 110 MB
- CPU total da máquina (k6 + API): média 9%, máx. 13%
- Antes da carga (setup: cadastro/login das contas, bcrypt): CPU da API até 93%

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 18,5 | não | 0,00% | não |
| `auth_me` | 0,9 | não | 0,00% | não |
| `auth_register` | 19,2 | não | 0,00% | não |
| `cart_add_item` | 1,3 | não | 0,00% | não |
| `cart_clear` | 0,9 | não | 0,00% | não |
| `cart_get` | 0,7 | não | 0,00% | não |
| `categories_list` | 0,8 | não | 0,00% | não |
| `orders_create` | 51,8 | não | 92,14% | sim |
| `orders_get` | 0,8 | não | 0,00% | não |
| `orders_list` | 52,7 | não | 31,57% | sim |
| `products_get` | 1,1 | não | 0,00% | não |
| `products_list` | 704,5 | sim | 0,00% | não |
| `products_stock` | 1,4 | não | 0,00% | não |
| `search_products` | 1601,7 | sim | 0,00% | não |
| `users_me` | 0,7 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
- `dropped_iterations`: 0 · threshold violado? não
