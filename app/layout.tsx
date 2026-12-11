import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = { title: "ستايلست", description: "نسّق لبسك حسب المناسبة", manifest: "/manifest.webmanifest" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#7a3e48" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <main>{children}</main>
        <nav className="bottom">
          <a href="/">الرئيسية</a>
          <a href="/wardrobe">دولابي</a>
          <a href="/style">نسّقلي</a>
          <a href="/shop">للمحلات</a>
        </nav>
      </body>
    </html>
  );
}
