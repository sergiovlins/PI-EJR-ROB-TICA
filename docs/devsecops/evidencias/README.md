# Evidências da pipeline

Execuções de 27/12/2026 no Jenkins 2.580.3, em um computador da equipe.

| | Execução aprovada | Execução reprovada |
|---|---|---|
| Objetivo | Verificar a entrega | Confirmar que uma falha de segurança é bloqueada |
| Branch e número | `feature/jenkins` nº 6 | `feature/teste-bloqueio` nº 1 |
| Commit | `de5c1b1` | `c16d7eb` |
| Origem | GitHub | [Commits locais](../../../jenkins/README.md#testar-antes-do-push) |
| Testes | 11 aprovados | 11 aprovados |
| SAST | Nenhum achado | **1 achado `ERROR`** |
| SCA | Nenhum achado `HIGH` ou `CRITICAL` | **1 achado `HIGH`** |
| DAST | 4 alertas, nenhum que reprove | 5 alertas, nenhum que reprove |
| Registros | [Relatório](aprovada/relatorio.md) e [log](aprovada/log.txt) | [Relatório](reprovada/relatorio.md) e [log](reprovada/log.txt) |

Os registros mostram a hora em UTC, três horas à frente de Brasília.

## Execução aprovada

### Etapas

![Etapas da execução 6, todas aprovadas](aprovada/etapas.png)

### Conexão com o GitHub

O campo **Repository** mostra o endereço do repositório do PI. A lista de artefatos traz os relatórios guardados pelo Jenkins.

![Resumo da execução 6, com o endereço do GitHub e os artefatos](aprovada/resumo.png)

### Testes

![Lista dos 11 testes aprovados](aprovada/testes.png)

### DAST

![Resumo do relatório do ZAP: um alerta médio e três informativos](aprovada/zap.png)

O alerta médio é `style-src 'unsafe-inline'` na política de conteúdo (CSP), que permite estilos escritos direto na página. Ele não reprova a execução e fica registrado para acompanhamento.

## Execução reprovada

Teste proposital em uma branch temporária, já apagada. A linha `USER node` da imagem do jogo foi trocada por `USER root`, o que daria ao contêiner mais permissões do que ele precisa.

### Etapas

O SAST e o SCA falharam. O DAST e o Relatório rodaram mesmo assim.

![Etapas da execução reprovada, com falha no SAST e no SCA](reprovada/etapas.png)

### Achado

| Ferramenta | Gravidade | Regra | Local |
|---|---|---|---|
| Semgrep | `ERROR` | `last-user-is-root` | `infra/docker/Dockerfile`, linha 10 |
| Trivy | `HIGH` | `DS-0002` | `infra/docker/Dockerfile` |

![Log do Semgrep com o achado na linha 10 do Dockerfile](reprovada/achado.png)
