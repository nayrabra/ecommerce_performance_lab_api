# Imagem da API do professor para o Docker Compose.
# O código-fonte (src/) é copiado sem nenhuma alteração.
FROM node:22-alpine

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY src ./src

EXPOSE 3000
USER node

# Health check com o próprio Node (não depende de wget/curl na imagem).
HEALTHCHECK --interval=5s --timeout=3s --start-period=5s --retries=12 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/status').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]

CMD ["node", "src/server.js"]
