// محرك تنسيق الأطقم: قواعد ثابتة تضمن إن الطقم سليم ومن الدولاب نفسه
import type { Item, Outfit, Gender } from "./types";
import type { Occasion } from "./occasions";
import { paletteScore, isDark } from "./colors";

const PER_SLOT = 12; // أقصى عدد قطع من كل نوع بندخله في التوليفات

export function fitsOccasion(item: Item, occ: Occasion, lenient = false): boolean {
  const slack = lenient ? 1 : 0;
  if (item.formality < occ.minFormality - slack || item.formality > occ.maxFormality + slack) return false;
  if (occ.avoidColors?.includes(item.color)) return false;
  if (occ.darkOnly && (item.category === "bottom" || item.category === "dress" || item.category === "outer") && !isDark(item.color)) return false;
  return true;
}

export function fitsGender(item: Item, g: Gender): boolean {
  return g === "unisex" || item.gender === "unisex" || item.gender === g;
}

function slotRank(items: Item[], occ: Occasion): Item[] {
  const mid = (occ.minFormality + occ.maxFormality) / 2;
  return [...items].sort((a, b) => Math.abs(a.formality - mid) - Math.abs(b.formality - mid)).slice(0, PER_SLOT);
}

interface Pools { top: Item[]; bottom: Item[]; dress: Item[]; shoes: Item[]; outer: Item[]; accessory: Item[] }

function pools(items: Item[], occ: Occasion): Pools {
  const by = (c: Item["category"], lenient = false) => slotRank(items.filter((i) => i.category === c && fitsOccasion(i, occ, lenient)), occ);
  return { top: by("top"), bottom: by("bottom"), dress: by("dress"), shoes: by("shoes"), outer: by("outer"), accessory: by("accessory", true) };
}

export function scoreOutfit(parts: Item[], occ: Occasion): number {
  const mid = (occ.minFormality + occ.maxFormality) / 2;
  const formality = parts.reduce((s, p) => s + Math.abs(p.formality - mid), 0) / parts.length;
  let score = paletteScore(parts.map((p) => p.color)) * 2 - formality;
  if (occ.needsOuterPreferred && parts.some((p) => p.category === "outer")) score += 1;
  // قاعدة معروفة: جزمة بني مع بنطلون أسود مش بتمشي
  const shoes = parts.find((p) => p.category === "shoes");
  const lower = parts.find((p) => p.category === "bottom" || p.category === "dress");
  if (shoes?.color === "بني" && lower?.color === "أسود") score -= 2;
  return Math.round(score * 100) / 100;
}

function combos(p: Pools): Item[][] {
  const bases: Item[][] = [];
  for (const t of p.top) for (const b of p.bottom) bases.push([t, b]);
  for (const d of p.dress) bases.push([d]);
  const out: Item[][] = [];
  for (const base of bases)
    for (const s of p.shoes) {
      out.push([...base, s]);
      for (const o of p.outer) out.push([...base, o, s]);
    }
  return out;
}

/** كل الأطقم السليمة اللي فيها القطعة دي بالذات، والباقي من الدولاب. */
export function outfitsWith(piece: Item, wardrobe: Item[], occ: Occasion): Array<{ parts: Item[]; score: number }> {
  if (!fitsOccasion(piece, occ, piece.category === "accessory")) return [];
  const p = pools(wardrobe, occ);
  p[piece.category] = [piece];
  if (piece.category === "dress") { p.top = []; p.bottom = []; }
  if (piece.category === "top" || piece.category === "bottom") p.dress = [];
  return combos(p)
    .map((parts) => (piece.category === "accessory" ? [...parts, piece] : parts))
    .filter((parts) => parts.includes(piece))
    .map((parts) => ({ parts, score: scoreOutfit(parts, occ) }))
    .filter((c) => c.score > 0);
}

