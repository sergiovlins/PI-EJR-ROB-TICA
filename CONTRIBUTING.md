# Como contribuir

1. Atualize a `develop` e crie uma branch a partir dela:

   ```sh
   git switch develop
   git pull
   git switch -c feature/nome-curto
   ```

2. Faça a mudança e rode `npm test`.
3. Com o Docker aberto, rode as análises no Git Bash ou no Linux:

   ```sh
   bash scripts/sast.sh
   bash scripts/sca.sh
   bash scripts/dast.sh
   ```

4. Abra um Pull Request para `develop` e espere a revisão de outra pessoa.

As regras de cada branch estão em [docs/gitflow.md](docs/gitflow.md).

**Nunca inclua** senhas, tokens, arquivos `.env`, *state* do Terraform ou dados reais de alunos, nem em Pull Requests e relatórios. O repositório é público.
