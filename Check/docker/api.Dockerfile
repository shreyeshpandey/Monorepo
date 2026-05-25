FROM node:20-slim

WORKDIR /app

COPY apps/api/package*.json ./
RUN npm ci --only=production

COPY apps/api/dist ./dist

EXPOSE 3001

CMD ["node", "dist/main"]
