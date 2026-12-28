#!/usr/bin/env bash
# SCA com Trivy: pacotes vulneráveis, segredos e configuração insegura.
# Falha se houver achado HIGH ou CRITICAL.
source "$(dirname "${BASH_SOURCE[0]}")/comum.sh"

rm -f relatorios/sca.*
montar "" /src ro
PROJETO=("${MONTAGEM[@]}")
montar relatorios /r
docker run --rm "${PROJETO[@]}" "${MONTAGEM[@]}" -v ejr-trivy-cache:/root/.cache/trivy \
  "$IMAGEM_TRIVY" fs --scanners vuln,secret,misconfig \
  --severity HIGH,CRITICAL --no-progress --timeout 15m \
  --skip-dirs /src/.git --skip-dirs /src/relatorios \
  --format json --output /r/sca.json /src

# O mesmo resultado em tabela; é este comando que reprova.
STATUS=0
docker run --rm "${MONTAGEM[@]}" "$IMAGEM_TRIVY" convert \
  --scanners vuln,secret,misconfig \
  --format table --exit-code 1 --output /r/sca.txt /r/sca.json || STATUS=$?
cat relatorios/sca.txt
exit "$STATUS"
