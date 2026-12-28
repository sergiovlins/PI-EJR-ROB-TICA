# Pipeline DevSecOps no Jenkins

Atividade do terceiro módulo. O [Jenkinsfile](../../Jenkinsfile) roda a cada mudança encontrada no repositório do PI. Para ligar o Jenkins, veja [jenkins/README.md](../../jenkins/README.md). Os resultados estão nas [evidências](evidencias/README.md).

## Etapas

| Etapa | O que faz | O que reprova |
|---|---|---|
| Checkout | Baixa o commit da branch | Erro ao acessar o repositório |
| Build | Gera a imagem Docker do jogo e espera o contêiner responder | Imagem não gerada ou contêiner sem resposta |
| Testes | Roda os testes de `testes/` | Qualquer teste com falha |
| Security Scan: SAST | Semgrep procura código inseguro e segredos | Achado `ERROR` |
| Security Scan: SCA | Trivy procura pacotes vulneráveis, segredos e configuração insegura | Achado `HIGH` ou `CRITICAL` |
| Security Scan: DAST | ZAP observa o jogo em execução | Regra `FAIL` em `.zap/regras.tsv` |
| Relatório | Junta tudo em `relatorio.md` e guarda os arquivos no Jenkins | Erro ao gerar o relatório |

Se uma etapa entre Build e DAST falhar, a execução termina vermelha, mas as seguintes ainda rodam. Assim a equipe vê todos os problemas de uma vez.

O jogo está no repositório já compilado, sem código-fonte. Por isso o Build empacota e confere o jogo, mas não o compila.

## Como isto incorpora a cultura DevSecOps

- **Segurança desde o início:** as análises rodam nas branches `feature/*`, antes de o código chegar à `develop`. Também rodam no computador de cada pessoa, com os mesmos scripts.
- **Segurança como critério de qualidade:** um achado grave deixa a execução vermelha, do mesmo jeito que um teste quebrado.
- **Responsabilidade de todos:** o relatório fica junto da execução e mostra a gravidade, a regra e o local. Quem fez a mudança consegue corrigir sem depender de um especialista.
- **Tudo como código:** pipeline, configuração do Jenkins, regras e exceções ficam no Git e passam por revisão.
- **Proteção da própria pipeline:** as imagens são fixadas por digest, os plugins por versão e a senha fica fora do Git.

## Jenkins e GitHub Actions

O Jenkins atende à atividade. O GitHub Actions continua conferindo os Pull Requests e cuidando do deploy. Os dois chamam os mesmos `scripts/sast.sh`, `scripts/sca.sh` e `scripts/dast.sh`, então as regras são iguais.
