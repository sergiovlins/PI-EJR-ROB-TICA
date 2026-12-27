#!/usr/bin/env bash
# SAST com Semgrep. Falha se houver achado de severidade ERROR.
# O Phaser compilado fica de fora: é biblioteca de terceiros e estoura o tempo.
source "$(dirname "${BASH_SOURCE[0]}")/comum.sh"

montar "" /src
docker run --rm "${MONTAGEM[@]}" -w /src \
  -e GIT_CONFIG_COUNT=1 -e GIT_CONFIG_KEY_0=safe.directory -e GIT_CONFIG_VALUE_0=/src \
  "$IMAGEM_SEMGREP" semgrep scan \
  --config p/javascript --config p/security-audit --config p/secrets \
  --config p/github-actions --config p/terraform \
  --severity WARNING --severity ERROR \
  --max-target-bytes 5000000 --timeout 20 --timeout-threshold 0 --metrics off \
  --exclude 'phaser-*.js' \
  --json-output relatorios/sast.json --text-output relatorios/sast.txt \
  .

montar relatorios /r ro
docker run --rm -i --entrypoint python3 "${MONTAGEM[@]}" "$IMAGEM_SEMGREP" - <<'PY'
import json, sys
dados = json.load(open("/r/sast.json"))
graves = [r for r in dados["results"] if r["extra"]["severity"] == "ERROR"]
print(f'SAST: {len(dados["results"])} achado(s), {len(graves)} de severidade ERROR.')
print(f'Arquivos analisados: {len(dados["paths"]["scanned"])}. Análises incompletas: {len(dados["errors"])}.')
for e in dados["errors"]:
    print(f'  [INCOMPLETA] {e.get("path", "-")} {e.get("rule_id", e.get("type"))}')
for r in dados["results"]:
    print(f'  [{r["extra"]["severity"]}] {r["path"]}:{r["start"]["line"]} {r["check_id"]}')
sys.exit(1 if graves else 0)
PY
