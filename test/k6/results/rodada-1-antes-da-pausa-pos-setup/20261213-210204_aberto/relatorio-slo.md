# Relatório por endpoint — carga-modelo-aberto

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-13T21:02:05-0300 → 2026-12-13T21:04:13-0300 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **99**
- Janela com tráfego: 119 s · requisições: **718** (+404 no setup) · vazão média: **6,0 req/s**
- Iterações: 120 · VUs ativos (máx.): 0 · VUs alocados (máx.): 40 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 18 | 18,5 | 22,9 | 24,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 18 | 0,9 | 1,4 | 3,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 18 | 18,6 | 21,0 | 21,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 60 | 1,1 | 1,5 | 4,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 12 | 0,5 | 0,7 | 0,7 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 60 | 0,6 | 0,9 | 1,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 42 | 1,0 | 1,4 | 2,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 49 | 51,4 | 51,9 | 52,8 | 2,04% (1) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `orders_get` | GET /orders/{id} | 48 | 1,0 | 1,4 | 6,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 49 | 51,4 | 52,2 | 53,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_get` | GET /products/{id} | 91 | 0,8 | 1,2 | 2,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 53 | 54,4 | 52,3 | 203,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 91 | 0,7 | 1,2 | 8,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 91 | 52,2 | 53,1 | 53,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `users_me` | GET /users/me | 18 | 0,8 | 1,3 | 2,2 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Endpoints que violam o SLO (1):** `orders_create` (erros 2,04%)

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 | 503 |
|---|---:|---:|---:|---:|
| `auth_login` | 18 | 0 | 0 | 0 |
| `auth_me` | 18 | 0 | 0 | 0 |
| `auth_register` | 0 | 18 | 0 | 0 |
| `cart_add_item` | 0 | 60 | 0 | 0 |
| `cart_clear` | 0 | 0 | 12 | 0 |
| `cart_get` | 60 | 0 | 0 | 0 |
| `categories_list` | 42 | 0 | 0 | 0 |
| `orders_create` | 0 | 48 | 0 | 1 |
| `orders_get` | 48 | 0 | 0 | 0 |
| `orders_list` | 49 | 0 | 0 | 0 |
| `products_get` | 91 | 0 | 0 | 0 |
| `products_list` | 53 | 0 | 0 | 0 |
| `products_stock` | 91 | 0 | 0 | 0 |
| `search_products` | 91 | 0 | 0 | 0 |
| `users_me` | 18 | 0 | 0 | 0 |

## Linha do tempo dos endpoints que violaram o SLO (janelas de 15 s)

| t (s) | req/s | orders_create erros |
|---:|---:|---:|
| 0 | 0,7 | – |
| 15 | 6,5 | 12,50% |
| 30 | 5,5 | 0,00% |
| 45 | 6,9 | 0,00% |
| 60 | 6,1 | 0,00% |
| 75 | 4,9 | 0,00% |
| 90 | 6,3 | 0,00% |
| 105 | 6,3 | 0,00% |
| 120 | 4,7 | 0,00% |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 11 | 54,2 | 55,0 |
| cadastro | sucesso | 18 | 38,8 | 44,9 |
| compra | falha | 1 | 158,5 | 158,5 |
| compra | sucesso | 48 | 159,0 | 161,8 |
| navegacao | sucesso | 42 | 109,9 | 109,4 |

## Métricas de negócio

- `usuarios_cadastrados`: 18
- `pedidos_criados`: 48
- `itens_adicionados_carrinho`: 60
- `reuso_token_jwt`: 314
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 48 pedidos, média R$ 2172,49

## Recursos durante a carga (23 amostras de 5 s)

- CPU do processo da API: média 1%, máx. 2% (100% = 1 núcleo)
- Memória (RSS) da API: máx. 69 MB
- CPU total da máquina (k6 + API): média 1%, máx. 2%
- Antes da carga (setup: cadastro/login das contas, bcrypt): CPU da API até 93%

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 18,5 | não | 0,00% | não |
| `auth_me` | 0,9 | não | 0,00% | não |
| `auth_register` | 18,6 | não | 0,00% | não |
| `cart_add_item` | 1,1 | não | 0,00% | não |
| `cart_clear` | 0,5 | não | 0,00% | não |
| `cart_get` | 0,6 | não | 0,00% | não |
| `categories_list` | 1,0 | não | 0,00% | não |
| `orders_create` | 51,4 | não | 2,04% | sim |
| `orders_get` | 1,0 | não | 0,00% | não |
| `orders_list` | 51,4 | não | 0,00% | não |
| `products_get` | 0,8 | não | 0,00% | não |
| `products_list` | 54,4 | não | 0,00% | não |
| `products_stock` | 0,7 | não | 0,00% | não |
| `search_products` | 52,2 | não | 0,00% | não |
| `users_me` | 0,8 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
- `dropped_iterations`: 0 · threshold violado? não
