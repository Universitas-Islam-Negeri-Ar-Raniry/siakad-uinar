FROM oven/bun:1-alpine

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --production --frozen-lockfile

COPY services/dist/ ./dist/

ENV NODE_ENV=production

CMD ["bun", "dist/services/pmb/app.js"]
