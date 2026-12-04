FROM node:22-bookworm-slim

WORKDIR /app

# Install Python, C, C++, and Java toolchains so local code runner works inside container
RUN apt-get update && apt-get install -y --no-install-recommends \
    openssl \
    python3 \
    gcc \
    g++ \
    default-jdk-headless \
  && ln -sf /usr/bin/python3 /usr/bin/python \
  && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

EXPOSE 5000

CMD ["sh", "-c", "npx prisma db push --skip-generate && npx tsx prisma/seed.ts && node dist/server.js"]
