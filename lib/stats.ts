// أرقام المحل. كل عميل بيتعد مرة واحدة في اليوم لكل منتج، عشان الرقم ميتنفخش من تحديث الصفحة.
import type { Item } from "./types";
import { OCCASIONS } from "./occasions";
import { fitsOccasion } from "./outfits";

export interface ShopEvent { day: string; kind: "shown" | "opened"; itemId: string; who: string } // who: رقم جهاز عشوائي
const MAX_EVENTS = 20_000;

export function addEvents(events: ShopEvent[], kind: ShopEvent["kind"], itemIds: string[], who: string, day: string): ShopEvent[] {
  const fresh = [...new Set(itemIds)].filter((itemId) => !events.some((e) => e.day === day && e.kind === kind && e.itemId === itemId && e.who === who));
  return fresh.length ? [...events, ...fresh.map((itemId) => ({ day, kind, itemId, who }))].slice(-MAX_EVENTS) : events;
}

export interface ShopStats { shown: number; opened: number; saved: number; perItem: Record<string, number> }

export function shopStats(products: Item[], events: ShopEvent[], wishes: Array<{ itemId: string }>): ShopStats {
  const mine = new Set(products.map((p) => p.id)), own = events.filter((e) => mine.has(e.itemId)), perItem: Record<string, number> = {};
  for (const e of own) if (e.kind === "shown") perItem[e.itemId] = (perItem[e.itemId] ?? 0) + 1;
  return { shown: own.filter((e) => e.kind === "shown").length, opened: own.filter((e) => e.kind === "opened").length, saved: wishes.filter((w) => mine.has(w.itemId)).length, perItem };
}

export const MIN_WARDROBES = 5; // أقل من كده الرقم ممكن يكشف دولاب حد بعينه
const NEEDS = [["shoes", "work", "جزم رسمي"], ["shoes", "outing", "جزم كاجوال"], ["outer", "wedding", "بليزرات وجواكت رسمي"], ["bottom", "work", "بناطيل رسمي"], ["top", "work", "قمصان وبلوزات رسمي"]] as const;

/** الأنواع الناقصة في أكبر عدد من الدواليب، من غير أي بيانات عن أصحابها. */
export function demand(items: Item[]): Array<{ name: string; wardrobes: number }> {
  const owners = new Map<string, Item[]>();
  for (const i of items) if (i.source === "wardrobe") owners.set(i.owner, [...(owners.get(i.owner) ?? []), i]);
  const wardrobes = [...owners.values()].filter((w) => w.length >= 3);
  return NEEDS.map(([category, occasion, name]) => {
    const occ = OCCASIONS.find((o) => o.id === occasion)!;
    return { name, wardrobes: wardrobes.filter((w) => !w.some((i) => i.category === category && fitsOccasion(i, occ))).length };
  }).filter((n) => n.wardrobes >= MIN_WARDROBES).sort((a, b) => b.wardrobes - a.wardrobes).slice(0, 2);
}
