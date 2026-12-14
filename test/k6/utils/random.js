// Utilitários de aleatoriedade usados pelas jornadas e geradores de dados.

export function inteiroAleatorio(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Funciona com arrays comuns e com SharedArray (índice + length).
export function escolher(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

export function tokenAleatorio(tamanho = 6) {
  const alfabeto = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < tamanho; i++) token += alfabeto[Math.floor(Math.random() * alfabeto.length)];
  return token;
}

// Recebe { nome: peso } e devolve um nome com probabilidade proporcional ao peso.
export function escolherPorPeso(pesos) {
  const entradas = Object.entries(pesos).filter(([, peso]) => peso > 0);
  const total = entradas.reduce((soma, [, peso]) => soma + peso, 0);
  let sorteio = Math.random() * total;
  for (const [nome, peso] of entradas) {
    if (sorteio < peso) return nome;
    sorteio -= peso;
  }
  return entradas[entradas.length - 1][0];
}
