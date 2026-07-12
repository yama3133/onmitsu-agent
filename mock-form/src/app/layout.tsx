import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import ChromeShell from "@/components/chrome-shell";
import "./globals.css";

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "子育て応援臨時給付金 オンライン申請｜くらし支援庁（模擬サイト）",
  description:
    "隠密プロジェクトのUX調査用に構築した架空のオンライン申請フォームです。実在の行政機関とは一切関係ありません。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${notoSansJP.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[#f1f3f5] text-[#1a1a1a] font-sans">
        <ChromeShell>{children}</ChromeShell>
      </body>
    </html>
  );
}
