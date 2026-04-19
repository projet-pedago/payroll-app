FROM node:20-alpine AS builder

WORKDIR /app

# OpenSSL requis par Prisma au moment du generate
RUN apk add --no-cache openssl

COPY package.json ./
COPY prisma ./prisma

RUN npm install --ignore-scripts
RUN npx prisma generate

COPY src ./src

# ── Production ────────────────────────────────
FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache openssl wget netcat-openbsd

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma       ./prisma
COPY src ./src
COPY package.json ./
COPY entrypoint.sh ./

RUN chmod +x entrypoint.sh

EXPOSE 5000

ENTRYPOINT ["./entrypoint.sh"]
CMD ["node", "src/server.js"]