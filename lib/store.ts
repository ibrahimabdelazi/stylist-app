// التسوق على قد الدولاب: المنتجات متترتبة حسب اللي هتزوّده لدولاب العميل
import type { Item } from "./types";
import type { Profile, StyleId } from "./db";
import { fitsGender } from "./outfits";
import { DEFAULT_CTX, type Ctx } from "./i18n";
import { coveredOccasions, pieceValue } from "./purchase";

/** حدود لبس العميل: بتطبق على منتجات المحلات بس، دولابه هو حر فيه. */
export function allowed(item: Item, p: Pick<Profile, "gender" | "avoid" | "noShorts">): boolean {
  return fitsGender(item, p.gender) && !p.avoid?.includes(item.color) && !(p.noShorts && /شورت|برمودا|\bshorts\b/i.test(item.name));
}

const MATCH: Record<StyleId, (i: Item) => boolean> = {
  classic: (i) => i.formality >= 4 && i.category !== "dress",
  casual: (i) => i.formality <= 3,
  modest: (i) => /عبا[ءي]ة|طرحة|حجاب|جيبة|تنورة|بلوزة|واسع|جلاب|قفطان|\b(?:abaya|headscarf|hijab|skirt|blouse|wide|kaftan|maxi)/i.test(i.name),
  evening: (i) => i.formality === 5,
};
export const matchesStyle = (item: Item, styles: StyleId[] = []) => styles.some((s) => MATCH[s](item));

export interface StoreEntry { item: Item; count: number; unlocks: string[]; occasions: string[] }

export function storeFor(wardrobe: Item[], products: Item[], profile: Profile, w: Pick<Ctx, "lang" | "country"> = DEFAULT_CTX): StoreEntry[] {
  const covered = coveredOccasions(wardrobe, profile.gender, w);
  return products.filter((i) => allowed(i, profile))
    .map((item) => {
      const v = pieceValue(item, wardrobe, covered, w, profile.gender);
      return { item, count: v.count, unlocks: v.unlocks.map((o) => o.id), occasions: v.best.map((b) => b.occ.id) };
    })
    .sort((a, b) => b.unlocks.length - a.unlocks.length
      || Number(matchesStyle(b.item, profile.styles)) - Number(matchesStyle(a.item, profile.styles))
      || b.count - a.count || a.item.shop!.price - b.item.shop!.price);
}

/** مقاس العميل من مقاسات المنتج، لو معروف وموجود. */
export function mySize(item: Item, sizes: Profile["sizes"]): string | null {
  const s = item.category === "shoes" ? sizes?.shoes : item.category === "accessory" ? undefined : sizes?.clothes;
  return s && item.shop!.sizes.some((x) => x.toUpperCase() === s.toUpperCase()) ? s : null;
}

/** حد "الأرخص": رقم مدوّر حوالين تلت الأسعار، عشان يمشي مع أي عملة. */
export function cheapLimit(prices: number[]): number {
  const v = [...prices].sort((a, b) => a - b)[Math.floor(prices.length / 3)] ?? 0, step = 10 ** Math.floor(Math.log10(v || 1));
  return Math.ceil(v / step) * step;
}
