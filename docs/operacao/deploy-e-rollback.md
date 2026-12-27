# Deploy e rollback

Antes do primeiro uso, faça a [configuração](configuracao.md). Estes workflows ainda não foram executados contra uma conta real da Vercel.

## Homologação

Cada merge em `develop` executa os testes e as análises. Se tudo passar, o jogo vai para o Preview da Vercel, e o ZAP analisa esse endereço.

## Produção

1. Confirme que a entrega está na `main`.
2. Em **Actions > Produção (Blue/Green)**, clique em **Run workflow** com a branch `main`.
3. O responsável aprova o ambiente `producao`.

O workflow guarda o endereço da Blue, sobe a Green sem trocar o domínio, testa a Green, promove e confere o domínio. Se a promoção ou a conferência final falhar, ele volta para a Blue. Se a Green falhar antes disso, os usuários continuam na Blue.

Se o workflow não conseguir consultar a Blue, ele para antes de publicar, e a versão atual continua no ar. Nesse caso, execute de novo.

### Primeira publicação

Marque **Primeira publicação** ao clicar em **Run workflow**. Ainda não existe Blue, então não há versão anterior para restaurar. Não marque essa opção depois que o site já tiver ido ao ar: ela dispensa o rollback automático quando a consulta falha.

## Voltar manualmente

1. Abra a execução anterior de **Produção (Blue/Green)** e copie o endereço do resumo.
2. Em **Actions > Rollback da produção**, informe esse endereço e execute na `main`.

O plano Hobby da Vercel só permite voltar para a versão imediatamente anterior. Um `vercel promote` posterior religa a troca automática do domínio.

## Cuidado com o cache do jogo

O jogo é instalável e guarda arquivos no navegador. Depois de um deploy ou rollback, quem já estava com ele aberto pode ver a versão antiga até recarregar a página.
