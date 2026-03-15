# --- Build Stage ---
# ここで「builder」という名前を定義しています
FROM node:20-alpine AS builder
WORKDIR /app


# ファイルのコピー
COPY package*.json ./
COPY prisma ./prisma/

# 依存関係のインストール
RUN rm -f .env .env.local
RUN npm install
COPY . .

# Prisma生成とビルド
RUN npx prisma generate
RUN npm run build

# --- Production Stage ---
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED=1

# 必要なファイルだけをコピー
# 前のステージ (builder) からコピーすることを明示
COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/prisma ./prisma

# 空のpublicフォルダを作成
RUN mkdir -p public

EXPOSE 3000

# 起動コマンド
CMD ["sh", "-c", "npx prisma db push && npm start"]