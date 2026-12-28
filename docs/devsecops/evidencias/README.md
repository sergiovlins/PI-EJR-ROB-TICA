# Evidências da execução

Execuções de 27/12/2026 no Jenkins 2.580.3, em um computador da equipe. O Jenkins leu os commits locais, antes do push, pelo modo descrito em [jenkins/README.md](../../../jenkins/README.md#testar-antes-do-push).

| Execução | Commit | Resultado | Registros |
|---|---|---|---|
| `feature/jenkins` nº 2 | `2014559` | Aprovada | [Etapas](aprovada/etapas.png), [relatório](aprovada/relatorio.md) e [log](aprovada/log.txt) |
| `feature/teste-bloqueio` nº 1 | `c16d7eb` | Reprovada, como esperado | [Etapas](reprovada/etapas.png), [relatório](reprovada/relatorio.md) e [log](reprovada/log.txt) |

## O que cada uma mostra

**Aprovada:** as cinco etapas passaram. O ZAP deixou avisos que não reprovam. O principal é `style-src 'unsafe-inline'` na política de conteúdo (CSP), de gravidade média.

**Reprovada:** teste de propósito. Uma branch temporária, já apagada, trocou `USER node` por `USER root` na imagem do jogo. O Semgrep e o Trivy encontraram o problema, a execução terminou vermelha e o relatório foi gerado mesmo assim.

![Etapas da execução aprovada](aprovada/etapas.png)

![Etapas da execução reprovada](reprovada/etapas.png)
