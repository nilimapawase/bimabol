FROM node:22-alpine
WORKDIR /app
COPY server/index.mjs server/index.mjs
RUN mkdir -p /data && chown node:node /data
ENV BIMABOL_DB=/data/bimabol.sqlite
ENV PORT=8787
USER node
EXPOSE 8787
CMD ["node", "--experimental-sqlite", "server/index.mjs"]
