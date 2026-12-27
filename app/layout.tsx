import "@fontsource-variable/alexandria";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import { isIndexable, SITE_DESCRIPTION, SITE_NAME, SITE_NAME_AR, SITE_TITLE, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME_AR}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  manifest: "/manifest.webmanifest",
  openGraph: { siteName: `${SITE_NAME} | ${SITE_NAME_AR}`, locale: "ar_EG", type: "website", images: ["/blog/default.png"] },
  twitter: { card: "summary_large_image" },
  robots: isIndexable() ? { index: true, follow: true, "max-image-preview": "large" } : { index: false, follow: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0E5A53" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <header className="top">
          <a href="/"><img src="/brand/stylisti-lockup.svg" alt="Stylisti، الصفحة الرئيسية" width={122} height={40} /></a>
          <a href="/blog">المدونة</a>
        </header>
        <main>{children}</main>
        <nav className="bottom">
          <a href="/">الرئيسية</a>
          <a href="/wardrobe">دولابي</a>
          <a href="/style">نسّقلي</a>
          <a href="/check">أشتريها؟</a>
          <a href="/shop">للمحلات</a>
        </nav>
      </body>
    </html>
  );
}
