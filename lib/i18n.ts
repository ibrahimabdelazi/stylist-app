// ar: عربي سهل لكل الدول، وeg: مصري خفيف، والاتنين على نفس اللينك (proxy.ts بيختار من الكوكي). en: إنجليزي على /en.
// كل نص بيتكتب بالتلاتة جنب بعض: t("عربي سهل", "English", "مصري"). من غير المصري بيظهر العربي السهل للكل.
export const LANGS = ["ar", "eg", "en"] as const;
export type Lang = (typeof LANGS)[number];
/** اللغات اللي ليها لينكات ومقالات. المصري طريقة كلام في الشاشات بس. */
export const SITE_LANGS = ["ar", "en"] as const;
export type SiteLang = (typeof SITE_LANGS)[number];
export const siteLang = (lang: Lang): SiteLang => (lang === "en" ? "en" : "ar");
export interface Text { ar: string; en: string; eg?: string }
export interface T { (ar: string, en: string, eg?: string): string; (text: Text): string }

export const isLang = (x: unknown): x is Lang => LANGS.includes(x as Lang);
export const tr = (lang: Lang) => ((a: string | Text, en?: string, eg?: string) => {
  const x = typeof a === "string" ? { ar: a, en: en!, eg } : a;
  return x[lang] ?? x.ar;
}) as T;
/** قيمة <html lang>، والعكس في المتصفح. */
export const htmlLang = (lang: Lang) => (lang === "eg" ? "ar-EG" : lang);
export const pageLang = (): Lang => { const l = document.documentElement.lang; return l === "ar-EG" ? "eg" : l === "en" ? "en" : "ar"; };

/** لينك الصفحة باللغة دي. */
export const to = (lang: Lang, path: string) => (lang !== "en" ? path : path === "/" ? "/en" : `/en${path}`);
/** المسار من غير اللغة، سواء جاي من المتصفح (/en/me) أو من السيرفر (/ar/me). */
export const barePath = (path: string) => path.replace(/^\/(?:ar|eg|en)(?=\/|$)/, "") || "/";

export const comma = (lang: Lang, list: string[]) => list.join(lang === "en" ? ", " : "، ");
/** "أ وب وج" أو "a, b and c" */
export const and = (lang: Lang, list: string[]) =>
  lang !== "en" ? list.join(" و") : list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`;

/** للجمل الإنجليزي: أسامي القطع والمناسبات بتبدأ بحرف كبير، وجوه الجملة صغير. */
export const lower = (lang: Lang, s: string) => (lang === "en" ? s.charAt(0).toLowerCase() + s.slice(1) : s);

/** اللغة والبلد والتوقيت بتوع الطلب. الافتراضي مصر بالعربي. */
export interface Ctx { lang: Lang; country: string; tz: string }
export const DEFAULT_CTX: Ctx = { lang: "ar", country: "EG", tz: "Africa/Cairo" };
