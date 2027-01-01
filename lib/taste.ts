// ذوق العميل: بيتعلم من "عجبني" و"مش ذوقي". بيأثر على ترتيب الأطقم، ومبيخفيش قطعة من الدولاب.
import type { Item } from "./types";

export const WHYS = ["color", "match", "formal", "casual"] as const;
export type Why = (typeof WHYS)[number];
/** الألوان والرسمية محفوظين مع الرأي، عشان يفضل مفهوم لو القطعة اتمسحت. */
export interface Vote { owner: string; itemIds: string[]; liked: boolean; why?: Why; color?: string; colors: string[]; level: number; occasion: string; at: string }
export const MAX_VOTES = 200; // آخر آراء العميل، عشان الذوق القديم يسيب مكان للجديد

const main = (parts: Item[]) => parts.filter((p) => p.category !== "accessory");
const levelOf = (parts: Item[]) => { const m = main(parts); return m.reduce((s, p) => s + p.formality, 0) / (m.length || 1); };
/** القطع الأساسية بس: تغيير الجزمة أو الساعة مش بيخلي الطقم جديد. */
export const baseKey = (parts: Item[]) => parts.filter((p) => ["top", "bottom", "dress"].includes(p.category)).map((p) => p.id).sort().join("+");
const fullKey = (ids: string[]) => [...ids].sort().join("+");

export function makeVote(owner: string, parts: Item[], occasion: string, v: { liked: boolean; why?: Why; color?: string }, at = new Date().toISOString()): Vote {
  return { owner, itemIds: parts.map((p) => p.id), ...v, colors: [...new Set(parts.map((p) => p.color))], level: levelOf(parts), occasion, at };
}
export const sameOutfit = (a: string[], b: string[]) => fullKey(a) === fullKey(b);

/** من 0 (مش ذوقه خالص) لـ 1 (ذوقه)، و0.5 لو منعرفش. */
export function tasteOf(votes: Vote[]): (parts: Item[], occasion: string) => number {
  const color = new Map<string, number>(), item = new Map<string, number>(), add = (m: Map<string, number>, k: string, n: number) => m.set(k, (m.get(k) ?? 0) + n);
  for (const v of votes) {
    if (v.why === "color" && v.color) { add(color, v.color, -0.17); continue; } // 3 مرات بينزلوا اللون للصفر
    if (v.why === "formal" || v.why === "casual") continue;
    for (const c of v.liked ? v.colors : []) add(color, c, 0.05);
    for (const id of v.itemIds) add(item, id, v.liked ? 0.1 : -0.08);
  }
  const level = votes.filter((v) => v.why === "formal" || v.why === "casual"), disliked = new Set(votes.filter((v) => !v.liked).map((v) => fullKey(v.itemIds)));
  return (parts, occasion) => {
    if (disliked.has(fullKey(parts.map((p) => p.id)))) return 0;
    const fits = parts.map((p) => 0.5 + (color.get(p.color) ?? 0) + (item.get(p.id) ?? 0)), low = Math.min(...fits);
    // قطعة واحدة مش عاجباه كفاية تنزّل الطقم، فمبنخبيهاش ورا المتوسط
    let s = low < 0.45 ? low : fits.reduce((a, b) => a + b, 0) / fits.length;
    const at = levelOf(parts);
    for (const v of level) if (v.occasion === occasion && (v.why === "formal" ? at >= v.level : at <= v.level)) s -= 0.15;
    return Math.min(1, Math.max(0, s));
  };
}

/** الأطقم والألوان اللي رفضها: بترجع بس لو الدولاب مفيهوش غيرها. */
export function rejectedOf(votes: Vote[]): (parts: Item[]) => boolean {
  const no = votes.filter((v) => !v.liked), all = new Set(no.map((v) => fullKey(v.itemIds))), match = no.filter((v) => v.why === "match").map((v) => v.itemIds);
  const colors = new Map<string, number>();
  for (const v of no) if (v.why === "color" && v.color) colors.set(v.color, (colors.get(v.color) ?? 0) + 1);
  return (parts) => {
    if (parts.some((p) => (colors.get(p.color) ?? 0) >= 3)) return true; // رفض اللون 3 مرات
    const base = baseKey(parts).split("+");
    return all.has(fullKey(parts.map((p) => p.id))) || match.some((ids) => base.every((id) => ids.includes(id)));
  };
}
