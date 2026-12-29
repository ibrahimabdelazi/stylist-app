import "@fontsource-variable/hanken-grotesk";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "../globals.css";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { LangProvider } from "@/components/Lang";
import { htmlLang, isLang, LANGS, tr, type Lang } from "@/lib/i18n";
import { brand, defaultCover, isIndexable, ogLocale, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, siteName, siteUrl } from "@/lib/site";
import { WORDS_SCRIPT } from "@/lib/words";

type Props = { params: Promise<{ lang: string }> };
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang, t = tr(lang);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t(SITE_TITLE), template: `%s | ${brand(lang)}` },
    description: t(SITE_DESCRIPTION),
    applicationName: SITE_NAME,
    manifest: lang === "en" ? "/manifest-en.webmanifest" : "/manifest.webmanifest",
    openGraph: { siteName: siteName(lang), locale: ogLocale(lang), type: "website", images: [defaultCover(lang)] },
    twitter: { card: "summary_large_image" },
    robots: isIndexable() ? { index: true, follow: true, "max-image-preview": "large" } : { index: false, follow: false },
  };
}
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#FFFFFF" };

export default async function RootLayout({ children, params }: Props & { children: React.ReactNode }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={htmlLang(lang)} dir={lang === "en" ? "ltr" : "rtl"}>
      {lang === "ar" && <head><script dangerouslySetInnerHTML={{ __html: WORDS_SCRIPT }} /></head>}
      <body><LangProvider lang={lang}>{children}</LangProvider></body>
    </html>
  );
}
