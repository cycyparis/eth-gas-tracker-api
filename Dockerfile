FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* tsconfig.json ./
RUN npm install --production=false

COPY src ./src
COPY swagger.json ./swagger.json

ENV NODE_ENV=production

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]

