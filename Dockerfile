FROM node:22-alpine AS base
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run typecheck && npm run build && npm pack -w @nam088/shared --pack-destination /tmp && npm pack -w @nam088/entities --pack-destination /tmp

FROM node:22-alpine AS runtime
WORKDIR /app

ARG SERVICE_NAME
ENV SERVICE_NAME=${SERVICE_NAME}
ENV NODE_ENV=production

COPY --from=base /app/package*.json ./
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/dist ./dist
COPY --from=base /tmp/nam088-shared-*.tgz /tmp/
COPY --from=base /tmp/nam088-entities-*.tgz /tmp/
# npm ci in the build image leaves workspace symlinks under node_modules/@nam088/*.
# Replace them by installing the packed shared package, matching publish-time layout.
RUN rm -rf node_modules/@nam088 \
    && npm install --no-save /tmp/nam088-shared-*.tgz /tmp/nam088-entities-*.tgz

EXPOSE 3000 4001 4002

CMD ["sh", "-c", "node dist/apps/${SERVICE_NAME}/src/main.js"]
