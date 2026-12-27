// تقسيم الدولاب وفلترته
import type { Category, Item } from "./types";

export type Hang = "rail" | "shelf"; // شماعات ولا رف
export interface Section { category: Category; title: string; hang: Hang }

export const SECTIONS: Section[] = [
  { category: "top", title: "قمصان وتيشيرتات", hang: "rail" },
  { category: "bottom", title: "بناطيل", hang: "rail" },
  { category: "dress", title: "فساتين وعبايات", hang: "rail" },
  { category: "outer", title: "جواكت", hang: "rail" },
  { category: "shoes", title: "جزم", hang: "shelf" },
  { category: "accessory", title: "إكسسوارات", hang: "shelf" },
];

export type Level = "all" | "casual" | "smart" | "formal";
export const LEVELS: Array<{ id: Level; name: string; min: number; max: number }> = [
  { id: "all", name: "الكل", min: 1, max: 5 },
  { id: "casual", name: "كاجوال", min: 1, max: 2 },
  { id: "smart", name: "سمارت كاجوال", min: 3, max: 3 },
  { id: "formal", name: "رسمي", min: 4, max: 5 },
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

export const pieceCount = (n: number) => (n === 1 ? "قطعة واحدة" : n === 2 ? "قطعتين" : n >= 3 && n <= 10 ? `${n} قطع` : `${n} قطعة`);
