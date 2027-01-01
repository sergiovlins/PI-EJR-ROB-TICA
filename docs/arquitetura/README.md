# Arquitetura DevOps

Proposta do Projeto Integrador para a **EJR Robótica Educacional**: colocar testes, análise de segurança, aprovação e volta rápida entre o código e as escolas.

A base é GitHub, Vercel e Supabase. O **GitHub Actions** verifica e publica cada versão, e o **Terraform** registra a infraestrutura em código. Uma migração futura levaria tudo para **um só provedor de nuvem** (seções 6 e 7).

> **Situação:** nada foi implantado no ambiente da EJR. As imagens mostram a arquitetura completa proposta, e parte dela ainda não existe neste repositório.

| Item | Situação neste repositório |
|---|---|
| Testes, Semgrep, Trivy e ZAP no GitHub Actions | Em funcionamento |
| Terraform da Vercel | Escrito; o pipeline confere formato e sintaxe |
| Blue/Green e rollback | Escritos, desligados até a [configuração](../operacao/configuracao.md) |
| Build, Supabase, monitoramento e backup | A fazer; veja as [pendências](../pendencias.md) |
| Migração para a nuvem | Opção futura, sem provedor escolhido |

## 1. Visão geral

![Arquitetura DevOps completa: do código à produção, com homologação, Blue/Green, monitoramento e backup](imagens/01-visao-geral.png)

1. O desenvolvedor trabalha com dados fictícios e abre um Pull Request.
2. O GitHub Actions executa build, testes, Semgrep, Trivy e ZAP. Uma falha impede a publicação.
3. O pipeline mostra o `terraform plan` e publica o código aceito em `develop` na homologação, com banco próprio.
4. Depois da validação, uma `release/*` leva o código para `main`, conforme o [Gitflow](../gitflow.md), e o responsável libera a produção.
5. A versão nova (Green) sobe sem receber usuários, é testada e só então assume o domínio. A anterior (Blue) fica pronta para voltar.

| Ferramenta | Papel |
|---|---|
| GitHub | Código, revisão e histórico |
| GitHub Actions | Verifica, publica e faz rollback |
| Vercel | Hospeda a aplicação e faz a troca Blue/Green |
| Supabase | Banco, login, arquivos e APIs |
| Terraform | Descreve projeto Vercel, variáveis e bancos |
| Docker | Executa as análises e o ambiente local em containers |
| Semgrep, Trivy e ZAP | Procuram falhas no código, em pacotes e segredos, e no site em execução |
| Dependabot | Abre Pull Request para atualizar dependências |
| OpenTelemetry e Grafana | Coleta, painéis e alertas |

## 2. Pipeline com Blue/Green

![Pipeline CI/CD com Blue/Green: verificar, aprovar, publicar e monitorar](imagens/02-pipeline-blue-green.png)

### Verificação

| Etapa | O que faz |
|---|---|
| Checkout | Obtém o código do repositório |
| Build | Prepara a aplicação |
| Testes | Executa os testes automatizados |
| Semgrep (SAST) | Procura falhas no código |
| Trivy (SCA) | Procura pacotes vulneráveis e segredos |
| ZAP (DAST) | Testa o site em execução, fora da produção |

O que reprova em cada análise está em [SAST, SCA e DAST](../seguranca/sast-sca-dast.md). Para uma falha impedir o merge, as verificações precisam ser **obrigatórias** na proteção de `develop` e `main`.

### Publicação

| Etapa | Comando na Vercel | Efeito para o usuário |
|---|---|---|
| Subir a Green | `vercel deploy --prod --skip-domain` | Nenhum |
| Testar a Green | Testes na URL própria do deploy | Nenhum |
| Trocar o tráfego | `vercel promote <url-da-green>` | Passa a usar a versão nova |
| Voltar | `vercel rollback` | Retorna à versão anterior |

A promoção não refaz o build [1]. O passo a passo está em [Deploy e rollback](../operacao/deploy-e-rollback.md).

**Cuidados:**

