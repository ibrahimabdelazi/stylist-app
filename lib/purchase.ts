// "أشتريها ولا لأ؟": قرار بقواعد ثابتة من دولاب المستخدم نفسه
import type { Gender, Item } from "./types";
import type { ItemFields } from "./validate";
import { occasionsFor, type Occasion } from "./occasions";
import { and, DEFAULT_CTX, lower, tr, type Ctx, type Lang } from "./i18n";
import { buildOutfits, fitsGender, outfitsWith } from "./outfits";

export const CANDIDATE_ID = "candidate";
export const MIN_WARDROBE = 3;
export const ENOUGH = 3; // أقل عدد أطقم يخلي القطعة تستاهل

export type Verdict = "buy" | "maybe" | "skip";
export interface PurchaseResult {
  verdict: Verdict;
  reason: string;
  similar: Item[];
  count: number; // كام طقم مختلف هتدخل فيه
  outfits: Array<{ occasion: string; items: Item[] }>;
  unlocks: string[]; // مناسبات الدولاب لوحده مكنش بيكفيها
  alternatives: Array<{ item: Item; count: number }>;
}

type Where = Pick<Ctx, "lang" | "country">;

/** "3 أطقم"، ولما العدد يكبر بنقف عند 10 عشان الرقم يفضل له معنى. */
export const outfitCountText = (n: number, lang: Lang = "ar") => tr(lang)(
  n > 10 ? "أكثر من 10 أطقم" : n === 1 ? "طقم واحد" : n === 2 ? "طقمان" : `${n} أطقم`, n > 10 ? "10+ outfits" : n === 1 ? "1 outfit" : `${n} outfits`,
  n > 10 ? "أكتر من 10 أطقم" : n === 1 ? "طقم واحد" : n === 2 ? "طقمين" : `${n} أطقم`);

/** الكلمة اللي بتقول القطعة دي إيه: الأولى بالعربي ("قميص أبيض")، والأخيرة بالإنجليزي ("White shirt"). */
const noun = (s: string) => { const w = s.trim().toLowerCase().split(/\s+/); return /[\u0600-\u06ff]/.test(s) ? w[0] : w.at(-1); };

/** نفس النوع واللون، ونفس الرسمية أو نفس الاسم برسمية قريبة. الإكسسوار لازم نفس الاسم (ساعة مش زي حزام). */
export function isSimilar(a: Pick<Item, "category" | "color" | "formality" | "name">, b: typeof a): boolean {
  if (a.category !== b.category || a.color !== b.color) return false;
  const gap = Math.abs(a.formality - b.formality), sameName = noun(a.name) === noun(b.name);
  return a.category === "accessory" ? sameName && gap <= 1 : gap === 0 || (sameName && gap <= 1);
}

export interface PieceValue { count: number; best: Array<{ occ: Occasion; parts: Item[]; score: number }>; unlocks: Occasion[] }

/** المناسبات اللي الدولاب لوحده بيطلّع ليها طقم كامل. */
export const coveredOccasions = (wardrobe: Item[], gender: Gender, w: Where = DEFAULT_CTX) =>
  new Set(occasionsFor(w).filter((occ) => buildOutfits(wardrobe, [], occ, gender, 1).candidates.length).map((o) => o.id));

/** القطعة دي هتزوّد إيه للدولاب: كام طقم، وأحسن طقم لكل مناسبة، وأنهي مناسبات مكنش ليها طقم. */
export function pieceValue(piece: Item, wardrobe: Item[], covered: Set<string>, w: Where = DEFAULT_CTX, gender?: Gender): PieceValue {
  const { all, count } = wearings(piece, wardrobe, w, gender);
  const best = occasionsFor(w).flatMap((occ) => all.filter((o) => o.occ.id === occ.id).sort((a, b) => b.score - a.score).slice(0, 1)).sort((a, b) => b.score - a.score);
  return { count, best, unlocks: best.filter((o) => !covered.has(o.occ.id)).map((o) => o.occ) };
}

