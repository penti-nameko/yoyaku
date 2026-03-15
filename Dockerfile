FROM node:20-alpine
WORKDIR /app

# 環境変数
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

# 依存関係をインストール
COPY package*.json ./

# ここを修正：強制的に autoprefixer 等をインストール
RUN npm install
RUN npm install autoprefixer @tailwindcss/postcss tailwindcss

# 全ファイルをコピー
COPY . .

# ビルド
RUN npx prisma generate
RUN npm run build

EXPOSE 3000

# 起動
CMD ["sh", "-c", "npx prisma db push && npm start"]