- **Endereço usado pelas escolas.** O `--skip-domain` protege o domínio próprio, mas o endereço gerado `<projeto>.vercel.app` pode mostrar a Green antes da aprovação [1]. As escolas devem usar sempre o domínio próprio.
- **Um só caminho para a produção.** O `vercel.json` desliga a publicação automática a cada push com `git.deploymentEnabled: false` [2]. O `vercel promote` feito após um rollback religa a atribuição automática do domínio [3].
- **Banco compartilhado.** Blue e Green usam o mesmo banco, e o rollback não desfaz migrações. Primeiro adicione a coluna nova; remova a antiga só em outro deploy.
- **Teste da Green.** Ela já usa as variáveis de produção, então o teste deve ser somente leitura.
- **Aprovação.** O ambiente `producao` do GitHub pode exigir um revisor. Em repositório privado, esse recurso não está disponível nos planos Free, Pro e Team [4].

## 3. Ambientes e infraestrutura como código

![Desenvolvimento, homologação e produção, com Terraform](imagens/03-ambientes-e-terraform.png)

| | Desenvolvimento | Homologação | Produção |
|---|---|---|---|
| Branch | `feature/*` | `develop` | `main` |
| Onde roda | Computador do desenvolvedor | Vercel Preview | Vercel Production |
| Banco | Supabase local | Projeto Supabase de teste | Projeto Supabase de produção |
| Dados | Fictícios | Fictícios | Reais |

- O Terraform cuida de homologação e produção. Hoje existe só a pasta [`infra/vercel`](../../infra/vercel/README.md).
- O *state* deve ser remoto e cifrado, separado por ambiente. Ele pode conter segredos e não vai para o Git.
- Recursos que já existam devem ser **importados** para o Terraform, nunca recriados.
- O `plan` aparece no Pull Request, e o `apply` só roda depois da liberação.
- O provider do Supabase está em beta [5]. A proposta é testá-lo só em homologação.

### Uso do Docker

![Onde o Docker entra no projeto](imagens/08-docker-no-projeto.png)

| Onde | Para que serve | Situação |
|---|---|---|
| Pipeline | Rodar Semgrep, Trivy e ZAP em containers | Já usado |
| Computador da equipe | Subir o Supabase local, com dados fictícios | Proposto |
| Produção na Vercel | Não é necessário | Sem Docker |
| Nuvem, se houver migração | Rodar a aplicação em containers Blue e Green | Só se migrar |

- **Supabase local:** o comando padrão `supabase start` usa Docker. O modo sem Docker é experimental e não funciona no Windows [15].
- **Nome do arquivo:** um `Dockerfile` na raiz pode fazer a Vercel publicar o projeto como container quando ela não reconhece outro framework [16]. Guarde esses arquivos em uma pasta própria.
- **Segurança:** não grave senhas na imagem, fixe a versão das imagens de base e limite quem usa o Docker no servidor. Quem controla o Docker pode alterar a máquina inteira [17].

## 4. Segurança e LGPD

![Proteção em cada camada, acesso por vínculo e temas de segurança](imagens/04-seguranca-e-lgpd.png)

| Tema | Como a arquitetura cobre | Como comprovar |
|---|---|---|
| Controle de acesso | Perfis no login e RLS no banco | Teste: professor de uma escola não lê aluno de outra |
| Proteção de credenciais | GitHub Secrets e variáveis por ambiente | Trivy não encontra segredo no repositório |
| Análise de vulnerabilidades | Semgrep, Trivy e ZAP | Versão de teste vulnerável é barrada |
| Atualização de dependências | Dependabot e pipeline | Pull Request aberto e testado |
| Backups | Cópia fora do Supabase | Restauração registrada |
| Monitoramento | OpenTelemetry e Grafana | Alerta de teste recebido |
| Registro de atividades | Histórico de deploy e tabela de auditoria | Consulta mostra quem, o quê e quando |
| LGPD | Mínimo de dados, retenção e política revisada | Aceite do responsável |

