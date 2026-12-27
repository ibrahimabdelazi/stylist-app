// التواريخ كلها بتوقيت القاهرة، بشكل YYYY-MM-DD
const cairo = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" });
export const dayOf = (at: Date | string = new Date()) => cairo.format(new Date(at));
export const isDay = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("ar-EG-u-nu-latn", { ...o, timeZone: "UTC" });
export const longDay = (day: string) => fmt({ day: "numeric", month: "long" }).format(new Date(day));

/** "النهارده"، "بكرة"، "الخميس"، أو "يوم 5 يناير" */
export function whenText(day: string, today: string): string {
  const n = daysBetween(today, day);
  return n <= 0 ? "النهارده" : n === 1 ? "بكرة" : n < 7 ? fmt({ weekday: "long" }).format(new Date(day)) : `يوم ${longDay(day)}`;
}

export function agoText(day: string, today: string): string {
  const n = daysBetween(day, today);
  return n <= 0 ? "النهارده" : n === 1 ? "إمبارح" : n === 2 ? "من يومين" : n <= 10 ? `من ${n} أيام` : `من ${n} يوم`;
}
