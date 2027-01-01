// محرك تنسيق الأطقم: قواعد ثابتة تضمن إن الطقم سليم ومن الدولاب نفسه
import type { Item, Outfit, Gender } from "./types";
import type { Occasion } from "./occasions";
import { isDark, colorName } from "./colors";
import { isRobe, rateOutfit, robeFirst, WEIGHTS, type RateOptions } from "./rating";
import { and, lower } from "./i18n";

const PER_SLOT = 12; // أقصى عدد قطع من كل نوع بندخله في التوليفات

export function fitsOccasion(item: Item, occ: Occasion, lenient = false): boolean {
  const slack = lenient ? 1 : 0;
  if (item.formality < occ.minFormality - slack || item.formality > occ.maxFormality + slack) return false;
  if (occ.avoidColors?.includes(item.color)) return false;
  if (occ.noWhiteDress && item.category === "dress" && item.gender !== "men" && item.color === "أبيض") return false;
  if (occ.darkOnly && !isRobe(item) && (item.category === "bottom" || item.category === "dress" || item.category === "outer") && !isDark(item.color)) return false;
  return true;
}

export function fitsGender(item: Item, g: Gender): boolean {
  return g === "unisex" || item.gender === "unisex" || item.gender === g;
}

/** الأقرب لرسمية المناسبة الأول. واللي ظهر قريب بيتأخر، عشان الدولاب الكبير كله ياخد دوره. */
function slotRank(items: Item[], occ: Occasion, seen?: Map<string, number>): Item[] {
  const mid = (occ.minFormality + occ.maxFormality) / 2, rank = (i: Item) => Math.abs(i.formality - mid) + (seen?.get(i.id) ?? 0) / 2;
  return [...items].sort((a, b) => rank(a) - rank(b)).slice(0, PER_SLOT);
}

interface Pools { top: Item[]; bottom: Item[]; dress: Item[]; shoes: Item[]; outer: Item[]; accessory: Item[] }

function pools(items: Item[], occ: Occasion, seen?: Map<string, number>): Pools {
  const by = (c: Item["category"], lenient = false) => slotRank(items.filter((i) => i.category === c && fitsOccasion(i, occ, lenient)), occ, seen);
  return { top: by("top"), bottom: by("bottom"), dress: by("dress"), shoes: by("shoes"), outer: by("outer"), accessory: by("accessory", true) };
}

/** الدرجة من 100. صفر يعني الطقم مرفوض. */
export const scoreOutfit = (parts: Item[], occ: Occasion, opts?: RateOptions): number => rateOutfit(parts, occ, opts).total;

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
export function outfitsWith(piece: Item, wardrobe: Item[], occ: Occasion, gender?: Gender): Array<{ parts: Item[]; score: number }> {
  if (!fitsOccasion(piece, occ, piece.category === "accessory")) return [];
  const p = pools(wardrobe.filter((i) => !gender || fitsGender(i, gender)), occ);
  p[piece.category] = [piece];
  if (piece.category === "dress") { p.top = []; p.bottom = []; }
  if (piece.category === "top" || piece.category === "bottom") p.dress = [];
  return combos(p)
    .map((parts) => (piece.category === "accessory" ? [...parts, piece] : parts))
    .filter((parts) => parts.includes(piece))
    .map((parts) => ({ parts, score: scoreOutfit(parts, occ, { gender }) }))
    .filter((c) => c.score > 0);
}