- **Ferramentas fixadas.** Em março de 2026, tags da action oficial do Trivy foram adulteradas para roubar segredos de pipelines [6]. Por isso, prenda as actions ao hash completo do commit e as imagens Docker ao digest.
- Use verificação em duas etapas em todas as contas com acesso ao projeto.
- Não teste login, permissões ou vulnerabilidades no site real sem autorização por escrito.

## 5. Monitoramento, backup e recuperação

![Perceber o problema, guardar cópia e recuperar](imagens/05-monitoramento-backup-recuperacao.png)

### Monitoramento

- **Aplicação:** a Vercel exporta logs e traces por Drains, disponíveis nos planos Pro e Enterprise [7]. O recebimento pelo Grafana ainda precisa ser validado.
- **Banco:** o Supabase tem integração com o Grafana Cloud por uma API de métricas em beta [8].
- **Disponibilidade:** um teste externo abre o site e a tela de login em intervalos fixos.
- **Primeiros alertas:** site fora do ar, erros acima do normal, lentidão e banco perto do limite.
- Nomes, documentos, senhas e outros dados de alunos não devem aparecer nos logs.

### Backup

| Item | O que o Supabase oferece | O que a proposta acrescenta |
|---|---|---|
| Banco | No plano Pro, cópia diária guardada por 7 dias [9] | Exportação diária cifrada em outra conta |
| Arquivos | **Não entram** no backup do banco [9] | Cópia própria com checksum |
| Restauração | – | Teste periódico em ambiente isolado |

A exportação contém e-mails e hashes de senha [10]. Ela não deve ser gravada no repositório, mesmo privado.

### Recuperação

| Situação | O que fazer |
|---|---|
| Versão nova com erro | `vercel rollback` |
| Migração de banco com erro | Nova migração compatível; restaurar apenas se houver perda |
| Dados apagados ou corrompidos | Restaurar, conferir e só então reabrir gravações |
| Vercel ou Supabase fora do ar | Avisar as escolas e acompanhar o provedor |

Antes da implantação é preciso definir o **RPO** (quanto dado se aceita perder) e o **RTO** (quanto tempo o sistema pode ficar fora do ar). Com cópia diária, a perda pode chegar a cerca de 24 horas.

## 6. Opção futura: tudo em um só provedor de nuvem

![Aplicação, banco, login e arquivos no mesmo provedor](imagens/06-arquitetura-na-nuvem.png)

Neste cenário, aplicação, banco, login, arquivos, segredos, monitoramento e backup ficam na nuvem escolhida. Vercel e Supabase deixam de ser usados depois do aceite. O código e o pipeline continuam no GitHub.

- O GitHub Actions gera a imagem, executa o Terraform e publica na nuvem. A produção continua exigindo aprovação.
- O acesso do pipeline à nuvem deve ser temporário, sem chave fixa no GitHub. O recurso se chama OIDC e tem guia para AWS e Google Cloud [18]. Na OCI, a forma de acesso precisa ser confirmada.
- A aplicação roda em containers, e o balanceador alterna entre Blue e Green.
- O banco fica em rede privada, sem acesso direto pela internet.
- A homologação repete o desenho em tamanho menor, em conta separada e com dados fictícios.
- O backup fica em outra conta e outra região. Uma cópia extra fora do provedor reduz o risco de um problema atingir tudo.

## 7. Como migrar

![Serviços equivalentes e passo a passo da migração](imagens/07-migracao-para-a-nuvem.png)

| Necessidade | AWS | Oracle Cloud (OCI) | Google Cloud (GCP) |
|---|---|---|---|
| Aplicação em container | Amazon ECS | Container Instances | Cloud Run |
| Banco PostgreSQL | Amazon RDS | OCI Database with PostgreSQL | Cloud SQL |
| Arquivos | Amazon S3 | Object Storage | Cloud Storage |
| Login | Amazon Cognito | IAM Identity Domains | Identity Platform |
| Endereço e tráfego | Route 53 e Load Balancer | DNS e Load Balancer | Cloud DNS e Load Balancing |
| Imagens | Amazon ECR | Container Registry | Artifact Registry |
| Senhas e chaves | Secrets Manager | OCI Vault | Secret Manager |
| Monitoramento | CloudWatch | Monitoring e Logging | Cloud Monitoring e Logging |

