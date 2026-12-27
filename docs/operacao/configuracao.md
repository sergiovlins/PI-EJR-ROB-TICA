# Configuração inicial

Estes passos exigem acesso de administrador ao GitHub ou à Vercel. Até lá, testes e análises de segurança funcionam, e os jobs de publicação ficam desligados.

## 1. Proteger as branches

Em **Settings > Rules > Rulesets**, crie uma regra para `main` e `develop`:

- exigir Pull Request com uma aprovação;
- exigir os checks **Gitflow**, **Testes**, **SAST (Semgrep)**, **SCA (Trivy)**, **DAST básico (ZAP)** e **Terraform**;
- bloquear *force push* e exclusão.

Os checks só aparecem na lista depois da primeira execução.

## 2. Preparar a Vercel

1. Defina quem é o dono do projeto na Vercel e se ele já existe. Se existir, [importe-o no Terraform](../../infra/vercel/README.md).
2. Mantenha o projeto fechado ao público em Preview e gere um segredo em **Deployment Protection > Protection Bypass for Automation**.
3. Cadastre o domínio próprio que as escolas usarão.

## 3. Criar os ambientes no GitHub

Em **Settings > Environments**, crie `homologacao` e `producao`. No ambiente `producao`, cadastre o responsável em **Required reviewers** e aceite somente a branch `main`. Como este repositório é público, a aprovação obrigatória está disponível em todos os planos do GitHub.

| Nome | Tipo | Onde cadastrar | Valor |
|---|---|---|---|
| `VERCEL_TOKEN` | Segredo | Nos dois ambientes | Token da Vercel com o menor escopo e prazo possíveis |
| `VERCEL_ORG_ID` | Segredo | Nos dois ambientes | ID da conta ou do time |
| `VERCEL_PROJECT_ID` | Segredo | Nos dois ambientes | ID do projeto |
| `VERCEL_AUTOMATION_BYPASS_SECRET` | Segredo | Nos dois ambientes | Segredo do passo 2 |
| `DOMINIO_PRODUCAO` | Variável | Ambiente `producao` | Domínio sem `https://` |
| `VERCEL_ATIVO` | Variável | Repositório | `true`, somente quando o restante estiver pronto |

## 4. Conferir

Faça um merge em `develop` e veja o workflow **Homologação**. Ele deve publicar um Preview e gerar o relatório do ZAP. Só depois ensaie a produção e o rollback.
