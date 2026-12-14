// Informações de execução que também funcionam dentro do setup(), onde
// parte de k6/execution não está disponível.

import exec from 'k6/execution';

export function vuAtual() {
  try {
    return exec.vu.idInTest || 0;
  } catch (e) {
    return 0;
  }
}

export function iteracaoAtual() {
  try {
    return exec.vu.iterationInScenario;
  } catch (e) {
    return -1;
  }
}

export function cenarioAtual() {
  try {
    return exec.scenario.name;
  } catch (e) {
    return 'setup';
  }
}
