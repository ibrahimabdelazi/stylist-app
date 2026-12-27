// عنوان الموقع وقرار الظهور في جوجل.
// SITE_URL بيتحط لما الدومين يشتغل. من غيره الموقع شغال عادي، بس كل الصفحات noindex
// عشان جوجل ميسجلش عنوان مؤقت أو نسخة معاينة.
export const SITE_NAME = "Stylisti";
export const SITE_NAME_AR = "ستايليستي";
export const SITE_TITLE = "ستايليستي Stylisti: تنسيق ملابسك حسب المناسبة";
export const SITE_DESCRIPTION = "ستايليستي مساعد لتنسيق الملابس: ضيف قطع دولابك، اختار المناسبة، وخد 3 أطقم من لبسك. ولو ناقصك قطعة، نقولك تلاقيها فين.";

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
