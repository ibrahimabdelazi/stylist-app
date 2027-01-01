// "ناقصك إيه؟": القطع اللي دولاب العميل محتاجها فعلًا، ولكل قطعة سبب، ومنتج من محل في بلده لو موجود
import { ART, artImage, artName, basicsFor, type ArtId } from "./art";
import type { Profile } from "./db";
import { and, comma, DEFAULT_CTX, lower, tr, type Ctx } from "./i18n";
import { occasionsFor, type Occasion } from "./occasions";
import { buildOutfits, fitsOccasion, scoreOutfit } from "./outfits";
import { CANDIDATE_ID, coveredOccasions, ENOUGH, isSimilar, outfitCountText, pieceValue, type Verdict } from "./purchase";
import { allowed } from "./store";
import type { Gender, Item } from "./types";

export const MAX_MISSING = 3;
interface Look { occ: Occasion; parts: Item[] }
export interface Missing {
  piece: Item; // قطعة أساسية بصورة جاهزة، مش منتج
  forPiece: boolean; // ناقصة عشان القطعة اللي اتصورت تتلبس، مش عشان الدولاب نفسه
  why: string;
  looks: Look[]; // الأطقم اللي القطعة دي هتكمّلها، وبيها بنختار المنتج
  product?: Item;
}

type Where = Pick<Ctx, "lang" | "country">;
type Limits = Pick<Profile, "gender" | "avoid" | "noShorts">;

const SMART: Record<Gender, ArtId[]> = { men: ["blazer-navy", "trouser-navy", "loafer-brown"], women: ["blazer-black", "skirt-black", "dress-navy"], unisex: ["blazer-black", "trouser-brown"] };

/** القطع الأساسية اللي بنرشح منها. الإكسسوار مش ناقص أبدًا لأن الطقم بيكمل من غيره. */
function basics(p: Limits, w: Where): Item[] {
  return [...new Set([...basicsFor(p.gender, w.country), ...SMART[p.gender]])].map((id): Item => {
    const { category, color, formality, gender } = ART[id];
    return { id: `need-${id}`, owner: "", source: "shop", category, color, formality, gender, name: artName(id, w), image: artImage(id), createdAt: "" };
  }).filter((i) => i.category !== "accessory" && allowed(i, p));
}

/** أرخص منتج يقوم بنفس الدور في كل الأطقم دي، والأولوية لنفس اللون والشكل. */
function productFor(piece: Item, looks: Look[], products: Item[], gender: Gender): Item | undefined {
  return products.filter((s) => s.category === piece.category && looks.every(({ occ, parts }) => fitsOccasion(s, occ) && scoreOutfit(parts.map((x) => (x.id === piece.id ? s : x)), occ, { gender }) > 0))
    .sort((a, b) => Number(isSimilar(b, piece)) - Number(isSimilar(a, piece)) || a.shop!.price - b.shop!.price)[0];
}

/**
 * الترتيب: اللي يخلي القطعة المصوّرة تتلبس، وبعده اللي يكمّل مناسبات مفيش ليها طقم.
 * ولو مفيش ناقص من الاتنين، قطعة واحدة بس تزوّد أطقم جديدة.
 */
