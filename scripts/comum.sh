# Partes usadas por sast.sh, sca.sh e dast.sh.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

# O Git Bash do Windows reescreve caminhos como /src; isto impede.
export MSYS_NO_PATHCONV=1
RAIZ="$(pwd -W 2>/dev/null || pwd)"

# Uso: montar <pasta do projeto, ou vazio para a raiz> <destino> [ro]
# Define MONTAGEM. No Jenkins, o projeto fica em um volume do Docker (JENKINS_VOLUME),
# e um caminho do contêiner não existiria no computador.
montar() {
  local origem="$RAIZ${1:+/$1}"
  if [[ -n "${JENKINS_VOLUME:-}" ]]; then
    MONTAGEM=(--mount "type=volume,src=$JENKINS_VOLUME,volume-subpath=${origem#"$JENKINS_HOME"/},dst=$2${3:+,readonly}")
  else
    MONTAGEM=(-v "$origem:$2${3:+:ro}")
  fi
}

# Os contêineres gravam com outro usuário no Linux.
mkdir -p relatorios
chmod 777 relatorios

# Imagens fixadas por digest: uma tag pode ser trocada, o digest não.
IMAGEM_SEMGREP='semgrep/semgrep:1.190.0@sha256:7addb2e70ff1a67e571b3b5ace219c6148b3cb0ba533008a6e1cf5d6ef164402'
IMAGEM_TRIVY='aquasec/trivy:0.77.0@sha256:6c905f47039ccead7e05e9c452b9a880e02d5a410d7eb6b70fa71fd9f7f54a36'
IMAGEM_ZAP='zaproxy/zap-stable:2.17.1@sha256:d0fa70b1d435b883ed66ab97f8b50a5406dc75e9fbaeef80a8884293c8f9437c'