São equivalentes próximos, não idênticos. O Amazon ECS tem Blue/Green próprio [11], e o Cloud Run permite dividir e devolver o tráfego entre versões [12]. Na OCI, a troca seria feita no balanceador e precisa ser ensaiada.

**Login e APIs são o ponto mais difícil.** Há dois caminhos:

| Caminho | Vantagem | Custo |
|---|---|---|
| Serviços do provedor (desenho das imagens) | Menos servidores para manter | Adaptar o código que chama o Supabase e planejar a mudança das contas |
| Supabase instalado em servidor da nuvem | Mantém as APIs; contas e hashes de senha são levados na restauração [13] | A equipe cuida de atualização, segurança, backup e disponibilidade [14] |

**Só trocar quando** a restauração foi testada, os totais conferem, login e permissões funcionam, o custo foi comparado, o plano de volta foi ensaiado e a direção da EJR autorizou. Depois que a nuvem nova receber gravações, voltar só o DNS pode perder dados.

## 8. Ordem de implantação

| # | Entrega | Pronto quando |
|---|---|---|
| 1 | Verificações obrigatórias no GitHub Actions | Versão com defeito é barrada |
| 2 | Homologação com banco próprio | Nenhuma variável de produção na homologação |
| 3 | Blue/Green e rollback | Troca e volta ensaiadas |
| 4 | Terraform | `plan` sem mudanças inesperadas |
| 5 | Testes de permissão entre escolas | Acesso indevido é negado |
| 6 | Backup | Primeira restauração conferida |
| 7 | Monitoramento | Alerta de teste chega ao responsável |

A ordem é uma sugestão. Se houver dados reais sem cópia, o backup vem primeiro.

## 9. Como medir

Compare antes e depois da implantação:

- tempo entre commit e publicação;
- tempo para voltar à versão anterior;
- versões barradas pelo pipeline;
- diferenças entre ambientes no `terraform plan`;
- custo mensal de infraestrutura;
- tempo manual por deploy.

Alguns controles podem **aumentar** o custo, como Drains, armazenamento de backup e planos pagos.

## 10. Fontes

Documentação consultada em 26 e 27/12/2026:

1. [Vercel: promoção de deploys e Blue/Green](https://vercel.com/docs/deployments/promoting-a-deployment)
2. [Vercel: configuração do Git](https://vercel.com/docs/project-configuration/git-configuration)
3. [Vercel: Instant Rollback](https://vercel.com/docs/instant-rollback)
4. [GitHub: ambientes e regras de proteção](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)
5. [Supabase: provider do Terraform](https://supabase.com/docs/guides/deployment/terraform)
6. [Trivy: aviso de segurança GHSA-69fq-xp46-6x23](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23)
7. [Vercel: Drains](https://vercel.com/docs/drains)
8. [Supabase: API de métricas](https://supabase.com/docs/guides/telemetry/metrics)
9. [Supabase: backups](https://supabase.com/docs/guides/platform/backups)
10. [Supabase: backup com GitHub Actions](https://supabase.com/docs/guides/deployment/ci/backups)
11. [AWS: Blue/Green no Amazon ECS](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-blue-green.html)
12. [Google Cloud: tráfego e rollback no Cloud Run](https://docs.cloud.google.com/run/docs/rollouts-rollbacks-traffic-migration)
13. [Supabase: restaurar em instalação própria](https://supabase.com/docs/guides/self-hosting/restore-from-platform)
14. [Supabase: instalação própria](https://supabase.com/docs/guides/self-hosting)
15. [Supabase: Docker e modo nativo no desenvolvimento local](https://supabase.com/docs/guides/local-development/docker-and-native-runtimes)
16. [Vercel: Docker](https://vercel.com/kb/guide/docker)
17. [Docker: segurança](https://docs.docker.com/engine/security/)
18. [GitHub: OpenID Connect](https://docs.github.com/en/actions/concepts/security/openid-connect)
