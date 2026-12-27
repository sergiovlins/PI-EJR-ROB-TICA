# SAST, SCA e DAST

| Análise | Ferramenta | O que verifica | O que reprova |
|---|---|---|---|
| SAST | Semgrep | Código, scripts, workflows e Terraform | Achado de severidade `ERROR` |
| SCA | Trivy | Dependências, segredos e configuração | Achado `HIGH` ou `CRITICAL` |
| DAST básico | ZAP | Jogo rodando, só com observação | Regras marcadas como `FAIL` em `.zap/regras.tsv` |
| DAST completo | ZAP | Jogo rodando, com simulação de ataques | As mesmas regras |

## Quando roda

| Momento | Análises | Alvo do DAST |
|---|---|---|
| Pull Request | SAST, SCA e DAST básico | Cópia do jogo dentro do runner |
| Merge em `develop` | As mesmas | Cópia no runner e, com a Vercel ligada, homologação |
| Antes de publicar em produção | As mesmas | Cópia no runner |
| Toda segunda-feira, 3h em Brasília | DAST completo | Cópia no runner |

O agendamento semanal só começa quando o workflow chegar à `main`.

## Rodar no computador

Com o Docker aberto, no Git Bash ou no Linux:

```sh
bash scripts/sast.sh
bash scripts/sca.sh
bash scripts/dast.sh
bash scripts/dast.sh completo
```

Os relatórios ficam em `relatorios/`, que não vai para o Git. No GitHub, eles aparecem como artefatos da execução. O [Jenkins](../devsecops/README.md) usa os mesmos scripts.

## Se o pipeline reprovar

1. Abra o relatório e confirme se o achado é real.
2. Se for real, corrija na mesma branch.
3. Se for falso alarme, peça a revisão de outra pessoa e registre o motivo ao lado da exceção:
   - Semgrep: comentário `// nosemgrep: id-da-regra` na linha;
   - Trivy: identificador em `.trivyignore`;
   - ZAP: troque `FAIL` por `IGNORE` em `.zap/regras.tsv`.

Se um segredo vazar, troque-o primeiro. Apagar o arquivo não basta, porque ele continua no histórico do Git.

## Limites

- O repositório só tem o jogo **compilado**. O SAST lê esse código, mas encontra menos do que encontraria no código-fonte. No teste de 26/12/2026, 22 regras estouraram o tempo no script principal do jogo; o log lista cada uma como `INCOMPLETA`. O Phaser compilado fica fora do SAST.
- O Trivy não consegue avaliar o Phaser e o React embutidos no jogo, porque falta o arquivo de trava das dependências.
- O jogo não tem login, formulário enviado a servidor nem banco. O DAST avalia principalmente cabeçalhos e arquivos expostos.
- O script recusa a verificação completa contra qualquer endereço externo. O site real só pode ser testado com autorização por escrito da EJR.

## Proteção contra adulteração

As actions são fixadas pelo hash do commit e as imagens dos scanners pelo digest. O Dependabot atualiza as actions, mas **não** as imagens em `scripts/comum.sh` nem a do Terraform em `ci.yml`. Revise essas versões uma vez por mês.
