import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
  {/* 1. Tailwind 4 本体 */}
  <script src="https://cdn.tailwindcss.com"></script>
  {/* 2. CSPエラーを回避するための設定（evalを使わないように指示） */}
  <script dangerouslySetInnerHTML={{ __html: `
    tailwind.config = {
      corePlugins: {
        preflight: true,
      }
    }
  `}} />
</head>
      <body className="bg-[#fdfcfb] text-[#3d3935] antialiased">
        {children}
      </body>
    </html>
  );
}