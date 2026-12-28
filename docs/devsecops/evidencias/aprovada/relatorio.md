# Relatório da pipeline

- Execução: jenkins-pi-ejr-robotica-feature%2Fjenkins-6
- Branch: feature/jenkins
- Commit: de5c1b109640fce76efee6290566c31edd4bd626
- Data: 2026-12-28T01:49:31.892Z

| Verificação | Ferramenta | Situação | Resultado |
|---|---|---|---|
| Testes | node --test | APROVADO | 11 teste(s), 0 falha(s) |
| SAST | Semgrep | APROVADO | 0 achado(s), 0 ERROR; 68 arquivos; 4 análise(s) incompleta(s) |
| SCA | Trivy | APROVADO | 0 achado(s) HIGH ou CRITICAL |
| DAST | ZAP | APROVADO | 4 alerta(s), 0 de regra que reprova |

## Achados: DAST

| Gravidade | Regra | Onde ou o quê |
|---|---|---|
| Medium (High) | 10055 | CSP: style-src unsafe-inline (2x) |
| Informational (Medium) | 10109 | Modern Web Application (2x) |
| Informational (Medium) | 10049 | Storable and Cacheable Content (2x) |
| Informational (Medium) | 10049 | Storable but Non-Cacheable Content (5x) |
