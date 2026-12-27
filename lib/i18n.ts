// اللغتين: العربي على / والإنجليزي على /en. كل نص بيتكتب بالاتنين جنب بعض: t("عربي", "English")
export const LANGS = ["ar", "en"] as const;
export type Lang = (typeof LANGS)[number];
export interface Text { ar: string; en: string }
export interface T { (ar: string, en: string): string; (text: Text): string }

export const isLang = (x: unknown): x is Lang => LANGS.includes(x as Lang);
export const tr = (lang: Lang) => ((a: string | Text, en?: string) => (typeof a === "string" ? (lang === "en" ? en! : a) : a[lang])) as T;

/** لينك الصفحة باللغة دي. */
export const to = (lang: Lang, path: string) => (lang === "ar" ? path : path === "/" ? "/en" : `/en${path}`);
/** المسار من غير اللغة، سواء جاي من المتصفح (/en/me) أو من السيرفر (/ar/me). */
export const barePath = (path: string) => path.replace(/^\/(?:ar|en)(?=\/|$)/, "") || "/";

export const comma = (lang: Lang, list: string[]) => list.join(lang === "en" ? ", " : "، ");
/** "أ وب وج" أو "a, b and c" */
export const and = (lang: Lang, list: string[]) =>
  lang === "ar" ? list.join(" و") : list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`;

/** للجمل الإنجليزي: أسامي القطع والمناسبات بتبدأ بحرف كبير، وجوه الجملة صغير. */
export const lower = (lang: Lang, s: string) => (lang === "en" ? s.charAt(0).toLowerCase() + s.slice(1) : s);

/** اللغة والبلد والتوقيت بتوع الطلب. الافتراضي مصر بالعربي. */
export interface Ctx { lang: Lang; country: string; tz: string }
export const DEFAULT_CTX: Ctx = { lang: "ar", country: "EG", tz: "Africa/Cairo" };
