# Terraform da Vercel

Descreve o projeto do jogo na Vercel. **Nenhum recurso foi criado.** O pipeline só confere formato e sintaxe, sem acessar a conta.

## Antes de aplicar

1. Escolha um *state* remoto e cifrado e configure-o em `versions.tf`.
2. Defina `VERCEL_API_TOKEN` como variável de ambiente. Não grave o token em arquivo.
3. Copie `terraform.tfvars.example` para `terraform.tfvars` e ajuste os valores.
4. Se a EJR já tiver o projeto, importe-o:

   ```sh
   terraform init
   terraform import vercel_project.jogo prj_ID_DO_PROJETO
   ```

   Em um time, use `team_ID/prj_ID`.

5. Rode `terraform plan` e só aplique se não houver mudança inesperada.

O mesmo projeto atende homologação (Preview) e produção (Production). Se os ambientes ganharem bancos próprios, cada um deve ter seu próprio *state*.