function wearings(piece: Item, wardrobe: Item[], w: Where, gender?: Gender) {
  const all = occasionsFor(w).flatMap((occ) => outfitsWith(piece, wardrobe, occ, gender).map((o) => ({ occ, ...o })));
  // الجاكت والجزمة بيضاعفوا العدد من غير ما الطقم يتغير بجد، فبنعد اختلاف القطع الأساسية بس
  const key = (parts: Item[]) => parts.filter((p) => p.id !== piece.id && (p.category === "top" || p.category === "bottom" || p.category === "dress")).map((p) => p.id).sort().join("+");
  return { all, count: new Set(all.map((o) => key(o.parts))).size };
}

export function evaluatePurchase(fields: ItemFields, owner: string, wardrobe: Item[], shopItems: Item[], gender: Gender, w: Where = DEFAULT_CTX): PurchaseResult {
  const { lang } = w, t = tr(lang);
  const piece: Item = { ...fields, id: CANDIDATE_ID, owner, source: "wardrobe", createdAt: "" };
  const similar = wardrobe.filter((x) => isSimilar(piece, x));
  const { count, best, unlocks: opened } = pieceValue(piece, wardrobe, coveredOccasions(wardrobe, gender, w), w, gender);
  const unlocks = opened.map((o) => o.name);

  let verdict: Verdict, reason: string;
  if (similar.length) {
    verdict = "skip";
    reason = t(`عندك في الدولاب ${similar[0].name}، وتؤدي الغرض نفسه.`, `You already own something that does the same job: ${lower(lang, similar[0].name)}.`, `عندك في الدولاب ${similar[0].name}، وبتأدي نفس الغرض.`);
  } else if (count === 0) {
    verdict = "skip";
    reason = t("لا توجد في دولابك قطع تكمل معها طقمًا. ستحتاج إلى شراء قطع أخرى لتلبسها.", "Nothing in your wardrobe completes an outfit with it, so you'd have to buy more pieces to wear it.", "مفيش في دولابك قطع تكمّل معاها طقم. هتحتاج تشتري حاجات تانية عشان تلبسها.");
  } else if (unlocks.length) {
    verdict = "buy";
    reason = t(`تكمل دولابك في: ${unlocks.join("، ")}. لم يكن عندك طقم كامل لها.`, `It completes your wardrobe for: ${and(lang, unlocks.map((u) => lower(lang, u)))}. You had no full outfit for that before.`, `هتكمّل دولابك في: ${unlocks.join("، ")}. ماكانش عندك طقم كامل ليها.`);
  } else if (count >= ENOUGH) {
    verdict = "buy";
    reason = t(`ليس عندك مثلها، وتستطيع لبسها مع ملابسك بأكثر من شكل (${outfitCountText(count)}).`, `You don't own anything like it, and it works in ${outfitCountText(count, lang)} with your clothes.`, `معندكش زيها، وهتلبسها مع لبسك بكذا شكل (${outfitCountText(count, lang)}).`);
  } else {
    verdict = "maybe";
    reason = t(`ليس عندك مثلها، لكنها لا تناسب الكثير من ملابسك (${outfitCountText(count)} فقط).`, `You don't own anything like it, but it only works in ${outfitCountText(count, lang)} with your clothes.`, `معندكش زيها، بس مش هتليق مع حاجات كتير من لبسك (${outfitCountText(count, lang)} بس).`);
  }

  const alternatives = verdict === "buy" ? [] : shopItems
    .filter((s) => s.category === piece.category && fitsGender(s, gender) && !isSimilar(s, piece) && !wardrobe.some((x) => isSimilar(s, x)))
    .map((item) => ({ item, count: wearings(item, wardrobe, w, gender).count }))
    .filter((a) => a.count >= ENOUGH && (similar.length > 0 || a.count > count))
    .sort((a, b) => b.count - a.count || a.item.shop!.price - b.item.shop!.price)
    .slice(0, 2);

  return { verdict, reason, similar: similar.slice(0, 3), count, unlocks, alternatives, outfits: best.slice(0, 3).map((o) => ({ occasion: o.occ.name, items: o.parts })) };
}
