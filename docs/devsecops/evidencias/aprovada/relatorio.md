# Relatório da pipeline

- Execução: jenkins-pi-ejr-robotica-feature%2Fjenkins-2
- Branch: feature/jenkins
- Commit: 20145593ed465e1a0a18e3bae90e295836a3502c
- Data: 2026-12-28T00:38:16.733Z

| Verificação | Ferramenta | Situação | Resultado |
|---|---|---|---|
| Testes | node --test | APROVADO | 11 teste(s), 0 falha(s) |
| SAST | Semgrep | APROVADO | 0 achado(s), 0 ERROR; 63 arquivos; 4 análise(s) incompleta(s) |
| SCA | Trivy | APROVADO | 0 achado(s) HIGH ou CRITICAL |
| DAST | ZAP | APROVADO | 5 alerta(s), 0 de regra que reprova |

## Achados: DAST

| Gravidade | Regra | Onde ou o quê |
|---|---|---|
| Medium (High) | 10055 | CSP: style-src unsafe-inline (2x) |
| Informational (High) | 120000 | Information Disclosure - Information in Browser localStorage (1x) |
| Informational (Medium) | 10109 | Modern Web Application (2x) |
| Informational (Medium) | 10049 | Storable and Cacheable Content (2x) |
| Informational (Medium) | 10049 | Storable but Non-Cacheable Content (5x) |
