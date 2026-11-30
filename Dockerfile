# Production image: builds the Academy, then runs its small Node server (pages + exam and certificate API).
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json ./
RUN npm install --no-audit --no-fund
COPY . .
ARG SITE_URL=https://academy.tobbyo.com
ENV SITE_URL=$SITE_URL BUILD_MODE=production
RUN node tools/build.ts && npm prune --omit=dev

FROM node:22-alpine AS run
ENV NODE_ENV=production PORT=8080 HOST=0.0.0.0 DATA_DIR=/data
WORKDIR /app
RUN addgroup -S academy && adduser -S academy -G academy && mkdir -p /data && chown academy:academy /data
COPY --from=build --chown=academy:academy /app/package.json ./
COPY --from=build --chown=academy:academy /app/node_modules ./node_modules
COPY --from=build --chown=academy:academy /app/server ./server
COPY --from=build --chown=academy:academy /app/src ./src
COPY --from=build --chown=academy:academy /app/config ./config
COPY --from=build --chown=academy:academy /app/courses ./courses
COPY --from=build --chown=academy:academy /app/dist ./dist
USER academy
EXPOSE 8080
VOLUME ["/data"]
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
CMD ["node", "server/server.ts"]
