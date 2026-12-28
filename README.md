# PI EJR Robótica

Projeto Integrador DevOps para a **EJR Robótica Educacional**. O repositório reúne o jogo educativo **Jornada Maker: Primeiros Passos na EJR Robótica** e o pipeline proposto para verificar e publicar esse jogo.

> **Situação:** pipeline e infraestrutura estão escritos, mas nada foi implantado no ambiente da EJR. A publicação na Vercel fica desligada até a [configuração](docs/operacao/configuracao.md).

## Rodar o jogo

Requer Node.js 22 ou mais novo. Não há pacotes para instalar.

```sh
npm start
```

Abra <http://localhost:4173>. Para rodar os testes, use `npm test`.

## O que há em cada pasta

| Caminho | Conteúdo |
|---|---|
| `EJR GAME - Dist/` | Jogo já compilado. O código-fonte original não está neste repositório |
| `docs/` | [Documentação](docs/README.md) |
| `.github/` | Workflows, Dependabot e modelo de Pull Request |
| `Jenkinsfile`, `jenkins/` | [Pipeline DevSecOps](docs/devsecops/README.md) e o [Jenkins da equipe](jenkins/README.md) |
| `scripts/` | Build, relatório, servidor local, SAST, SCA, DAST e verificação de saúde |
| `testes/` | Testes automáticos |
| `infra/docker/` | Imagem do jogo usada no Build do Jenkins |
| `infra/vercel/` | Terraform do projeto na Vercel |
| `vercel.json` | Publicação e cabeçalhos de segurança |

## Contribuir

Leia o [guia de contribuição](CONTRIBUTING.md) e o [Gitflow do projeto](docs/gitflow.md). Para relatar uma falha de segurança, veja [SECURITY.md](SECURITY.md).
