// نقطة الدخول: من الدولاب والمناسبة لـ 3 أطقم
import type { Item, Gender, Outfit } from "./types";
import type { Occasion } from "./occasions";
import { tr } from "./i18n";
import { buildOutfits, validateOutfit } from "./outfits";

export type Picker = (cands: Outfit[], byId: Map<string, Item>, occ: Occasion) => Promise<Outfit[]>;

export interface StyleResult { outfits: Outfit[]; gaps: string[]; usedAI: boolean; ms: number; message?: string }

export async function suggest(ownerId: string, all: Item[], occ: Occasion, gender: Gender, picker?: Picker): Promise<StyleResult> {
  const started = Date.now();
  const wardrobe = all.filter((i) => i.source === "wardrobe" && i.owner === ownerId);
  const shopItems = all.filter((i) => i.source === "shop");
  const byId = new Map(all.map((i) => [i.id, i]));
  const { candidates, gaps } = buildOutfits(wardrobe, shopItems, occ, gender);
  if (!candidates.length)
    return { outfits: [], gaps, usedAI: false, ms: Date.now() - started, message: tr(occ.lang)("القطع في دولابك لا تكفي لهذه المناسبة. أضف قطعًا أخرى.", "There aren't enough pieces in your wardrobe for this occasion yet. Add a few more.", "القطع اللي في دولابك مش كفاية للمناسبة دي. ضيف قطع تانية.") };

  let outfits = candidates.slice(0, 3);
  let usedAI = false;
  if (picker && candidates.length > 3) {
    try {
      const picked = await picker(candidates, byId, occ);
      if (picked.length) { outfits = picked; usedAI = true; }
    } catch (e) {
      console.error("AI pick failed, using rules:", e);
    }
  }
  // حماية أخيرة: أي طقم فيه غلط ميطلعش للمستخدم
  outfits = outfits.filter((o) => validateOutfit(o, byId, ownerId).length === 0);
  return { outfits, gaps, usedAI, ms: Date.now() - started };
}