/** بيزوّد أنسب إكسسوار من الدولاب، لو مش هيبوّظ ألوان الطقم. */
function withAccessory(parts: Item[], accessories: Item[], occ: Occasion, opts?: RateOptions): Item[] {
  const best = accessories
    .map((a) => ({ a, score: scoreOutfit([...parts, a], occ, opts) }))
    .sort((x, y) => y.score - x.score)[0];
  return best && best.score > scoreOutfit(parts, occ, opts) - 3 ? [...parts, best.a] : parts;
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
  const own = wardrobe.filter((i) => fits(i) && (fitsGender(i, gender) || i.id === piece.id));
  const pool = own.length ? own : shopItems.filter((i) => fits(i) && fitsGender(i, gender));
  return [...pool.filter((i) => i.id !== piece.id), piece]
    .map((i) => ({ i, score: scoreOutfit(parts.map((p) => (p.id === piece.id ? i : p)), occ, { gender }) }))
    .filter((o) => o.score > 0 || o.i.id === piece.id)
    .sort((a, b) => b.score - a.score || (a.i.id < b.i.id ? -1 : 1))
    .map((o) => o.i);
}

function toOutfit(parts: Item[], occ: Occasion, opts?: RateOptions): Outfit {
  const rating = rateOutfit(parts, occ, opts);
  return { itemIds: parts.map((p) => p.id), shopItemIds: parts.filter((p) => p.source === "shop").map((p) => p.id), score: rating.total, rating: rating.parts, reason: templateReason(parts, occ) };
}

/** 3 أطقم مختلفة على قطعة معينة من الدولاب. */
export function buildAround(piece: Item, wardrobe: Item[], occ: Occasion, gender?: Gender, limit = 3): Outfit[] {
  const chosen: Item[][] = [];
  const seen = new Set<string>();
  for (const { parts } of outfitsWith(piece, wardrobe, occ, gender).sort((a, b) => b.score - a.score)) {
    // الطقم يعتبر جديد لو فيه قطعة أساسية تانية غير القطعة نفسها
    const base = parts.filter((p) => p.id !== piece.id && ["top", "bottom", "dress"].includes(p.category)).map((p) => p.id).join();
    if (seen.has(base)) continue;
    seen.add(base);
    chosen.push(piece.category === "accessory" ? parts : withAccessory(parts, wardrobe.filter((i) => i.category === "accessory" && (!gender || fitsGender(i, gender)) && fitsOccasion(i, occ, true)), occ, { gender }));
    if (chosen.length === limit) break;
  }
  return chosen.map((parts) => toOutfit(parts, occ, { gender }));
}

/** اللي نعرفه عن العميل. stale: أطقم منرجعلهاش غير لو مفيش غيرها (مرفوضة أو اتلبست قريب). */
export interface Memory extends Omit<RateOptions, "gender"> { stale?: (parts: Item[]) => boolean }

export interface BuildResult {
  candidates: Outfit[]; // مرتبة من الأحسن، متنوعة
  gaps: string[]; // أنواع ناقصة من الدولاب للمناسبة دي
}

/** خانات الطقم من الدولاب، والنوع الناقص بس بيتكمّل من المحلات. */
function slots(wardrobe: Item[], shopItems: Item[], occ: Occasion, gender: Gender, seen?: Map<string, number>) {
  const own = pools(wardrobe.filter((i) => fitsGender(i, gender)), occ, seen), shop = pools(shopItems.filter((i) => fitsGender(i, gender)), occ);
  const gaps: string[] = [], merged: Pools = { ...own };
  const hasBase = (own.top.length && own.bottom.length) || own.dress.length;
  if (!hasBase) {
    gaps.push("base");
    // نكمّل الناقص بس: لو عنده فوق ومعندوش تحت، ناخد من المحل تحت بس
    if (own.top.length && !own.bottom.length) merged.bottom = shop.bottom;
    else if (own.bottom.length && !own.top.length) merged.top = shop.top;
    else { merged.top = shop.top; merged.bottom = shop.bottom; merged.dress = shop.dress; }
  }
  if (!own.shoes.length) { gaps.push("shoes"); merged.shoes = shop.shoes; }
  if (occ.needsOuterPreferred && !(robeFirst(occ) && own.dress.some(isRobe)) && !own.outer.length && shop.outer.length) { gaps.push("outer"); merged.outer = shop.outer.slice(0, 3); }
  return { own, merged, gaps };
}

