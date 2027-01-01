// أول مرة: دولاب من القطع الأساسية من غير تصوير
import { ART, artImage, artName, isArt } from "./art";
import type { Category, Item } from "./types";
import { and, DEFAULT_CTX, tr, type Ctx, type Lang } from "./i18n";

/** الناقص عشان يطلع طقم كامل من الدولاب: فوق وتحت (أو قطعة واحدة) وجزمة. */
export function missingForOutfit(have: Category[]): Array<"top" | "bottom" | "shoes"> {
  const need = have.includes("dress") ? (["shoes"] as const) : (["top", "bottom", "shoes"] as const);
  return need.filter((c) => !have.includes(c));
}
/** "اختار كمان بنطلون وجزمة عشان يطلع أول طقم كامل." */
export function missingText(need: Array<"top" | "bottom" | "shoes">, lang: Lang): string {
  const t = tr(lang), name = { top: t("قطعة علوية", "a top", "قطعة فوق"), bottom: t("قطعة سفلية", "a bottom", "قطعة تحت"), shoes: t("حذاء", "shoes", "جزمة") };
  const list = and(lang, need.map((c) => name[c]));
  return t(`اختر أيضًا ${list} ليكتمل أول طقم.`, `Also pick ${list} to complete your first outfit.`, `اختار كمان ${list} عشان يكمل أول طقم.`);
}

export function basicItems(picked: unknown, owner: string, id: () => string, w: Pick<Ctx, "lang" | "country"> = DEFAULT_CTX, now = new Date().toISOString()): Item[] {
  const ids = [...new Set(Array.isArray(picked) ? picked : [])].filter(isArt);
  return ids.map((art) => { const { en: _en, eg: _eg, ...a } = ART[art]; return { ...a, name: artName(art, w), id: id(), owner, source: "wardrobe", image: artImage(art), createdAt: now }; });
}
