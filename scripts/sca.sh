#!/usr/bin/env bash
# SCA com Trivy: pacotes vulneráveis, segredos e configuração insegura.
# Falha se houver achado HIGH ou CRITICAL.
source "$(dirname "${BASH_SOURCE[0]}")/comum.sh"

docker run --rm -v "$RAIZ:/src:ro" -v ejr-trivy-cache:/root/.cache/trivy \
  "$IMAGEM_TRIVY" fs --scanners vuln,secret,misconfig \
  --severity HIGH,CRITICAL --exit-code 1 --no-progress --timeout 15m \
  --skip-dirs /src/.git --skip-dirs /src/relatorios /src