/** بيزوّد أنسب إكسسوار من الدولاب، لو مش هيبوّظ ألوان الطقم. */
function withAccessory(parts: Item[], accessories: Item[], occ: Occasion): Item[] {
  const best = accessories
    .map((a) => ({ a, score: scoreOutfit([...parts, a], occ) }))
    .sort((x, y) => y.score - x.score)[0];
  return best && best.score > scoreOutfit(parts, occ) - 0.5 ? [...parts, best.a] : parts;
}

/**
 * القطع اللي ينفع تدخل مكان قطعة في الطقم من غير ما باقي الطقم يتغير: نفس النوع، ومناسبة للمناسبة.
 * من الدولاب الأول، ومن المحلات بس لو الدولاب مفيهوش حاجة تنفع. القطعة الحالية دايمًا في القايمة،
 * والترتيب ثابت طول ما باقي الطقم ثابت، عشان الضغطات ورا بعض تلف على كل البدايل.
 */
export function swapOptions(parts: Item[], pieceId: string, wardrobe: Item[], shopItems: Item[], occ: Occasion, gender: Gender): Item[] {
  const piece = parts.find((p) => p.id === pieceId);
  if (!piece) return [];
  const fits = (i: Item) => i.category === piece.category && fitsOccasion(i, occ, piece.category === "accessory");
  const own = wardrobe.filter(fits);
  const pool = own.length ? own : shopItems.filter((i) => fits(i) && fitsGender(i, gender));
  return [...pool.filter((i) => i.id !== piece.id), piece]
    .map((i) => ({ i, score: scoreOutfit(parts.map((p) => (p.id === piece.id ? i : p)), occ) }))
    .filter((o) => o.score > -1 || o.i.id === piece.id)
    .sort((a, b) => b.score - a.score || (a.i.id < b.i.id ? -1 : 1))
    .map((o) => o.i);
}

/** 3 أطقم مختلفة على قطعة معينة من الدولاب. */
export function buildAround(piece: Item, wardrobe: Item[], occ: Occasion, limit = 3): Outfit[] {
  const chosen: Item[][] = [];
  const seen = new Set<string>();
  for (const { parts } of outfitsWith(piece, wardrobe, occ).sort((a, b) => b.score - a.score)) {
    // الطقم يعتبر جديد لو فيه قطعة أساسية تانية غير القطعة نفسها
    const base = parts.filter((p) => p.id !== piece.id && ["top", "bottom", "dress"].includes(p.category)).map((p) => p.id).join();
    if (seen.has(base)) continue;
    seen.add(base);
    chosen.push(piece.category === "accessory" ? parts : withAccessory(parts, wardrobe.filter((i) => i.category === "accessory" && fitsOccasion(i, occ, true)), occ));
    if (chosen.length === limit) break;
  }
  return chosen.map((parts) => ({ itemIds: parts.map((p) => p.id), shopItemIds: [], score: scoreOutfit(parts, occ), reason: templateReason(parts, occ) }));
}

export interface BuildResult {
  candidates: Outfit[]; // مرتبة من الأحسن، متنوعة
  gaps: string[]; // أنواع ناقصة من الدولاب للمناسبة دي
}

