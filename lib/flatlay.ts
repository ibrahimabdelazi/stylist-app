// أماكن القطع وهي مفرودة جنب بعض. كل مكان بالنسبة المئوية من اللوحة، ومفيش مكانين فوق بعض.
import type { Category } from "./types";

export interface Box { x: number; y: number; w: number; h: number }
export const BOARD_RATIO = 358 / 420; // العرض على الارتفاع

type Layout = Partial<Record<Category, Box>>;
const LAYOUTS: Record<"suit" | "pair" | "dress" | "dressOuter", Layout> = {
  suit: {
    outer: { x: 2, y: 2, w: 48, h: 49 }, top: { x: 52, y: 3, w: 46, h: 46 },
    bottom: { x: 34, y: 52, w: 32, h: 46 }, shoes: { x: 67, y: 66, w: 31, h: 26 }, accessory: { x: 5, y: 60, w: 25, h: 32 },
  },
  pair: {
    top: { x: 3, y: 4, w: 52, h: 54 }, bottom: { x: 57, y: 6, w: 40, h: 62 },
    shoes: { x: 8, y: 65, w: 36, h: 29 }, accessory: { x: 58, y: 71, w: 30, h: 25 },
  },
  dress: {
    dress: { x: 27, y: 3, w: 46, h: 94 }, shoes: { x: 2, y: 68, w: 24, h: 26 }, accessory: { x: 74, y: 66, w: 24, h: 28 },
  },
  dressOuter: {
    outer: { x: 2, y: 4, w: 47, h: 50 }, dress: { x: 51, y: 3, w: 47, h: 68 },
    shoes: { x: 6, y: 64, w: 38, h: 30 }, accessory: { x: 60, y: 73, w: 28, h: 24 },
  },
};

/** مكان كل قطعة، بنفس ترتيب القطع. */
export function flatLay(categories: Category[]): Box[] {
  const has = (c: Category) => categories.includes(c);
  const layout = LAYOUTS[has("dress") ? (has("outer") ? "dressOuter" : "dress") : has("outer") ? "suit" : "pair"];
  return categories.map((c) => layout[c] ?? { x: 0, y: 0, w: 0, h: 0 });
}
