# Relatório da pipeline

- Execução: jenkins-pi-ejr-robotica-feature%2Fteste-bloqueio-1
- Branch: feature/teste-bloqueio
- Commit: c16d7eb2ac358bfb78eb71b902f5874a7414e60a
- Data: 2026-12-28T00:48:36.944Z

| Verificação | Ferramenta | Situação | Resultado |
|---|---|---|---|
| Testes | node --test | APROVADO | 11 teste(s), 0 falha(s) |
| SAST | Semgrep | REPROVADO | 1 achado(s), 1 ERROR; 63 arquivos; 5 análise(s) incompleta(s) |
| SCA | Trivy | REPROVADO | 1 achado(s) HIGH ou CRITICAL |
| DAST | ZAP | APROVADO | 5 alerta(s), 0 de regra que reprova |

## Achados: SAST

| Gravidade | Regra | Onde ou o quê |
|---|---|---|
| ERROR | last-user-is-root | infra/docker/Dockerfile:10 |

## Achados: SCA

| Gravidade | Regra | Onde ou o quê |
|---|---|---|
| HIGH | DS-0002 | infra/docker/Dockerfile: Image user should not be 'root' |

## Achados: DAST

| Gravidade | Regra | Onde ou o quê |
|---|---|---|
| Medium (High) | 10055 | CSP: style-src unsafe-inline (2x) |
| Informational (High) | 120000 | Information Disclosure - Information in Browser localStorage (1x) |
| Informational (Medium) | 10109 | Modern Web Application (2x) |
| Informational (Medium) | 10049 | Storable and Cacheable Content (2x) |
| Informational (Medium) | 10049 | Storable but Non-Cacheable Content (5x) |
