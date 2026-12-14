# Relatório por endpoint — carga-modelo-aberto

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-13T21:11:05-0300 → 2026-12-13T21:14:17-0300 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **99**
- Janela com tráfego: 182 s · requisições: **12488** (+404 no setup) · vazão média: **68,5 req/s**
- Iterações: 2161 · VUs ativos (máx.): 29 · VUs alocados (máx.): 40 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 302 | 18,1 | 20,3 | 28,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 302 | 0,8 | 1,7 | 5,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 302 | 18,7 | 21,8 | 30,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 992 | 1,2 | 1,7 | 21,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 927 | 0,8 | 1,3 | 19,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 992 | 0,6 | 1,1 | 20,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 867 | 0,8 | 1,3 | 3,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 757 | 51,7 | 54,2 | 69,3 | 91,41% (692) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `orders_get` | GET /orders/{id} | 65 | 0,9 | 1,3 | 3,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 757 | 52,3 | 62,7 | 70,1 | 28,01% (212) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `products_get` | GET /products/{id} | 1624 | 0,9 | 1,7 | 20,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 1102 | 688,0 | 802,2 | 2501,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 1573 | 1,2 | 2,5 | 28,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 1624 | 1579,9 | 2003,5 | 2029,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ❌ viola | ✅ ok |
| `users_me` | GET /users/me | 302 | 0,6 | 1,2 | 4,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Endpoints que violam o SLO (4):** `orders_create` (erros 91,41%); `orders_list` (erros 28,01%); `products_list` (média 688,0 ms); `search_products` (média 1579,9 ms)

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 | 503 |
|---|---:|---:|---:|---:|
| `auth_login` | 302 | 0 | 0 | 0 |
| `auth_me` | 302 | 0 | 0 | 0 |
| `auth_register` | 0 | 302 | 0 | 0 |
| `cart_add_item` | 0 | 992 | 0 | 0 |
| `cart_clear` | 0 | 0 | 927 | 0 |
| `cart_get` | 992 | 0 | 0 | 0 |
| `categories_list` | 867 | 0 | 0 | 0 |
| `orders_create` | 0 | 65 | 0 | 692 |
| `orders_get` | 65 | 0 | 0 | 0 |
| `orders_list` | 545 | 0 | 0 | 212 |
| `products_get` | 1624 | 0 | 0 | 0 |
| `products_list` | 1102 | 0 | 0 | 0 |
| `products_stock` | 1573 | 0 | 0 | 0 |
| `search_products` | 1624 | 0 | 0 | 0 |
| `users_me` | 302 | 0 | 0 | 0 |

## Linha do tempo dos endpoints que violaram o SLO (janelas de 15 s)

| t (s) | req/s | orders_create erros | orders_list erros | products_list média (ms) | search_products média (ms) |
|---:|---:|---:|---:|---:|---:|
| 0 | 60,9 | 90,00% | 32,00% | 525 | 1053 |
| 15 | 69,7 | 88,71% | 27,42% | 713 | 1621 |
| 30 | 70,1 | 88,57% | 22,86% | 754 | 1803 |
| 45 | 71,9 | 91,78% | 21,92% | 806 | 1844 |
| 60 | 68,9 | 85,96% | 24,56% | 701 | 1583 |
| 75 | 69,9 | 96,83% | 33,87% | 680 | 1552 |
| 90 | 69,3 | 84,85% | 34,85% | 721 | 1645 |
| 105 | 69,3 | 93,22% | 28,33% | 641 | 1577 |
| 120 | 67,5 | 94,92% | 28,81% | 703 | 1566 |
| 135 | 67,9 | 94,34% | 16,98% | 647 | 1329 |
| 150 | 67,1 | 95,08% | 33,33% | 684 | 1597 |
| 165 | 73,6 | 92,11% | 31,17% | 699 | 1716 |
| 180 | 6,7 | 100,00% | 25,00% | 682 | 1484 |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 235 | 714,1 | 805,7 |
| cadastro | sucesso | 302 | 38,3 | 43,4 |
| compra | falha | 712 | 1720,9 | 2142,0 |
| compra | sucesso | 45 | 1765,1 | 2137,1 |
| navegacao | sucesso | 867 | 2233,8 | 2806,7 |

## Métricas de negócio

- `usuarios_cadastrados`: 302
- `pedidos_criados`: 65
- `itens_adicionados_carrinho`: 992
- `reuso_token_jwt`: 5094
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 65 pedidos, média R$ 2492,06

## Recursos durante a carga (36 amostras de 5 s)

- CPU do processo da API: média 10%, máx. 15% (100% = 1 núcleo)
- Memória (RSS) da API: máx. 102 MB
- CPU total da máquina (k6 + API): média 9%, máx. 11%
- Antes da carga (setup: cadastro/login das contas, bcrypt): CPU da API até 93%

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 18,1 | não | 0,00% | não |
| `auth_me` | 0,8 | não | 0,00% | não |
| `auth_register` | 18,7 | não | 0,00% | não |
| `cart_add_item` | 1,2 | não | 0,00% | não |
| `cart_clear` | 0,8 | não | 0,00% | não |
| `cart_get` | 0,6 | não | 0,00% | não |
| `categories_list` | 0,8 | não | 0,00% | não |
| `orders_create` | 51,7 | não | 91,41% | sim |
| `orders_get` | 0,9 | não | 0,00% | não |
| `orders_list` | 52,3 | não | 28,01% | sim |
| `products_get` | 0,9 | não | 0,00% | não |
| `products_list` | 688,0 | sim | 0,00% | não |
| `products_stock` | 1,2 | não | 0,00% | não |
| `search_products` | 1579,9 | sim | 0,00% | não |
| `users_me` | 0,6 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
- `dropped_iterations`: 0 · threshold violado? não
