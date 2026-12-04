# Casal Financeiro - versão web (PWA)
# Etapa 1: gera o site estático (pasta out/)
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# Etapa 2: Caddy serve o site e repassa /api para o backend.
# O Caddyfile vem de deploy/Caddyfile (montado pelo docker-compose).
FROM caddy:2-alpine
COPY --from=build /app/out /srv
