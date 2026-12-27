// ستايلي: وصف قصير متحسوب من الدولاب نفسه
import type { Item } from "./types";
import { colorName, isDark, isNeutral } from "./colors";
import { lower, tr, type Lang } from "./i18n";
import { colorsOf } from "./wardrobe";

const LIGHT = new Set(["أبيض", "بيج", "سماوي", "وردي", "أصفر", "فضي"]);
export interface MyStyle { title: string; palette: Array<{ color: string; count: number }>; tip: string }

export function describeStyle(items: Item[], lang: Lang = "ar"): MyStyle | null {
  const t = tr(lang), wear = items.filter((i) => i.category !== "accessory");
  if (wear.length < 3) return null;
  const share = (f: (i: Item) => boolean) => wear.filter(f).length / wear.length;
  const level = wear.reduce((s, i) => s + i.formality, 0) / wear.length;
  const kind = level >= 3.4 ? t("كلاسيكي", "Classic") : level >= 2.3 ? t("سمارت كاجوال", "Smart casual") : t("كاجوال", "Casual");
  const tone = share((i) => isDark(i.color)) >= 0.5 ? t("بألوان داكنة", "in dark colors") : share((i) => isNeutral(i.color)) >= 0.7 ? t("بألوان هادئة", "in calm colors") : t("بألوان متنوعة", "in mixed colors");
  const palette = colorsOf(items).map((color) => ({ color, count: items.filter((i) => i.color === color).length }));
  const top = palette.slice(0, 2), pct = Math.round((top.reduce((s, c) => s + c.count, 0) / items.length) * 100);
  const [a, b] = top.map((c) => colorName(c.color, lang));
  const lead = b ? t(`ال${a} وال${b} معًا ${pct}% من دولابك.`, `${a} and ${lower(lang, b)} make up ${pct}% of your wardrobe.`) : t(`دولابك كله بلون واحد: ${a}.`, `Your whole wardrobe is ${lower(lang, a)}.`);
  const advice = share((i) => LIGHT.has(i.color)) < 0.3 ? t("قطعة فاتحة مثل البيج أو السماوي ستفتح ألوان أطقمك.", "A light piece in beige or pale blue would brighten your outfits.")
    : share((i) => isDark(i.color)) < 0.2 ? t("بنطلون داكن مثل الكحلي سيجمع أطقمك معًا.", "Dark trousers, navy for example, would tie your outfits together.")
    : share((i) => !isNeutral(i.color)) < 0.2 ? t("قطعة واحدة بلون واضح مثل العنابي ستغير شكل أطقمك.", "One piece in a clear color like burgundy would change how your outfits look.")
    : t("ألوانك متنوعة، وهذا يسهل التنسيق.", "Your colors are varied, which makes matching easy.");
  return { title: `${kind}${t("، ", ", ")}${tone}`, palette, tip: `${lead} ${advice}` };
}
