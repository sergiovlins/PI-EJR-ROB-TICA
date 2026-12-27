#!/usr/bin/env bash
# Verificação de saúde, somente leitura. Uso: scripts/verificar-site.sh <url>
set -euo pipefail

URL="${1:?Informe a URL}"
URL="${URL%/}"
EXTRA=()
if [[ -n "${VERCEL_AUTOMATION_BYPASS_SECRET:-}" ]]; then
  EXTRA=(-H "x-vercel-protection-bypass: $VERCEL_AUTOMATION_BYPASS_SECRET")
fi
baixar() { curl -fsS --retry 5 --retry-all-errors --max-time 20 ${EXTRA[@]+"${EXTRA[@]}"} "$@"; }

pagina="$(baixar "$URL/")"
grep -q '<title>Jornada Maker' <<<"$pagina" || { echo "A página não é a do jogo" >&2; exit 1; }

bundle="$(grep -oE 'bundle/index-[A-Za-z0-9_-]+\.js' <<<"$pagina" | head -n 1)"
[[ -n "$bundle" ]] || { echo "Script principal não encontrado na página" >&2; exit 1; }
baixar -o /dev/null "$URL/$bundle"

cabecalhos="$(baixar -o /dev/null -D - "$URL/")"
for nome in content-security-policy x-content-type-options x-frame-options; do
  grep -qi "^$nome:" <<<"$cabecalhos" || { echo "Cabeçalho ausente: $nome" >&2; exit 1; }
done
echo "Site saudável: $URL"
