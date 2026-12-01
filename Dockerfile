FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js openapi.json ./
COPY src ./src
USER node
EXPOSE 3009
CMD ["node", "server.js"]
