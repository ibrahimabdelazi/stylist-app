// درجة الطقم من 100، مقسومة على معايير. الطقم المرفوض درجته 0 ومبيوصلش للعميل مهما كان باقي المعايير.
import type { Gender, Item } from "./types";
import type { Occasion } from "./occasions";
import { isDark, isNeutral, pairScore } from "./colors";
import { isGulf, wearsRobe } from "./countries";

export const WEIGHTS = { colors: 25, pieces: 25, occasion: 20, formality: 15, taste: 10, variety: 5 } as const;
export type Criterion = keyof typeof WEIGHTS;
export interface Rating { total: number; parts: Record<Criterion, number>; rejected?: "colors" | "robe" | "gender" }

/** gender: لو العميل بينسّق للاتنين، الطقم الواحد يا رجالي يا حريمي.
 *  seen: كل قطعة ظهرت قريب كام مرة، وبالسالب للقطع المنسية. taste: من 0 لـ 1 (lib/taste.ts). */
export interface RateOptions { gender?: Gender; seen?: Map<string, number>; taste?: (parts: Item[], occasion: string) => number }

/** الثوب الرجالي: قطعة واحدة، وأبيضه مقبول في العزاء. */
export const isRobe = (i: Item) => i.category === "dress" && i.gender === "men";
const HEADWEAR = /شماغ|غترة|عقال|shemagh|ghutra|keffiyeh|agal/i, NOT_WITH_ROBE = /ربطة عنق|كرافت|حزام|\b(?:tie|belt)\b/i, BISHT = /بشت|bisht/i;
/** الشماغ مع الثوب بس، والثوب من غير ربطة عنق ولا حزام ولا بليزر. */
function robeClash(parts: Item[]): boolean {
  const robe = parts.some(isRobe);
  return parts.some((p) => (robe ? (p.category === "accessory" && NOT_WITH_ROBE.test(p.name)) || (p.category === "outer" && !BISHT.test(p.name)) : (p.category === "accessory" && HEADWEAR.test(p.name)) || BISHT.test(p.name)));
}
const ROBE_FIRST = new Set(["wedding", "nikah", "engagement", "condolence", "eid", "friday"]);
/** المناسبات اللي الرجالة بتلبس فيها الثوب عادةً: كلها في الخليج، والعيد والجمعة بس في باقي بلاده. */
export const robeFirst = (occ: Occasion) => (isGulf(occ.country) ? ROBE_FIRST.has(occ.id) : wearsRobe(occ.country) && ["eid", "friday"].includes(occ.id));

// الجينز الأزرق بيتلبس مع أي لون، فبيتعامل زي الكحلي
const DENIM = /جينز|دنيم|\b(?:jeans?|denim)\b/i;
const shade = (i: Item) => (i.color === "أزرق" && DENIM.test(i.name) ? "كحلي" : i.color);

/** من 0 لـ 1، أو null لو فيه لونين متضاربين. */
function colorFit(parts: Item[]): number | null {
  const c = parts.map(shade);
  let sum = 0, n = 0;
  for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
    const s = pairScore(c[i], c[j]);
    if (s < 0) return null;
    sum += s === 2 ? 1 : s === 1 ? 0.6 : 0.4; n++;
  }
  const loud = new Set(c.filter((x) => !isNeutral(x))).size, flat = new Set(c).size === 1;
  return Math.max(0, (n ? sum / n : 1) - (loud > 2 ? 0.4 : 0) - (flat ? 0.15 : 0));
}

const ZERO: Rating["parts"] = { colors: 0, pieces: 0, occasion: 0, formality: 0, taste: 0, variety: 0 };

export function rateOutfit(parts: Item[], occ: Occasion, { gender, seen, taste }: RateOptions = {}): Rating {
  const reject = (rejected: Rating["rejected"]): Rating => ({ total: 0, parts: ZERO, rejected });
  if (robeClash(parts)) return reject("robe");
  if (gender === "unisex" && parts.some((p) => p.gender === "men") && parts.some((p) => p.gender === "women")) return reject("gender");
  const colors = colorFit(parts);
  if (colors === null) return reject("colors");

  const shoes = parts.find((p) => p.category === "shoes"), lower = parts.find((p) => p.category === "bottom" || p.category === "dress");
  const robe = parts.some(isRobe), has = (c: Item["category"]) => parts.some((p) => p.category === c);
  const pieces = 1
    - (shoes?.color === "بني" && lower?.color === "أسود" ? 0.5 : 0) // جزمة بني مع بنطلون أسود مش بتمشي
    - (occ.needsOuterPreferred && !robe && !has("outer") ? 0.3 : 0)
    - (robe && shoes && shoes.formality < 3 ? 0.4 : 0) // الثوب مع نعال أو حذاء رسمي، مش رياضي
    - (has("accessory") ? 0 : 0.1);

  const outside = parts.filter((p) => p.formality < occ.minFormality || p.formality > occ.maxFormality).length;
  const occasion = 1 - 0.25 * outside
    - (occ.darkOnly && !robe && parts.some((p) => p.category === "top" && !isDark(p.color)) ? 0.2 : 0)
    - (robeFirst(occ) && !robe && (gender === "men" || parts.some((p) => p.gender === "men")) ? 0.6 : 0);

  const mid = (occ.minFormality + occ.maxFormality) / 2, main = parts.filter((p) => p.category !== "accessory"), levels = main.map((p) => p.formality);
  const formality = 1 - main.reduce((s, p) => s + Math.abs(p.formality - mid), 0) / main.length / 2 - Math.max(0, Math.max(...levels) - Math.min(...levels) - 1) * 0.25;

  const variety = seen ? 1 - Math.min(1, main.reduce((s, p) => s + (seen.get(p.id) ?? 0), 0) / main.length / 3) : 1;
  const fit: Record<Criterion, number> = { colors, pieces, occasion, formality, taste: taste ? taste(parts, occ.id) : 0.5, variety };
  const points = Object.fromEntries(Object.entries(WEIGHTS).map(([k, w]) => [k, Math.round(Math.min(1, Math.max(0, fit[k as Criterion])) * w * 10) / 10])) as Rating["parts"];
  return { total: Math.round(Object.values(points).reduce((a, b) => a + b, 0) * 10) / 10, parts: points };
}
