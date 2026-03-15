// prisma.config.js
module.exports = {
  datasource: {
    url: process.env.DATABASE_URL,
  },
  migrations: {
    // 実行コマンドをここに定義します
    seed: 'npx tsx ./prisma/seed.ts',
  },
};