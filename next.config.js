/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  // eslint の項目を削除（ビルド時の警告回避）
}

module.exports = nextConfig