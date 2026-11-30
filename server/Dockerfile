FROM node:22-alpine AS parser
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY vite.parser.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json ./
COPY src ./src
RUN npm run build:parser

FROM node:22-alpine
WORKDIR /app
COPY server/index.mjs server/extract.mjs server/seedReference.mjs server/faqMatch.mjs ./server/
COPY data ./data
COPY --from=parser /app/server/gen ./server/gen
RUN mkdir -p /data && chown node:node /data
ENV BIMABOL_DB=/data/bimabol.sqlite
ENV PORT=8787
USER node
EXPOSE 8787
CMD ["node", "--experimental-sqlite", "server/index.mjs"]
