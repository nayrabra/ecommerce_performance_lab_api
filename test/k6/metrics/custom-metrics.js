// =============================================================================
// Métricas customizadas (requisito 10): Trend, Rate e Counter
// =============================================================================

import { Counter, Rate, Trend } from 'k6/metrics';

// --- Rate: classificação de cada resposta (uma amostra por requisição) -----
// As três taxas são mutuamente exclusivas. Toda amostra leva a tag `endpoint`,
// o que permite thresholds por endpoint (ex.: erros_aplicacao{endpoint:orders_create}).
//   erros_aplicacao   → 5xx, status inesperado fora da faixa 4xx, ou resposta
//                        de sucesso cujo conteúdo viola o contrato
//   erros_script      → 4xx: a API rejeitou o que o script enviou
//   falhas_transporte → sem resposta HTTP (timeout, conexão recusada/resetada)
export const errosAplicacao = new Rate('erros_aplicacao');
export const errosScript = new Rate('erros_script');
export const falhasTransporte = new Rate('falhas_transporte');

// --- Trend -------------------------------------------------------------------
// Soma dos tempos de resposta de uma jornada inteira, SEM o think time
// (é o tempo que o usuário passa esperando a API). Tags: jornada, resultado.
export const duracaoJornada = new Trend('duracao_jornada', true);
// Valor (R$) de cada pedido criado com sucesso.
export const valorPedido = new Trend('valor_pedido');

// --- Counter -----------------------------------------------------------------
export const usuariosCadastrados = new Counter('usuarios_cadastrados');
export const pedidosCriados = new Counter('pedidos_criados');
export const itensAdicionadosCarrinho = new Counter('itens_adicionados_carrinho');
// Requisições autenticadas feitas com um JWT obtido em um login anterior
// (setup ou iteração anterior), sem novo login.
export const reusoTokenJwt = new Counter('reuso_token_jwt');
// Compras não iniciadas porque o produto estava na reserva mínima de estoque.
export const comprasEvitadasPorEstoque = new Counter('compras_evitadas_por_estoque');
