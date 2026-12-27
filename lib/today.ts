// صفحة النهارده: المناسبة الجاية، والقطع اللي متلبستش من فترة
import type { Profile, Wear } from "./db";
import type { Item } from "./types";
import { OCCASIONS } from "./occasions";
import { dayOf, daysBetween } from "./days";

export const IDLE_DAYS = 30;

/** المناسبة اللي العميل كاتبها لو لسه مجاتش، وإلا حسب اليوم: الجمعة زيارة، السبت خروجة، والباقي شغل. */
export function nextOccasion(plan: Profile["plan"], today: string): { id: string; date: string; planned: boolean } {
  if (plan && plan.date >= today && OCCASIONS.some((o) => o.id === plan.occasion)) return { id: plan.occasion, date: plan.date, planned: true };
  const wd = new Date(today).getUTCDay();
  return { id: wd === 5 ? "friday" : wd === 6 ? "outing" : "work", date: today, planned: false };
}

export const lastWorn = (itemId: string, wears: Wear[]): string | null =>
  wears.reduce<string | null>((last, w) => (w.itemIds.includes(itemId) && (!last || w.date > last) ? w.date : last), null);

/** بيعد من آخر لبسة، أو من يوم ما القطعة اتضافت لو عمرها ما اتسجلت. */
export const isIdle = (item: Item, wears: Wear[], today: string) => daysBetween(lastWorn(item.id, wears) ?? dayOf(item.createdAt), today) >= IDLE_DAYS;
