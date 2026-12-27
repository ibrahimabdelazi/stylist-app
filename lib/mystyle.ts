// ستايلي: وصف قصير متحسوب من الدولاب نفسه
import type { Item } from "./types";
import { isDark, isNeutral } from "./colors";
import { colorsOf } from "./wardrobe";

const LIGHT = new Set(["أبيض", "بيج", "سماوي", "وردي", "أصفر", "فضي"]);
export interface MyStyle { title: string; palette: Array<{ color: string; count: number }>; tip: string }

export function describeStyle(items: Item[]): MyStyle | null {
  const wear = items.filter((i) => i.category !== "accessory");
  if (wear.length < 3) return null;
  const share = (f: (i: Item) => boolean) => wear.filter(f).length / wear.length;
  const level = wear.reduce((s, i) => s + i.formality, 0) / wear.length;
  const kind = level >= 3.4 ? "كلاسيك" : level >= 2.3 ? "سمارت كاجوال" : "كاجوال";
  const tone = share((i) => isDark(i.color)) >= 0.5 ? "بألوان غامقة" : share((i) => isNeutral(i.color)) >= 0.7 ? "بألوان هادية" : "بألوان منوعة";
  const palette = colorsOf(items).map((color) => ({ color, count: items.filter((i) => i.color === color).length }));
  const top = palette.slice(0, 2), pct = Math.round((top.reduce((s, c) => s + c.count, 0) / items.length) * 100);
  const lead = top.length > 1 ? `ال${top[0].color} وال${top[1].color} مع بعض ${pct}% من دولابك.` : `دولابك كله ${top[0].color}.`;
  const advice = share((i) => LIGHT.has(i.color)) < 0.3 ? "قطعة فاتحة زي البيج أو السماوي هتفتح الأطقم."
    : share((i) => isDark(i.color)) < 0.2 ? "بنطلون غامق زي الكحلي هيلم الأطقم مع بعض."
    : share((i) => !isNeutral(i.color)) < 0.2 ? "قطعة واحدة بلون صريح زي النبيتي هتغيّر شكل الأطقم."
    : "التنوع عندك كويس، وده بيسهّل التنسيق.";
  return { title: `${kind}، ${tone}`, palette, tip: `${lead} ${advice}` };
}
