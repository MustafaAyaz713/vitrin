# better-sqlite3 native modül → derleme için build araçları gerekir (Pi arm64 dahil)
FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json ./
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 make g++ wget \
 && npm install --omit=dev \
 && apt-get purge -y python3 make g++ \
 && apt-get autoremove -y \
 && rm -rf /var/lib/apt/lists/*

COPY src ./src

EXPOSE 4000
CMD ["node", "src/index.js"]