// بيبني الأطقم من الدولاب، ولو فيه نوع ناقص يكمّله من منتجات المحلات بس
export function buildOutfits(wardrobe: Item[], shopItems: Item[], occ: Occasion, gender: Gender, limit = 8): BuildResult {
  const own = pools(wardrobe, occ);
  const shop = pools(shopItems.filter((i) => fitsGender(i, gender)), occ);
  const gaps: string[] = [];
  const merged: Pools = { ...own };

  const hasBase = (own.top.length && own.bottom.length) || own.dress.length;
  if (!hasBase) {
    gaps.push("base");
    // نكمّل الناقص بس: لو عنده فوق ومعندوش تحت، ناخد من المحل تحت بس
    if (own.top.length && !own.bottom.length) merged.bottom = shop.bottom;
    else if (own.bottom.length && !own.top.length) merged.top = shop.top;
    else { merged.top = shop.top; merged.bottom = shop.bottom; merged.dress = shop.dress; }
  }
  if (!own.shoes.length) { gaps.push("shoes"); merged.shoes = shop.shoes; }
  if (occ.needsOuterPreferred && !own.outer.length && shop.outer.length) { gaps.push("outer"); merged.outer = shop.outer.slice(0, 3); }

  const all = combos(merged)
    .map((parts) => ({ parts, score: scoreOutfit(parts, occ) }))
    .filter((c) => c.score > -1)
    .sort((a, b) => b.score - a.score);

  // تنوع: كل طقم لازم يختلف في قطعتين على الأقل عن اللي قبله
  // تنوع: كل طقم لازم يختلف في قطعتين على الأقل عن اللي قبله.
  // في اللفة الأولى كمان بنفضّل إن كل طقم يبدأ بقطعة فوق (أو فستان) مختلفة.
  const chosen: Item[][] = [];
  const differsEnough = (a: Item[], b: Item[]) => {
    const aIds = new Set(a.map((p) => p.id)), bIds = new Set(b.map((p) => p.id));
    return a.filter((p) => !bIds.has(p.id)).length >= 2 || b.filter((p) => !aIds.has(p.id)).length >= 2;
  };
  for (const pass of [1, 2]) {
    for (const c of all) {
      if (chosen.length >= limit) break;
      if (chosen.includes(c.parts)) continue;
      if (pass === 1 && chosen.some((prev) => prev[0].id === c.parts[0].id)) continue;
      if (chosen.every((prev) => differsEnough(prev, c.parts))) chosen.push(c.parts);
    }
  }

  return {
    gaps,
    candidates: chosen.map((parts) => withAccessory(parts, own.accessory, occ)).map((parts) => ({
      itemIds: parts.map((p) => p.id),
      shopItemIds: parts.filter((p) => p.source === "shop").map((p) => p.id),
      score: scoreOutfit(parts, occ),
      reason: templateReason(parts, occ),
    })),
  };
}

export function templateReason(parts: Item[], occ: Occasion): string {
  const colors = [...new Set(parts.map((p) => p.color))];
  const colorText = colors.length > 1 ? `ألوان ${colors.slice(0, -1).join(" و")} مع ${colors.at(-1)} متناسقة` : `لون ${colors[0]} واحد هادي`;
  return `${colorText}، ودرجة الرسمية مناسبة لـ${occ.name}.`;
}

export type OutfitError = string;

// التحقق من إن الطقم سليم (اختبار T3)
export function validateOutfit(o: Outfit, byId: Map<string, Item>, ownerId: string): OutfitError[] {
  const errs: OutfitError[] = [];
  if (new Set(o.itemIds).size !== o.itemIds.length) errs.push("قطعة متكررة");
  const parts: Item[] = [];
  for (const id of o.itemIds) {
    const it = byId.get(id);
    if (!it) { errs.push(`قطعة مش موجودة: ${id}`); continue; }
    if (it.source === "wardrobe" && it.owner !== ownerId) errs.push(`قطعة مش من دولاب المستخدم: ${id}`);
    if (it.source === "shop" && !o.shopItemIds.includes(id)) errs.push(`قطعة محل مش متعلّمة: ${id}`);
    parts.push(it);
  }
  for (const id of o.shopItemIds) if (!o.itemIds.includes(id)) errs.push(`قطعة محل برة الطقم: ${id}`);
  const count = (c: Item["category"]) => parts.filter((p) => p.category === c).length;
  const t = count("top"), b = count("bottom"), d = count("dress");
  const twoPiece = t === 1 && b === 1 && d === 0;
  const onePiece = d === 1 && t === 0 && b === 0;
  if (!twoPiece && !onePiece) errs.push("الطقم لازم يبقى (فوق + تحت) أو فستان واحد");
  if (count("shoes") !== 1) errs.push("لازم جزمة واحدة");
  if (count("outer") > 1) errs.push("أكتر من جاكت");
  if (count("accessory") > 1) errs.push("أكتر من إكسسوار");
  return errs;
}
