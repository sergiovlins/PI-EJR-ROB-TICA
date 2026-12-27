# Gitflow

| Branch | Sai de | Volta para | Uso |
|---|---|---|---|
| `main` | – | – | Versão de produção. Cada entrega recebe uma tag `vX.Y.Z` |
| `develop` | `main` | – | Próxima versão. Alimenta a homologação |
| `feature/nome` | `develop` | `develop` | Uma mudança |
| `release/X.Y.Z` | `develop` | `main` e `develop` | Preparar uma entrega; só correções |
| `hotfix/X.Y.Z` | `main` | `main` e `develop` | Corrigir um erro urgente em produção |

`main` e `develop` são permanentes. As outras são apagadas depois do merge. Uma branch `hotfix/*` só é criada quando surge um erro em produção.

O workflow **Verificação** recusa Pull Requests fora dessas regras. Por exemplo, uma `feature/*` não entra direto na `main`.

## Nova mudança

```sh
git switch develop
git pull
git switch -c feature/nome-curto
git push -u origin feature/nome-curto
```

Abra o Pull Request para `develop`.

## Entrega

1. Crie `release/X.Y.Z` a partir de `develop`.
2. Atualize a versão em `package.json` e o `CHANGELOG.md`.
3. Abra um Pull Request para `main`. Faça o merge com **Create a merge commit**.
4. Crie a tag na `main`:

   ```sh
   git switch main
   git pull
   git tag -a vX.Y.Z -m "Versão X.Y.Z"
   git push origin vX.Y.Z
   ```

5. Abra outro Pull Request da mesma `release/X.Y.Z` para `develop`.
6. [Publique em produção](operacao/deploy-e-rollback.md).

## Correção urgente

Crie `hotfix/X.Y.Z` a partir de `main` e siga os passos 2 a 6 da entrega. Se houver uma `release/*` aberta, leve a correção também para ela.
