# Imagem do jogo já compilado, servido com os cabeçalhos do vercel.json.
# Fica fora da raiz para a Vercel não tentar publicar o projeto como contêiner.
FROM node:24.24-alpine3.25@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f
WORKDIR /app
COPY vercel.json package.json ./
COPY scripts/servidor-local.mjs scripts/
COPY ["EJR GAME - Dist/", "EJR GAME - Dist/"]
ENV HOST=0.0.0.0 PORT=4173
EXPOSE 4173
USER node
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1:4173/
CMD ["node", "scripts/servidor-local.mjs"]
