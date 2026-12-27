# Histórico de versões

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [Não publicado]

### Adicionado

- Pipeline DevSecOps no Jenkins, com Build, Testes, Security Scan e Relatório.
- Imagem Docker do jogo.
- Relatório do Trivy em arquivo e relatório único da execução.

## [1.0.1] - 2026-12-27

### Adicionado

- Jogo Jornada Maker, já compilado.
- Gitflow com verificação automática da origem dos Pull Requests.
- SAST com Semgrep, SCA com Trivy e DAST com ZAP.
- Testes automáticos e servidor local com os cabeçalhos de segurança da Vercel.
- Workflows de homologação, produção Blue/Green e rollback, desligados até a configuração da Vercel.
- Terraform do projeto na Vercel e Dependabot.
- Documentação organizada em `docs/`.

### Corrigido

- A produção para antes de publicar quando não consegue guardar o endereço da Blue. A primeira publicação passa a ser indicada em uma opção do workflow.