// بيبني الأطقم من الدولاب، ولو فيه نوع ناقص يكمّله من منتجات المحلات بس
export function buildOutfits(wardrobe: Item[], shopItems: Item[], occ: Occasion, gender: Gender, limit = 8, memory: Memory = {}): BuildResult {
  const { seen, stale } = memory, opts: RateOptions = { gender, seen, taste: memory.taste };
  // اللي بينسّق للاتنين: أطقم رجالي لوحدها وحريمي لوحدها، وبناخد الناحية اللي دولابها أكمل
  const sides = (gender === "unisex" ? (["men", "women"] as const) : [gender]).map((g) => slots(wardrobe, shopItems, occ, g, seen));
  const least = Math.min(...sides.map((s) => s.gaps.length)), open = sides.filter((s) => s.gaps.length === least);
  const gaps = open[0].gaps, accessories = [...new Set(open.flatMap((s) => s.own.accessory))];

  const unique = new Map(open.flatMap((s) => combos(s.merged)).map((parts) => [parts.map((p) => p.id).join(), parts]));
  const all = [...unique.values()]
    .map((parts) => ({ parts, score: scoreOutfit(parts, occ, opts) }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score);

  // تنوع: كل طقم لازم يختلف في قطعتين على الأقل عن اللي قبله.
  // في اللفة الأولى كمان بنفضّل إن كل طقم يبدأ بقطعة فوق (أو فستان) مختلفة.
  const chosen: Item[][] = [];
  const differsEnough = (a: Item[], b: Item[]) => {
    const aIds = new Set(a.map((p) => p.id)), bIds = new Set(b.map((p) => p.id));
    return a.filter((p) => !bIds.has(p.id)).length >= 2 || b.filter((p) => !aIds.has(p.id)).length >= 2;
  };
  const isStale = stale ?? (() => false), fresh = all.filter((c) => !isStale(c.parts)), old = all.filter((c) => isStale(c.parts));
  for (const [list, max] of [[fresh, limit], [old, Math.min(limit, 3)]] as const)
    for (const pass of [1, 2]) {
      for (const c of list) {
        if (chosen.length >= max) break;
        if (chosen.includes(c.parts)) continue;
        if (pass === 1 && chosen.some((prev) => prev[0].id === c.parts[0].id)) continue;
        if (chosen.every((prev) => differsEnough(prev, c.parts))) chosen.push(c.parts);
      }
    }

  return {
    gaps,
    candidates: chosen.map((parts) => toOutfit(withAccessory(parts, accessories, occ, opts), occ, opts)),
  };
}

/** سبب جاهز من غير ذكاء اصطناعي. مبيقولش إن الألوان ماشية غير لو درجتها فعلًا كده. */
export function templateReason(parts: Item[], occ: Occasion): string {
  const { lang } = occ, colors = [...new Set(parts.map((p) => p.color))].map((c) => lower(lang, colorName(c, lang)));
  const many = colors.length > 1, calm = rateOutfit(parts, occ).parts.colors >= WEIGHTS.colors * 0.7;
  if (lang === "en") {
    const list = and(lang, colors);
    return `${list.charAt(0).toUpperCase()}${list.slice(1)} ${!many ? "from head to toe keeps it simple" : calm ? "work well together" : "make a bold, colorful mix"}, and the outfit is dressed up just enough for the occasion.`;
  }
  if (lang === "eg") return `${many ? `${colors.slice(0, -1).join(" و")} مع ${colors.at(-1)} ${calm ? "ألوان ماشية مع بعض" : "ألوان جريئة وملفتة"}` : `لون واحد هادي، ${colors[0]}`}، ورسمي على قد المناسبة: ${occ.name}.`;
  return `${many ? `${colors.slice(0, -1).join(" و")} مع ${colors.at(-1)} ${calm ? "ألوان متناسقة" : "ألوان جريئة وملفتة"}` : `لون واحد هادئ هو ال${colors[0]}`}، ودرجة الرسمية تناسب مناسبتك: ${occ.name}.`;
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