export function missingPieces(candidate: Item, verdict: Verdict, wardrobe: Item[], shopItems: Item[], p: Limits, w: Where = DEFAULT_CTX): Missing[] {
  const t = tr(w.lang), out: Missing[] = [], occasions = occasionsFor(w), piece = { ...candidate, id: CANDIDATE_ID };
  let have = verdict === "buy" ? [...wardrobe, piece] : wardrobe;
  const owned = (i: Item) => [...have, piece].some((x) => isSimilar(i, x));
  const pool = () => basics(p, w).filter((i) => !owned(i));
  const products = shopItems.filter((i) => allowed(i, p) && !owned(i));
  const names = (list: Occasion[]) => (w.lang === "en" ? and(w.lang, list.map((o) => lower(w.lang, o.name))) : comma(w.lang, list.map((o) => o.name)));
  const add = (item: Item, looks: Look[], forPiece: boolean, why: (shown: Item) => string) => {
    const product = productFor(item, looks, products, p.gender);
    out.push({ piece: item, forPiece, why: why(product ?? item), looks, product }); // العدد بيتحسب على القطعة اللي هتظهر للعميل
    have = [...have, item];
  };
  /** لما الناقص أكتر من قطعة: نفس محرك الأطقم بيكمّل الخانات الفاضية من القطع الأساسية. */
  const addSet = (from: Item[], occs: Occasion[], forPiece: boolean) => {
    const basic = pool(), byId = new Map([...from, ...basic].map((i) => [i.id, i]));
    for (const occ of occs) {
      const c = buildOutfits(from, basic, occ, p.gender, 1).candidates.find((o) => o.score > 0 && (!forPiece || o.itemIds.includes(CANDIDATE_ID)));
      // الجاكيت بيحسّن الطقم بس مش شرط، فمش بنطلبه مع القطع الضرورية
      const parts = c?.itemIds.map((id) => byId.get(id)!).filter((i) => i.category !== "outer" || !i.id.startsWith("need-"));
      const need = parts?.filter((i) => i.id.startsWith("need-")) ?? [];
      if (!parts || !need.length || need.length > MAX_MISSING - out.length) continue;
      const k = need.length - 1;
      const need_ = [t("تحتاج إليها", "You need it", "محتاجها"), t("تحتاج إلى القطعتين معًا", "You need both pieces together", "محتاج القطعتين مع بعض"), t("تحتاج إلى القطع الثلاث معًا", "You need all three pieces together", "محتاج التلات قطع مع بعض")][k];
      const why = forPiece ? t(`${need_} لتلبس القطعة التي صوّرتها.`, `${need_} to wear the one you photographed.`, `${need_} عشان تلبس القطعة اللي صوّرتها.`)
        : t(`${need_} لتكمل ملابسك في: ${occ.name}.`, `${need_} to complete an outfit for: ${lower(w.lang, occ.name)}.`, `${need_} عشان تكمّل لبسك في: ${occ.name}.`);
      for (const n of need) add(n, [{ occ, parts }], forPiece, () => why);
      return true;
    }
    return false;
  };

  // 1) القطعة نفسها: عندك زيها يبقى مش محتاجة تكملة
  const now = pieceValue(piece, wardrobe, new Set(), w, p.gender).count;
  if (now < ENOUGH && !wardrobe.some((x) => isSimilar(piece, x))) {
    const best = pool().filter((i) => i.category !== piece.category)
      .map((item) => ({ item, v: pieceValue(piece, [...wardrobe, item], new Set(), w, p.gender) }))
      .filter((x) => x.v.count > now).sort((a, b) => b.v.count - a.v.count)[0];
    if (best) {
      // أحسن طقم للمناسبة ممكن ميكونش فيه القطعة المرشحة، فبنشيل اللي بياخد مكانها
      const base = best.item.category === "dress" ? ["dress", "top", "bottom"] : ["top", "bottom"].includes(best.item.category) ? ["dress", best.item.category] : [best.item.category];
      const looks = pieceValue(piece, [...wardrobe.filter((i) => !base.includes(i.category)), best.item], new Set(), w, p.gender).best.filter((b) => b.parts.some((x) => x.id === best.item.id)).slice(0, 1);
      add(best.item, looks, true, (shown) => {
        const n = pieceValue(piece, [...wardrobe, shown], new Set(), w, p.gender).count;
        return t(`مع القطعة التي صوّرتها يصبح عندك ${outfitCountText(n, "ar")}.`, `With the piece you photographed, you'd have ${outfitCountText(n, "en")}.`, `مع القطعة اللي صوّرتها هيبقى عندك ${outfitCountText(n, "eg")}.`);
      });
    } else if (!now) {
      const rest = wardrobe.filter((i) => i.category !== piece.category && !(piece.category === "dress" && (i.category === "top" || i.category === "bottom")) && !(i.category === "dress" && (piece.category === "top" || piece.category === "bottom")));
      addSet([...rest, piece], occasions.filter((o) => fitsOccasion(piece, o)), true);
    }
  }

  // 2) الدولاب: كل مرة القطعة اللي بتفتح أكتر مناسبات
  while (out.length < MAX_MISSING) {
    const covered = coveredOccasions(have, p.gender, w), open = occasions.filter((o) => !covered.has(o.id));
    if (!open.length && out.length) break;
    const ranked = pool().map((item) => ({ item, v: pieceValue(item, have, covered, w, p.gender) })).sort((a, b) => b.v.unlocks.length - a.v.unlocks.length || b.v.count - a.v.count), best = ranked[0];
    if (best?.v.unlocks.length) {
      const list = names(best.v.unlocks);
      add(best.item, best.v.best.filter((b) => best.v.unlocks.includes(b.occ)), false, () => t(`تكمل ملابسك في: ${list}.`, `Completes your outfits for: ${list}.`, `هتكمّل لبسك في: ${list}.`));
    } else if (open.length && addSet(have, open, false)) continue;
    else {
      // كل المناسبات متغطية: قطعة واحدة من نوع غير اللي في إيده
      const extra = ranked.find((x) => x.item.category !== piece.category);
      if (!out.length && extra && extra.v.count >= ENOUGH) add(extra.item, extra.v.best.slice(0, 1), false, (shown) => {
        const n = pieceValue(shown, have, covered, w, p.gender).count;
        return t(`ليس عندك مثلها، وتلبسها بأكثر من شكل (${outfitCountText(n, "ar")}).`, `You don't own anything like it, and it works in ${outfitCountText(n, "en")}.`, `معندكش زيها، وهتلبسها بكذا شكل (${outfitCountText(n, "eg")}).`);
      });
      break;
    }
  }
  return out;
}
