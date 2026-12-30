FROM node:22-alpine
ENV NODE_ENV=production PORT=8081
WORKDIR /srv
COPY server.mjs ./server.mjs
USER node
EXPOSE 8081
CMD ["node", "server.mjs"]
