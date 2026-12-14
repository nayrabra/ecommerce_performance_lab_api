# Relatório por endpoint — carga-modelo-aberto

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-13T21:24:33-0300 → 2026-12-13T21:26:43-0300 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **0**
- Janela com tráfego: 120 s · requisições: **707** (+404 no setup) · vazão média: **5,9 req/s**
- Iterações: 121 · VUs ativos (máx.): 0 · VUs alocados (máx.): 40 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 21 | 18,4 | 20,0 | 21,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 21 | 0,9 | 1,2 | 1,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 21 | 19,0 | 21,6 | 23,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 55 | 1,1 | 1,9 | 3,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 10 | 0,7 | 0,9 | 0,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 55 | 0,8 | 1,2 | 2,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 45 | 1,1 | 1,3 | 7,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 45 | 51,5 | 52,5 | 53,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_get` | GET /orders/{id} | 45 | 1,1 | 1,7 | 3,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 45 | 51,3 | 52,0 | 52,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_get` | GET /products/{id} | 90 | 0,8 | 1,3 | 5,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 55 | 51,5 | 52,2 | 53,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 88 | 0,7 | 1,4 | 4,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 90 | 52,4 | 53,3 | 54,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `users_me` | GET /users/me | 21 | 0,8 | 1,1 | 2,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Nenhum endpoint violou o SLO nesta execução.**

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 |
|---|---:|---:|---:|
| `auth_login` | 21 | 0 | 0 |
| `auth_me` | 21 | 0 | 0 |
| `auth_register` | 0 | 21 | 0 |
| `cart_add_item` | 0 | 55 | 0 |
| `cart_clear` | 0 | 0 | 10 |
| `cart_get` | 55 | 0 | 0 |
| `categories_list` | 45 | 0 | 0 |
| `orders_create` | 0 | 45 | 0 |
| `orders_get` | 45 | 0 | 0 |
| `orders_list` | 45 | 0 | 0 |
| `products_get` | 90 | 0 | 0 |
| `products_list` | 55 | 0 | 0 |
| `products_stock` | 88 | 0 | 0 |
| `search_products` | 90 | 0 | 0 |
| `users_me` | 21 | 0 | 0 |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 10 | 54,8 | 56,2 |
| cadastro | sucesso | 21 | 38,9 | 43,8 |
| compra | sucesso | 45 | 159,7 | 164,1 |
| navegacao | sucesso | 45 | 106,5 | 109,0 |

## Métricas de negócio

- `usuarios_cadastrados`: 21
- `pedidos_criados`: 45
- `itens_adicionados_carrinho`: 55
- `reuso_token_jwt`: 297
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 45 pedidos, média R$ 2843,01

## Recursos durante a carga (23 amostras de 5 s)

- CPU do processo da API: média 1%, máx. 2% (100% = 1 núcleo)
- Memória (RSS) da API: máx. 69 MB
- CPU total da máquina (k6 + API): média 1%, máx. 3%
- Antes da carga (setup: cadastro/login das contas, bcrypt): CPU da API até 93%

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 18,4 | não | 0,00% | não |
| `auth_me` | 0,9 | não | 0,00% | não |
| `auth_register` | 19,0 | não | 0,00% | não |
| `cart_add_item` | 1,1 | não | 0,00% | não |
| `cart_clear` | 0,7 | não | 0,00% | não |
| `cart_get` | 0,8 | não | 0,00% | não |
| `categories_list` | 1,1 | não | 0,00% | não |
| `orders_create` | 51,5 | não | 0,00% | não |
| `orders_get` | 1,1 | não | 0,00% | não |
| `orders_list` | 51,3 | não | 0,00% | não |
| `products_get` | 0,8 | não | 0,00% | não |
| `products_list` | 51,5 | não | 0,00% | não |
| `products_stock` | 0,7 | não | 0,00% | não |
| `search_products` | 52,4 | não | 0,00% | não |
| `users_me` | 0,8 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
- `dropped_iterations`: 0 · threshold violado? não
