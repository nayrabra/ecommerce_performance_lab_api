#!/bin/sh
# =============================================================================
# Executa um teste da suíte k6 e guarda as evidências em
# test/k6/results/<AAAAMMDD-HHMMSS>_<teste>/
#
#   dashboard.html           web dashboard nativo do k6 (K6_WEB_DASHBOARD_EXPORT)
#   resumo.json              resumo de fim de teste (--summary-export)
#   metricas-brutas.json.gz  todas as amostras (--out json)
#   k6-saida.log             saída do k6, incluindo o resumo com os thresholds
#   k6-console.log           logs do script (falhas amostradas, setup)
#   execucao.txt             configuração usada, versão do k6, código de saída
#   relatorio-slo.md         tabela por endpoint x SLO (gerada se houver Node)
#   api.log.gz, recursos.csv somente com INICIAR_API=1
#
# Uso:
#   test/k6/scripts/run.sh <smoke|fechado|aberto> [argumentos extras do k6]
#
# Exemplos:
#   test/k6/scripts/run.sh smoke
#   CLOSED_VUS=80 STEADY=2m test/k6/scripts/run.sh fechado
#   test/k6/scripts/run.sh aberto -e OPEN_RATE=20
#   INICIAR_API=1 test/k6/scripts/run.sh fechado   # sobe uma API limpa só p/ o teste
#
# Código de saída = código do k6. 99 significa "thresholds violados": é o
# resultado esperado quando a API não atende aos SLOs, e todas as evidências
# são geradas mesmo assim.
# Compatível com sh POSIX (funciona no container Alpine do grafana/k6).
# =============================================================================
set -eu

uso() {
  cat <<'TEXTO'
Uso: test/k6/scripts/run.sh <smoke|fechado|aberto> [argumentos extras do k6]

  smoke    1 VU passando por todas as jornadas (valida o script)
  fechado  modelo fechado: ramping-vus com stages e think time
  aberto   modelo aberto: constant-arrival-rate

Exemplos:
  test/k6/scripts/run.sh smoke
  CLOSED_VUS=80 STEADY=2m test/k6/scripts/run.sh fechado
  test/k6/scripts/run.sh aberto -e OPEN_RATE=20
  INICIAR_API=1 test/k6/scripts/run.sh fechado
TEXTO
}

if [ $# -lt 1 ]; then uso; exit 2; fi
TESTE="$1"
shift
case "$TESTE" in
  smoke) SCRIPT="tests/smoke.test.js" ;;
  fechado) SCRIPT="tests/carga-modelo-fechado.test.js" ;;
  aberto) SCRIPT="tests/carga-modelo-aberto.test.js" ;;
  -h | --help) uso; exit 0 ;;
  *) echo "Teste desconhecido: $TESTE" >&2; uso; exit 2 ;;
esac

