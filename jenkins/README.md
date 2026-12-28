# Jenkins da equipe

Sobe um Jenkins já configurado: usuário `equipe`, plugins com versão fixa e o job **PI EJR Robótica**, que lê o [Jenkinsfile](../Jenkinsfile) de cada branch do repositório no GitHub.

## Ligar

Requer Docker aberto e cerca de 8 GB livres na primeira vez, contando as imagens dos scanners.

1. Copie `jenkins/.env.example` para `jenkins/.env` e escolha a senha em `JENKINS_SENHA`.
2. Na raiz do projeto, rode:

   ```sh
   docker compose -f jenkins/compose.yml up -d --build
   ```

3. Abra <http://localhost:8080/job/pi-ejr-robotica/>. O Jenkins procura branches novas ao ligar e a cada 15 minutos. Para procurar na hora, entre com o usuário `equipe` e clique em **Scan Multibranch Pipeline Now**.

Uma branch só aparece se tiver `Jenkinsfile`.

## Testar antes do push

Para o Jenkins ler os commits deste computador em vez do GitHub:

```sh
docker compose -f jenkins/compose.yml -f jenkins/compose.local.yml up -d --build
```

Para voltar ao GitHub, rode o comando da seção anterior quando não houver execução em andamento. Reiniciar o Jenkins no meio de uma execução faz as análises falharem.

## Desligar

```sh
docker compose -f jenkins/compose.yml down
```

O histórico das execuções continua no volume `pi-ejr-jenkins-dados`.

## Cuidados

- O Jenkins usa o Docker do computador, e isso equivale a controlar a máquina. Por isso ele só aceita acesso do próprio computador. Não troque `127.0.0.1` por outro endereço em `compose.yml`.
- Quem abre o endereço neste computador vê as execuções sem entrar. Para iniciar ou mudar algo, precisa da senha.
- O job executa o `Jenkinsfile` de qualquer branch `main`, `develop`, `feature/*`, `release/*` ou `hotfix/*`. Só dê permissão de escrita no repositório a quem é da equipe.
- No Linux, crie também `DOCKER_GID` em `jenkins/.env` com o resultado de `getent group docker | cut -d: -f3`.
