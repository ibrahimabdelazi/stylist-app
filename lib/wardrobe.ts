// تقسيم الدولاب وفلترته
import type { Category, Item } from "./types";
import { tr, type Lang, type Text } from "./i18n";

export type Hang = "rail" | "shelf"; // شماعات ولا رف
export interface Section { category: Category; title: Text; hang: Hang }

export const SECTIONS: Section[] = [
  { category: "top", title: { ar: "قمصان وتيشيرتات", en: "Tops" }, hang: "rail" },
  { category: "bottom", title: { ar: "بناطيل وتنانير", en: "Bottoms", eg: "بناطيل وجيبات" }, hang: "rail" },
  { category: "dress", title: { ar: "فساتين وعبايات وأثواب", en: "Dresses and robes", eg: "فساتين وعبايات" }, hang: "rail" },
  { category: "outer", title: { ar: "جاكيتات", en: "Jackets" }, hang: "rail" },
  { category: "shoes", title: { ar: "أحذية", en: "Shoes", eg: "جزم" }, hang: "shelf" },
  { category: "accessory", title: { ar: "إكسسوارات", en: "Accessories" }, hang: "shelf" },
];

export type Level = "all" | "casual" | "smart" | "formal";
export const LEVELS: Array<{ id: Level; name: Text; min: number; max: number }> = [
  { id: "all", name: { ar: "الكل", en: "All" }, min: 1, max: 5 },
  { id: "casual", name: { ar: "كاجوال", en: "Casual" }, min: 1, max: 2 },
  { id: "smart", name: { ar: "سمارت كاجوال", en: "Smart casual" }, min: 3, max: 3 },
  { id: "formal", name: { ar: "رسمي", en: "Formal" }, min: 4, max: 5 },
];

export interface Filter { level: Level; color: string | null; idle?: boolean } // idle: ملبستوش من شهر

export function filterItems<T extends Item & { idle?: boolean }>(items: T[], { level, color, idle }: Filter): T[] {
  const l = LEVELS.find((x) => x.id === level)!;
  return items.filter((i) => i.formality >= l.min && i.formality <= l.max && (!color || i.color === color) && (!idle || i.idle));
}

/** الأقسام اللي فيها قطع بس، وكل قطعة في قسم واحد. */
export const bySection = (items: Item[]) =>
  SECTIONS.map((s) => ({ ...s, items: items.filter((i) => i.category === s.category) })).filter((s) => s.items.length);

/** الألوان الموجودة فعلًا، الأكتر الأول. */
export function colorsOf(items: Item[]): string[] {
  const n = new Map<string, number>();
  for (const i of items) n.set(i.color, (n.get(i.color) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1]).map(([c]) => c);
}

export const pieceCount = (n: number, lang: Lang = "ar") =>
  tr(lang)(n === 1 ? "قطعة واحدة" : n === 2 ? "قطعتان" : n % 100 >= 3 && n % 100 <= 10 ? `${n} قطع` : `${n} قطعة`, n === 1 ? "1 piece" : `${n} pieces`,
    n === 1 ? "قطعة واحدة" : n === 2 ? "قطعتين" : n % 100 >= 3 && n % 100 <= 10 ? `${n} قطع` : `${n} قطعة`);
