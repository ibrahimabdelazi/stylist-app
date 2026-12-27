import "@fontsource-variable/alexandria";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = { title: "Stylisti | ستايليستي", description: "ستايليستك الشخصي بالذكاء الاصطناعي", applicationName: "Stylisti", manifest: "/manifest.webmanifest" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0E5A53" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <header className="top">
          <a href="/"><img src="/brand/stylisti-lockup.svg" alt="Stylisti، الصفحة الرئيسية" width={122} height={40} /></a>
        </header>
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
