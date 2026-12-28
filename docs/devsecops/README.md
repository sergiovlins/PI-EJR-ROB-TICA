# Pipeline DevSecOps no Jenkins

Atividade do módulo 3 do Projeto Integrador. Este documento explica como a pipeline funciona e como ela leva a segurança para o dia a dia do desenvolvimento.

- [Resultados e prints](evidencias/README.md)
- [Como ligar o Jenkins](../../jenkins/README.md)
- [Código da pipeline](../../Jenkinsfile)

## Como funciona

```mermaid
flowchart LR
    G[GitHub] --> C[1. Checkout]
    C --> B[2. Build]
    B --> T[3. Testes]
    subgraph S[4. Security Scan]
        SAST[SAST: Semgrep] --> SCA[SCA: Trivy] --> DAST[DAST: ZAP]
    end
    T --> SAST
    DAST --> R[5. Relatório]
```

O Jenkins procura mudanças no GitHub a cada 15 minutos. Quando encontra um commit novo em uma branch com `Jenkinsfile`, inicia a pipeline sozinho.

## Etapas

| Etapa | O que faz | O que reprova |
|---|---|---|
| 1. Checkout | Baixa o commit da branch | Erro ao acessar o repositório |
| 2. Build | Gera a imagem Docker do jogo e espera o contêiner responder | Imagem não gerada ou contêiner sem resposta |
| 3. Testes | Roda os testes de `testes/` | Qualquer teste com falha |
| 4. Security Scan | Roda SAST, SCA e DAST | Achado grave em qualquer uma das três |
| 5. Relatório | Junta tudo em `relatorio.md` e guarda os arquivos no Jenkins | Erro ao gerar o relatório |

Se uma etapa entre Build e Security Scan falhar, a execução termina vermelha, mas as seguintes ainda rodam. Assim a equipe vê todos os problemas de uma vez.

## Verificações de segurança

| Verificação | Ferramenta | O que procura | O que reprova |
|---|---|---|---|
| SAST | Semgrep | Código inseguro, segredos e configuração insegura | Achado `ERROR` |
| SCA | Trivy | Pacotes vulneráveis, segredos e configuração insegura | Achado `HIGH` ou `CRITICAL` |
| DAST | ZAP | Falhas visíveis no jogo em execução, como cabeçalhos ausentes | Regra marcada como `FAIL` em [regras.tsv](../../.zap/regras.tsv) |

As três se completam: a primeira lê o código, a segunda examina dependências e configuração, e a terceira observa o jogo funcionando.

## Cultura DevSecOps

| Princípio | Como aparece no projeto |
|---|---|
| Segurança desde o início | As análises rodam nas branches `feature/*`, antes de o código chegar à `develop`. Os mesmos scripts rodam no computador de cada pessoa |
| Segurança como critério de qualidade | Um achado grave reprova a execução, do mesmo jeito que um teste quebrado |
| Responsabilidade compartilhada | O relatório mostra a gravidade, a regra e o local. Quem fez a mudança já sabe onde corrigir |
| Tudo como código | Pipeline, configuração do Jenkins e regras ficam no Git e podem ser revisadas |
| Proteção da própria pipeline | Imagens fixadas por digest, plugins por versão, senha fora do Git e Jenkins acessível só no próprio computador |
| Melhoria contínua | Cada execução guarda os resultados, o que permite comparar versões e acompanhar os avisos |

O [teste de bloqueio](evidencias/README.md#execução-reprovada) mostra esses princípios na prática: a falha foi encontrada na branch, antes de qualquer integração.

## Limites

- **Build:** o repositório só tem o jogo já compilado. A etapa empacota e confere o jogo, mas não o compila.
- **SAST:** a análise do código compilado encontra menos do que a do código-fonte. O Phaser fica de fora. Na execução 6, quatro análises ficaram incompletas, e o log lista cada uma.
- **SCA:** o Trivy não avalia o Phaser e o React embutidos no jogo, porque falta o arquivo de trava das dependências.
- **DAST:** a pipeline usa o modo básico, que observa as respostas sem simular ataques.
- **Jenkins:** roda em um computador da equipe e só procura mudanças enquanto está ligado.

## Jenkins e GitHub Actions

O Jenkins atende a esta atividade. No fluxo do projeto, o GitHub Actions confere os Pull Requests e cuida do deploy. Os dois usam os mesmos scripts de segurança, então as regras são iguais.
