// عنوان الموقع وقرار الظهور في جوجل.
import type { Metadata } from "next";
import { siteLang, to, tr, type Lang, type SiteLang, type Text } from "./i18n";

// SITE_URL بيتحط لما الدومين يشتغل. من غيره الموقع شغال عادي، بس كل الصفحات noindex
// عشان جوجل ميسجلش عنوان مؤقت أو نسخة معاينة.
/** من غير بيانات تجريبية، أي زرار أو لينك ليها هيفتح على فاضي، فبيختفي. */
export const HAS_SAMPLES = !process.env.NEXT_PUBLIC_NO_SAMPLE;
export const SITE_NAME = "Stylisti";
export const SITE_NAME_AR = "ستايليستي";
export const SITE_TITLE: Text = { ar: "ستايليستي Stylisti: تنسيق ملابسك حسب المناسبة", en: "Stylisti: outfits from the clothes you already own", eg: "ستايليستي Stylisti: تنسيق لبسك حسب المناسبة" };
export const SITE_DESCRIPTION: Text = {
  ar: "ستايليستي يساعدك على تنسيق ملابسك: أضف قطع دولابك، واختر المناسبة، وستجد 3 أطقم من ملابسك. وإذا كانت تنقصك قطعة، نخبرك أين تجدها في بلدك.",
  en: "Stylisti puts outfits together from your own clothes. Add your pieces, pick the occasion and get three outfits. Missing something? See which local shop has it.", eg: "ستايليستي بيساعدك تنسّق لبسك: ضيف قطع دولابك، واختار المناسبة، وهتلاقي 3 أطقم من لبسك. ولو ناقصك قطعة، هنقولك تلاقيها فين في بلدك.",
};
export const siteName = (lang: Lang) => (lang === "en" ? SITE_NAME : `${SITE_NAME} | ${SITE_NAME_AR}`);
export const brand = (lang: Lang) => (lang === "en" ? SITE_NAME : SITE_NAME_AR);

function configuredUrl(): string | null {
  const raw = process.env.SITE_URL?.trim();
  if (!raw) return null;
  const url = new URL(raw); // عنوان غلط يوقف الـ build بدل ما ينزل لينكات بايظة
  if (url.protocol !== "https:") throw new Error("SITE_URL لازم يبدأ بـ https://");
  return url.origin;
}

/** جوجل يسجل الموقع بس لما الدومين يتحدد، وعمره ما يسجل نسخ المعاينة. */
export function isIndexable(): boolean {
  return configuredUrl() !== null && (process.env.VERCEL_ENV ?? "production") === "production";
}

export function siteUrl(): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return configuredUrl() ?? (vercel ? `https://${vercel}` : "http://localhost:3000");
}

export const absoluteUrl = (path: string) => new URL(path, siteUrl()).toString();

/** JSON-LD جوه <script>: بنهرب < عشان النص ميقفلش التاج. */
export const jsonLd = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

/** لينك الصفحة الأساسي ونسختها باللغة التانية، عشان جوجل يعرض لكل واحد لغته. paths: للمقالات، لأن لينك كل لغة مختلف. */
export function alternates(lang: Lang, paths: string | Partial<Record<SiteLang, string>>): Metadata["alternates"] {
  const p = typeof paths === "string" ? { ar: paths, en: paths } : paths;
  const languages = { ...(p.ar && { ar: to("ar", p.ar) }), ...(p.en && { en: to("en", p.en) }) };
  return { canonical: to(lang, p[siteLang(lang)]!), languages: { ...languages, "x-default": languages.en ?? languages.ar! } };
}

export const ogLocale = (lang: Lang) => (lang === "en" ? "en_US" : "ar_AR");
export const defaultCover = (lang: Lang) => (lang === "en" ? "/blog/en/default.png" : "/blog/default.png");

type LangParams = { params: Promise<{ lang: string }> };
/** عنوان صفحات التطبيق. مش بتظهر في جوجل. */
export const appMeta = (ar: string, en: string, eg?: string) => async ({ params }: LangParams): Promise<Metadata> =>
  ({ title: tr((await params).lang as Lang)(ar, en, eg), robots: { index: false, follow: true } });
/** عنوان ووصف صفحات الموقع، بنسختيها. */
export const siteMeta = (path: string, title: Text, description: Text, absolute = false, cover?: Text) => async ({ params }: LangParams): Promise<Metadata> => {
  const lang = (await params).lang as Lang, t = tr(lang);
  return {
    title: absolute ? { absolute: t(title) } : t(title), description: t(description), alternates: alternates(lang, path),
    openGraph: { siteName: siteName(lang), title: t(title), description: t(description), url: to(lang, path), locale: ogLocale(lang), type: "website", images: [cover ? t(cover) : defaultCover(lang)] },
  };
};
