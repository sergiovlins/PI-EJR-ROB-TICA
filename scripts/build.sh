#!/usr/bin/env bash
# Build: gera a imagem Docker do jogo e espera o HEALTHCHECK confirmar que ela responde.
# O jogo já vem compilado; esta etapa empacota, não recompila.
source "$(dirname "${BASH_SOURCE[0]}")/comum.sh"

IMAGEM=ejr-jogo:verificacao
docker build -f infra/docker/Dockerfile -t "$IMAGEM" .

CONTEINER="$(docker run -d --rm --health-interval 1s "$IMAGEM")"
trap 'docker stop -t 1 "$CONTEINER" >/dev/null' EXIT
SAUDE=starting
for _ in {1..30}; do
  SAUDE="$(docker inspect -f '{{.State.Health.Status}}' "$CONTEINER")"
  [[ "$SAUDE" == starting ]] || break
  sleep 1
done
echo "Saúde do contêiner: $SAUDE"
[[ "$SAUDE" == healthy ]]
docker image inspect "$IMAGEM" --format "Imagem $IMAGEM pronta: {{.Size}} bytes, {{.Id}}"
