# PI EJR Robótica

Projeto Integrador DevOps para a **EJR Robótica Educacional**. O repositório reúne o jogo educativo **Jornada Maker: Primeiros Passos na EJR Robótica** e a automação que verifica o jogo antes da publicação.

> Esta branch, `feature/jenkins`, contém a entrega da **atividade do módulo 3: pipeline DevSecOps no Jenkins**.

## Pipeline DevSecOps no Jenkins

A pipeline lê este repositório no GitHub, prepara e testa o jogo, procura falhas de segurança com três ferramentas e gera um relatório. Um achado grave reprova a execução.

![Execução 6 no Jenkins, com todas as etapas aprovadas](docs/devsecops/evidencias/aprovada/etapas.png)

*Execução 6, de 27/12/2026: todas as etapas aprovadas em 7 min 11 s.*

### Etapas e resultados

| Etapa | O que faz | Resultado da execução 6 |
|---|---|---|
| 1. Checkout | Obtém o código no GitHub | Commit `de5c1b1` |
| 2. Build | Gera a imagem Docker do jogo e confere se ela responde | Contêiner saudável |
| 3. Testes | Roda os testes automatizados | 11 aprovados, nenhuma falha |
| 4. Security Scan: SAST | Semgrep analisa código e configuração | Nenhum achado |
| 4. Security Scan: SCA | Trivy procura pacotes vulneráveis, segredos e configuração insegura | Nenhum achado `HIGH` ou `CRITICAL` |
| 4. Security Scan: DAST | ZAP analisa o jogo em execução | 4 alertas, nenhum que reprove |
| 5. Relatório | Reúne os resultados e guarda os arquivos | [Relatório da execução](docs/devsecops/evidencias/aprovada/relatorio.md) |

### O bloqueio funciona

Para testar a pipeline, uma branch temporária recebeu uma falha proposital: o contêiner do jogo passou a rodar como `root`. O Semgrep e o Trivy encontraram o problema, e a execução foi reprovada.

![Execução reprovada, com falha no SAST e no SCA](docs/devsecops/evidencias/reprovada/etapas.png)

### Entregáveis

| Entregável | Onde está |
|---|---|
| Pipeline no Jenkins conectada ao repositório | [Configuração do Jenkins](jenkins/README.md) e [print com o endereço do GitHub](docs/devsecops/evidencias/README.md#conexão-com-o-github) |
| `Jenkinsfile` versionado | [Jenkinsfile](Jenkinsfile) |
| Duas ou mais verificações de segurança | [SAST](scripts/sast.sh), [SCA](scripts/sca.sh) e [DAST](scripts/dast.sh) |
| Evidências da execução | [Página de evidências](docs/devsecops/evidencias/README.md) |
| Relatório dos resultados | [Execução aprovada](docs/devsecops/evidencias/aprovada/relatorio.md) e [execução reprovada](docs/devsecops/evidencias/reprovada/relatorio.md) |
| Documentação sobre a cultura DevSecOps | [Documentação da pipeline](docs/devsecops/README.md) |

## Rodar o jogo

Requer Node.js 22 ou mais novo. Não há pacotes para instalar.

```sh
npm start
```

Abra <http://localhost:4173>. Para rodar os testes, use `npm test`.

## O que há em cada pasta

| Caminho | Conteúdo |
|---|---|
| `Jenkinsfile`, `jenkins/` | Pipeline e configuração do Jenkins |
| `EJR GAME - Dist/` | Jogo já compilado. O código-fonte original não está neste repositório |
| `scripts/` | Build, relatório, servidor local e análises de segurança |
| `testes/` | Testes automatizados |
| `docs/` | [Documentação](docs/README.md) |
| `infra/docker/` | Imagem do jogo usada no Build do Jenkins |
| `infra/vercel/`, `vercel.json` | Infraestrutura e cabeçalhos de segurança para a Vercel |
| `.github/` | Workflows do GitHub Actions, Dependabot e modelo de Pull Request |

## Situação do projeto

Nada foi implantado no ambiente da EJR. A publicação na Vercel fica desligada até a [configuração](docs/operacao/configuracao.md). O Jenkins atende à atividade do módulo 3; no fluxo do projeto, as verificações rodam no GitHub Actions.

## Contribuir

Leia o [guia de contribuição](CONTRIBUTING.md) e o [Gitflow do projeto](docs/gitflow.md). Para relatar uma falha de segurança, veja [SECURITY.md](SECURITY.md).
