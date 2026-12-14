# Relatório por endpoint — carga-modelo-aberto

Gerado por `test/k6/scripts/relatorio-slo.mjs` a partir de `metricas-brutas.json.gz` (amostras da fase de carga; o setup fica de fora).

- Execução: 2026-12-13T21:22:23-0300 → 2026-12-13T21:24:32-0300 · k6 v1.8.3 (commit/58bbfd8e48, go1.26.11, linux/amd64) · código de saída do k6: **99**
- Janela com tráfego: 120 s · requisições: **2720** (+404 no setup) · vazão média: **22,7 req/s**
- Iterações: 481 · VUs ativos (máx.): 0 · VUs alocados (máx.): 40 · dropped_iterations: **0**

## SLO por endpoint (média ≤ 400 ms · erros da aplicação ≤ 1%)

| Endpoint | Rota | Req. | Média (ms) | p95 (ms) | Máx (ms) | Erros aplicação | Erros script | Falhas transporte | SLO média | SLO erros |
|---|---|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|
| `auth_login` | POST /auth/login | 80 | 18,3 | 20,3 | 21,1 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_me` | GET /auth/me | 80 | 0,8 | 1,1 | 1,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `auth_register` | POST /auth/register | 80 | 18,9 | 21,9 | 27,3 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_add_item` | POST /cart/items | 228 | 1,1 | 1,7 | 3,0 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_clear` | DELETE /cart | 215 | 0,8 | 1,1 | 6,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `cart_get` | GET /cart | 228 | 0,7 | 1,2 | 3,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `categories_list` | GET /categories | 173 | 0,9 | 1,3 | 6,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_create` | POST /orders | 159 | 51,4 | 52,0 | 53,3 | 91,82% (146) | 0,00% (0) | 0,00% (0) | ✅ ok | ❌ viola |
| `orders_get` | GET /orders/{id} | 13 | 1,1 | 1,5 | 1,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `orders_list` | GET /orders | 159 | 51,3 | 51,9 | 55,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_get` | GET /products/{id} | 332 | 0,8 | 1,2 | 7,4 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_list` | GET /products | 242 | 51,4 | 52,3 | 55,5 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `products_stock` | GET /products/{id}/stock | 319 | 0,7 | 1,0 | 7,8 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `search_products` | GET /search/products | 332 | 51,9 | 52,9 | 55,9 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |
| `users_me` | GET /users/me | 80 | 0,7 | 0,9 | 5,6 | 0,00% (0) | 0,00% (0) | 0,00% (0) | ✅ ok | ✅ ok |

**Endpoints que violam o SLO (1):** `orders_create` (erros 91,82%)

## Status HTTP por endpoint

| Endpoint | 200 | 201 | 204 | 503 |
|---|---:|---:|---:|---:|
| `auth_login` | 80 | 0 | 0 | 0 |
| `auth_me` | 80 | 0 | 0 | 0 |
| `auth_register` | 0 | 80 | 0 | 0 |
| `cart_add_item` | 0 | 228 | 0 | 0 |
| `cart_clear` | 0 | 0 | 215 | 0 |
| `cart_get` | 228 | 0 | 0 | 0 |
| `categories_list` | 173 | 0 | 0 | 0 |
| `orders_create` | 0 | 13 | 0 | 146 |
| `orders_get` | 13 | 0 | 0 | 0 |
| `orders_list` | 159 | 0 | 0 | 0 |
| `products_get` | 332 | 0 | 0 | 0 |
| `products_list` | 242 | 0 | 0 | 0 |
| `products_stock` | 319 | 0 | 0 | 0 |
| `search_products` | 332 | 0 | 0 | 0 |
| `users_me` | 80 | 0 | 0 | 0 |

## Linha do tempo dos endpoints que violaram o SLO (janelas de 15 s)

| t (s) | req/s | orders_create erros |
|---:|---:|---:|
| 0 | 18,8 | 94,12% |
| 15 | 23,3 | 86,36% |
| 30 | 21,6 | 100,00% |
| 45 | 22,9 | 90,91% |
| 60 | 22,3 | 78,95% |
| 75 | 23,3 | 95,65% |
| 90 | 22,5 | 94,44% |
| 105 | 22,8 | 95,00% |
| 120 | 3,9 | 100,00% |

## Jornadas (tempo de espera = soma dos tempos de resposta, sem think time)

| Jornada | Resultado | Execuções | Média (ms) | p95 (ms) |
|---|---|---:|---:|---:|
| abandono_carrinho | sucesso | 69 | 54,1 | 55,7 |
| cadastro | sucesso | 80 | 38,7 | 43,4 |
| compra | falha | 146 | 158,7 | 162,1 |
| compra | sucesso | 13 | 158,4 | 161,4 |
| navegacao | sucesso | 173 | 105,5 | 108,0 |

## Métricas de negócio

- `usuarios_cadastrados`: 80
- `pedidos_criados`: 13
- `itens_adicionados_carrinho`: 228
- `reuso_token_jwt`: 1162
- `compras_evitadas_por_estoque`: 0
- `valor_pedido`: 13 pedidos, média R$ 3104,76

## Recursos durante a carga (23 amostras de 5 s)

- CPU do processo da API: média 4%, máx. 7% (100% = 1 núcleo)
- Memória (RSS) da API: máx. 98 MB
- CPU total da máquina (k6 + API): média 4%, máx. 5%
- Antes da carga (setup: cadastro/login das contas, bcrypt): CPU da API até 94%

## Conferência com o resumo do k6 (resumo.json)

No `--summary-export`, cada threshold vale `true` quando foi **violado** e `false` quando foi atendido.

| Endpoint | avg k6 (ms) | threshold avg violado? | rate erros_aplicacao k6 | threshold rate violado? |
|---|---:|:---:|---:|:---:|
| `auth_login` | 18,3 | não | 0,00% | não |
| `auth_me` | 0,8 | não | 0,00% | não |
| `auth_register` | 18,9 | não | 0,00% | não |
| `cart_add_item` | 1,1 | não | 0,00% | não |
| `cart_clear` | 0,8 | não | 0,00% | não |
| `cart_get` | 0,7 | não | 0,00% | não |
| `categories_list` | 0,9 | não | 0,00% | não |
| `orders_create` | 51,4 | não | 91,82% | sim |
| `orders_get` | 1,1 | não | 0,00% | não |
| `orders_list` | 51,3 | não | 0,00% | não |
| `products_get` | 0,8 | não | 0,00% | não |
| `products_list` | 51,4 | não | 0,00% | não |
| `products_stock` | 0,7 | não | 0,00% | não |
| `search_products` | 51,9 | não | 0,00% | não |
| `users_me` | 0,7 | não | 0,00% | não |
- `erros_script`: 0,00% · threshold violado? não
- `falhas_transporte`: 0,00% · threshold violado? não
- `dropped_iterations`: 0 · threshold violado? não
