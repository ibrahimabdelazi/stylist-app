// صفحة النهارده: مناسبة اليوم، والقطع اللي متلبستش من فترة
import type { Wear } from "./db";
import type { Item } from "./types";
import { fridayWeekend } from "./countries";
import { dayOf, daysBetween } from "./days";

export const IDLE_DAYS = 30;

/** مناسبة يوم عادي: حسب اليوم وإجازة البلد، والباقي شغل. */
export function dayOccasion(day: string, country = "EG"): string {
  const wd = new Date(day).getUTCDay();
  return fridayWeekend(country) ? (wd === 5 ? "friday" : wd === 6 ? "outing" : "work") : wd === 0 || wd === 6 ? "outing" : "work";
}

export const lastWorn = (itemId: string, wears: Wear[]): string | null =>
  wears.reduce<string | null>((last, w) => (w.itemIds.includes(itemId) && (!last || w.date > last) ? w.date : last), null);

/** بيعد من آخر لبسة، أو من يوم ما القطعة اتضافت لو عمرها ما اتسجلت. */
export const isIdle = (item: Item, wears: Wear[], today: string) => daysBetween(lastWorn(item.id, wears) ?? dayOf(item.createdAt), today) >= IDLE_DAYS;
