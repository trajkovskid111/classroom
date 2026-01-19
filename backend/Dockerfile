FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# Remove .env files in production/Docker
RUN rm -f .env .env.test

EXPOSE 5000

CMD ["npm", "run", "dev"]