case "$0" in
  */*) PASTA_SCRIPTS=${0%/*} ;;
  *) PASTA_SCRIPTS=. ;;
esac
SUITE_DIR=$(cd "$PASTA_SCRIPTS/.." && pwd)
RAIZ_PROJETO=$(cd "$SUITE_DIR/../.." && pwd)
if [ ! -f "$SUITE_DIR/tests/smoke.test.js" ]; then
  echo "Não encontrei a suíte em $SUITE_DIR (esperado: test/k6/tests/)." >&2
  exit 2
fi
cd "$SUITE_DIR"

if ! command -v k6 >/dev/null 2>&1; then
  echo "k6 não encontrado no PATH. Instale: https://grafana.com/docs/k6/latest/set-up/install-k6/" >&2
  exit 127
fi

agora() { date '+%Y-%m-%dT%H:%M:%S%z'; }

CARIMBO=$(date '+%Y%m%d-%H%M%S')
SAIDA="results/${CARIMBO}_${TESTE}"
mkdir -p "$SAIDA"

export K6_WEB_DASHBOARD=true
export K6_WEB_DASHBOARD_EXPORT="$SAIDA/dashboard.html"
export K6_NO_USAGE_REPORT=true

# --- API local opcional (estado limpo a cada execução) -----------------------
API_PID=""
AMOSTRADOR_PID=""
encerrar() {
  [ -n "$AMOSTRADOR_PID" ] && kill "$AMOSTRADOR_PID" 2>/dev/null || true
  if [ -n "$API_PID" ]; then
    kill "$API_PID" 2>/dev/null || true
    wait "$API_PID" 2>/dev/null || true
    [ -f "$SAIDA/api.log" ] && gzip -f "$SAIDA/api.log"
  fi
}
trap encerrar EXIT
trap 'exit 130' INT TERM

consultar() {
  if command -v curl >/dev/null 2>&1; then curl -fsS -m 2 "$1" >/dev/null 2>&1
  else wget -q -T 2 -O /dev/null "$1" >/dev/null 2>&1; fi
}

# Amostra a cada 5 s o uso de CPU/memória do processo da API e a CPU total da
# máquina (Linux, via /proc). Serve para separar lentidão da API de saturação
# do host onde k6 e API dividem os mesmos núcleos.
amostrar_recursos() {
  pid=$1
  arquivo=$2
  hz=$(getconf CLK_TCK 2>/dev/null || echo 100)
  echo "timestamp,api_cpu_pct,api_rss_mb,host_cpu_pct" >"$arquivo"
  anterior_api=""
  anterior_total=""
  anterior_ocioso=""
  while kill -0 "$pid" 2>/dev/null; do
    api_ticks=$(awk '{print $14 + $15}' "/proc/$pid/stat" 2>/dev/null || echo "")
    rss_kb=$(awk '/^VmRSS/ {print $2}' "/proc/$pid/status" 2>/dev/null || echo 0)
    set -- $(awk '/^cpu / {total = 0; for (i = 2; i <= NF; i++) total += $i; print total, $5 + $6}' /proc/stat)
    total=$1
    ocioso=$2
    if [ -n "$anterior_api" ] && [ -n "$api_ticks" ]; then
      api_pct=$(((api_ticks - anterior_api) * 100 / (hz * 5)))
      delta_total=$((total - anterior_total))
      host_pct=0
      [ "$delta_total" -gt 0 ] && host_pct=$(((delta_total - (ocioso - anterior_ocioso)) * 100 / delta_total))
      echo "$(date '+%Y-%m-%dT%H:%M:%S%z'),$api_pct,$((rss_kb / 1024)),$host_pct" >>"$arquivo"
    fi
    anterior_api=$api_ticks
    anterior_total=$total
    anterior_ocioso=$ocioso
    sleep 5
  done
}

if [ "${INICIAR_API:-0}" = "1" ]; then
  case "${BASE_URL:-http://localhost:3000}" in
    http://localhost:3000 | http://127.0.0.1:3000) ;;
    *) echo "INICIAR_API=1 só funciona com BASE_URL=http://localhost:3000" >&2; exit 2 ;;
  esac
  if consultar "http://localhost:3000/status"; then
    echo "Já existe algo respondendo em localhost:3000. Pare a API atual ou rode sem INICIAR_API=1." >&2
    exit 2
  fi
  [ -d "$RAIZ_PROJETO/node_modules" ] || (cd "$RAIZ_PROJETO" && npm ci --omit=dev)
  (cd "$RAIZ_PROJETO" && exec node src/server.js) >"$SAIDA/api.log" 2>&1 &
  API_PID=$!
  tentativas=0
  until consultar "http://localhost:3000/status"; do
    tentativas=$((tentativas + 1))
    if [ "$tentativas" -ge 60 ] || ! kill -0 "$API_PID" 2>/dev/null; then
      echo "A API não subiu. Veja $SAIDA/api.log" >&2
      exit 1
    fi
    sleep 0.5
  done
  echo "API iniciada (pid $API_PID) com estado limpo."
  if [ -r "/proc/$API_PID/stat" ]; then
    amostrar_recursos "$API_PID" "$SAIDA/recursos.csv" &
    AMOSTRADOR_PID=$!
  fi
fi

# --- Metadados da execução (sem senhas) --------------------------------------
{
  echo "teste=$TESTE"
  echo "script=test/k6/$SCRIPT"
  echo "inicio=$(agora)"
  echo "k6=$(k6 version 2>/dev/null | head -n 1)"
  echo "host=$(uname -srm) cpus=$(getconf _NPROCESSORS_ONLN 2>/dev/null || echo '?')"
  echo "api_iniciada_pelo_script=${INICIAR_API:-0}"
  echo "BASE_URL=${BASE_URL:-http://localhost:3000 (padrão)}"
  for variavel in CLOSED_VUS RAMP_UP STEADY RAMP_DOWN THINK_TIME_MIN THINK_TIME_MAX \
    OPEN_RATE OPEN_TIME_UNIT OPEN_DURATION OPEN_PREALLOCATED_VUS OPEN_MAX_VUS \
    SMOKE_VUS SMOKE_ITERATIONS SMOKE_THINK_TIME_MIN SMOKE_THINK_TIME_MAX \
    MIX_CADASTRO MIX_NAVEGACAO MIX_COMPRA MIX_ABANDONO STOCK_RESERVE PAUSA_POS_SETUP HTTP_TIMEOUT ADMIN_EMAIL; do
    eval "valor=\${$variavel:-}"
    [ -n "$valor" ] && echo "$variavel=$valor"
  done
  echo "argumentos_extras=$(echo "$*" | sed -E 's/(PASSWORD=)[^ ]*/\1***/g')"
} >"$SAIDA/execucao.txt"

