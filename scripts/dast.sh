#!/usr/bin/env bash
# DAST com ZAP.
# Uso: scripts/dast.sh [basico|completo] [url]
#   basico    só observa as respostas (padrão)
#   completo  simula ataques; aceito somente contra a cópia local
# Sem URL, sobe uma cópia local do jogo e analisa essa cópia.
source "$(dirname "${BASH_SOURCE[0]}")/comum.sh"

MODO="${1:-basico}"
ALVO="${2:-}"
REDE=(--add-host host.docker.internal:host-gateway)

case "$MODO" in
  basico) SCRIPT=zap-baseline.py ;;
  completo) SCRIPT=zap-full-scan.py ;;
  *) echo "Modo inválido: $MODO (use basico ou completo)" >&2; exit 64 ;;
esac

if [[ "$MODO" == completo && -n "$ALVO" ]]; then
  echo "A verificação completa simula ataques e só roda contra a cópia local." >&2
  exit 64
fi

if [[ -z "$ALVO" ]]; then
  if curl -s http://127.0.0.1:4173/ >/dev/null; then
    echo "A porta 4173 já está em uso. Feche o npm start e tente de novo." >&2
    exit 1
  fi
  # HOST=0.0.0.0 permite que o contêiner do ZAP alcance o servidor.
  HOST=0.0.0.0 PORT=4173 node scripts/servidor-local.mjs &
  SERVIDOR=$!
  trap 'kill "$SERVIDOR" 2>/dev/null || true' EXIT
  for _ in {1..20}; do
    curl -fs http://127.0.0.1:4173/ >/dev/null && break
    sleep 0.5
  done
  kill -0 "$SERVIDOR"
  curl -fsS http://127.0.0.1:4173/ >/dev/null
  ALVO=http://host.docker.internal:4173/
  # No Jenkins, o jogo roda no contêiner do Jenkins; o ZAP entra na rede dele.
  if [[ -n "${JENKINS_VOLUME:-}" ]]; then
    REDE=(--network "container:$HOSTNAME")
    ALVO=http://127.0.0.1:4173/
  fi
fi

OPCOES=()
if [[ -n "${VERCEL_AUTOMATION_BYPASS_SECRET:-}" ]]; then
  # Homologação fechada ao público: o ZAP envia o cabeçalho de acesso da Vercel.
  R='replacer.full_list(0)'
  OPCOES=(-z "-config $R.description=vercel -config $R.enabled=true -config $R.matchtype=REQ_HEADER -config $R.matchstr=x-vercel-protection-bypass -config $R.regex=false -config $R.replacement=$VERCEL_AUTOMATION_BYPASS_SECRET")
fi

cp .zap/regras.tsv relatorios/regras.tsv

# Códigos do ZAP: 0 limpo, 1 regra FAIL, 2 só avisos, 3 erro. Avisos não reprovam.
STATUS=0
montar relatorios /zap/wrk
docker run --rm "${REDE[@]}" "${MONTAGEM[@]}" "$IMAGEM_ZAP" "$SCRIPT" \
  -t "$ALVO" -c regras.tsv -j -m 2 \
  -r "dast-$MODO.html" -J "dast-$MODO.json" ${OPCOES[@]+"${OPCOES[@]}"} || STATUS=$?

[[ "$STATUS" == 2 ]] && STATUS=0
exit "$STATUS"
