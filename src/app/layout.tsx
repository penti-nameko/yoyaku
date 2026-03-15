import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <head>
        {/* 強制的にTailwindを読み込むCDN */}
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body className="bg-[#fdfcfb] text-[#3d3935] antialiased">
        {children}
      </body>
    </html>
  );
}