# --- Execução ------------------------------------------------------------------
echo "Executando $SCRIPT → $SAIDA"
set +e
{
  k6 run \
    --summary-export "$SAIDA/resumo.json" \
    --out "json=$SAIDA/metricas-brutas.json.gz" \
    --console-output "$SAIDA/k6-console.log" \
    "$@" "$SCRIPT" 2>&1
  echo $? >"$SAIDA/.codigo"
} | tee "$SAIDA/k6-saida.log"
CODIGO=$(cat "$SAIDA/.codigo" 2>/dev/null || echo 1)
rm -f "$SAIDA/.codigo"
set -e

{
  echo "fim=$(agora)"
  echo "codigo_saida_k6=$CODIGO"
} >>"$SAIDA/execucao.txt"

encerrar
API_PID=""
AMOSTRADOR_PID=""

if command -v node >/dev/null 2>&1; then
  node scripts/relatorio-slo.mjs "$SAIDA" >/dev/null && echo "Relatório por endpoint: $SAIDA/relatorio-slo.md" ||
    echo "Aviso: não foi possível gerar o relatório por endpoint." >&2
else
  echo "Node não encontrado aqui; para o relatório por endpoint rode: node test/k6/scripts/relatorio-slo.mjs test/k6/$SAIDA"
fi

case "$CODIGO" in
  0) echo "Resultado: todos os thresholds foram atendidos." ;;
  99) echo "Resultado: thresholds VIOLADOS (código 99). Evidências salvas em $SAIDA." ;;
  108) echo "Resultado: teste abortado no setup (código 108). Veja $SAIDA/k6-console.log." ;;
  *) echo "Resultado: k6 terminou com código $CODIGO. Veja $SAIDA/k6-saida.log." ;;
esac

# No container (root), devolve os arquivos ao dono da pasta montada.
if [ "$(id -u)" = "0" ]; then
  dono=$(stat -c '%u:%g' "$SUITE_DIR" 2>/dev/null || echo "")
  if [ -n "$dono" ] && [ "$dono" != "0:0" ]; then chown -R "$dono" "$SAIDA" 2>/dev/null || true; fi
fi

exit "$CODIGO"
