# Pendências

Itens previstos na [proposta de arquitetura](arquitetura/README.md) que ainda não existem neste repositório.

| Item | Por que ainda não existe | O que destrava |
|---|---|---|
| Código-fonte do jogo e etapa de build | O repositório só tem a versão compilada | Incluir o projeto original, com `package.json` e arquivo de trava |
| SCA das bibliotecas do jogo (Phaser, React) | O Trivy precisa do arquivo de trava das dependências | O mesmo item acima |
| Deploy na Vercel | Falta conta, projeto e segredos | [Configuração](operacao/configuracao.md) |
| `terraform plan` no pipeline | Falta token da Vercel e *state* remoto | Escolher onde guardar o *state* cifrado |
| Supabase, RLS e auditoria | O jogo não usa banco: nome e progresso ficam no navegador | Escolher uma aplicação da EJR que use o Supabase |
| Backup e teste de restauração | Não há dados em servidor para copiar | O mesmo item acima |
| OpenTelemetry, Grafana e alertas | Não há site publicado nem conta no Grafana | Primeiro deploy e escolha de quem recebe os alertas |
| Regras de proteção das branches | Exigem administrador do repositório | [Configuração](operacao/configuracao.md) |
