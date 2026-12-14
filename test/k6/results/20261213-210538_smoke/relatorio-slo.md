# Relatório por endpoint — smoke

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-13T21:05:39-0300 → 2026-12-13T21:06:12-0300 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **0**
- Janela com tráfego: 30 s · requisições: **42** (+6 no setup) · vazão média: **1,4 req/s**
- Iterações: 2 · VUs ativos (máx.): 1 · VUs alocados (máx.): 1 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 2 | 18,6 | 18,6 | 18,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 2 | 1,4 | 1,7 | 1,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 2 | 18,4 | 18,5 | 18,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 4 | 1,9 | 2,3 | 2,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 2 | 1,1 | 1,3 | 1,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 4 | 1,3 | 1,7 | 1,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 2 | 1,2 | 1,2 | 1,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 2 | 51,9 | 52,2 | 52,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_get` | GET /orders/{id} | 2 | 1,3 | 1,4 | 1,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 2 | 52,0 | 52,2 | 52,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_get` | GET /products/{id} | 4 | 1,4 | 1,8 | 1,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 4 | 52,2 | 52,8 | 52,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 4 | 1,2 | 1,5 | 1,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 4 | 53,1 | 53,6 | 53,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `users_me` | GET /users/me | 2 | 1,9 | 2,4 | 2,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Nenhum endpoint violou o SLO nesta execução.**

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 |
|---|---:|---:|---:|
| `auth_login` | 2 | 0 | 0 |
| `auth_me` | 2 | 0 | 0 |
| `auth_register` | 0 | 2 | 0 |
| `cart_add_item` | 0 | 4 | 0 |
| `cart_clear` | 0 | 0 | 2 |
| `cart_get` | 4 | 0 | 0 |
| `categories_list` | 2 | 0 | 0 |
| `orders_create` | 0 | 2 | 0 |
| `orders_get` | 2 | 0 | 0 |
| `orders_list` | 2 | 0 | 0 |
| `products_get` | 4 | 0 | 0 |
| `products_list` | 4 | 0 | 0 |
| `products_stock` | 4 | 0 | 0 |
| `search_products` | 4 | 0 | 0 |
| `users_me` | 2 | 0 | 0 |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 2 | 56,5 | 56,9 |
| cadastro | sucesso | 2 | 40,3 | 41,1 |
| compra | sucesso | 2 | 163,9 | 165,5 |
| navegacao | sucesso | 2 | 109,4 | 109,8 |

## Métricas de negócio

- `usuarios_cadastrados`: 2
- `pedidos_criados`: 2
- `itens_adicionados_carrinho`: 4
- `reuso_token_jwt`: 20
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 2 pedidos, média R$ 2595,14

## Recursos durante a carga (5 amostras de 5 s)

- CPU do processo da API: média 0%, máx. 1% (100% = 1 núcleo)
- Memória (RSS) da API: máx. 61 MB
- CPU total da máquina (k6 + API): média 0%, máx. 1%
- Antes da carga (setup: cadastro/login das contas, bcrypt): CPU da API até 1%

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 18,6 | não | 0,00% | não |
| `auth_me` | 1,4 | não | 0,00% | não |
| `auth_register` | 18,4 | não | 0,00% | não |
| `cart_add_item` | 1,9 | não | 0,00% | não |
| `cart_clear` | 1,1 | não | 0,00% | não |
| `cart_get` | 1,3 | não | 0,00% | não |
| `categories_list` | 1,2 | não | 0,00% | não |
| `orders_create` | 51,9 | não | 0,00% | não |
| `orders_get` | 1,3 | não | 0,00% | não |
| `orders_list` | 52,0 | não | 0,00% | não |
| `products_get` | 1,4 | não | 0,00% | não |
| `products_list` | 52,2 | não | 0,00% | não |
| `products_stock` | 1,2 | não | 0,00% | não |
| `search_products` | 53,1 | não | 0,00% | não |
| `users_me` | 1,9 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
- `checks`: 100,00% · threshold violado? não
