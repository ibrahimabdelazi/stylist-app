// التواريخ بتوقيت جهاز العميل، بشكل YYYY-MM-DD
import { DEFAULT_CTX, tr, type Ctx, type Lang } from "./i18n";

export const dayOf = (at: Date | string = new Date(), tz = DEFAULT_CTX.tz) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(at));
export const isDay = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
export const isZone = (tz: unknown): tz is string => {
  if (typeof tz !== "string" || !tz) return false;
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; } catch { return false; }
};
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);

type Where = Pick<Ctx, "lang" | "country">;
// أسامي الشهور بتختلف: "يناير" في مصر والخليج، و"كانون الثاني" في الشام، و"جانفي" في تونس والجزائر
const fmt = (day: string, o: Intl.DateTimeFormatOptions, { lang, country }: Where) =>
  new Intl.DateTimeFormat(lang === "en" ? (country === "US" ? "en-US" : "en-GB") : `ar-${country}-u-nu-latn-ca-gregory`, { ...o, timeZone: "UTC" }).format(new Date(day));
export const longDay = (day: string, w: Where = DEFAULT_CTX) => fmt(day, { day: "numeric", month: "long" }, w);
export const fullDay = (day: string, w: Where = DEFAULT_CTX) => fmt(day, { day: "numeric", month: "long", year: "numeric" }, w);

/** "اليوم"، "غدًا"، "الخميس"، أو "يوم 5 يناير" */
export function whenText(day: string, today: string, w: Where = DEFAULT_CTX): string {
  const n = daysBetween(today, day), t = tr(w.lang);
  if (n <= 0) return t("اليوم", "today", "النهارده");
  if (n === 1) return t("غدًا", "tomorrow", "بكرة");
  return n < 7 ? t("", "on ") + fmt(day, { weekday: "long" }, w) : t("يوم ", "on ") + longDay(day, w);
}

export function agoText(day: string, today: string, lang: Lang = "ar"): string {
  const n = daysBetween(day, today), t = tr(lang);
  if (n <= 0) return t("اليوم", "Today", "النهارده");
  if (n === 1) return t("أمس", "Yesterday", "امبارح");
  return t(n === 2 ? "قبل يومين" : n <= 10 ? `قبل ${n} أيام` : `قبل ${n} يومًا`, `${n} days ago`, n === 2 ? "من يومين" : n <= 10 ? `من ${n} أيام` : `من ${n} يوم`);
}
