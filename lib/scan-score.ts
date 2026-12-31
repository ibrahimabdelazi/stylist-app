// قياس دقة التعرف على كذا قطعة: بيقارن رد /api/scan بالإجابات المكتوبة بالعين
import type { Box, Piece } from "./scan";

export interface Expected { label: string; category: string; colors: string[]; box: [number, number, number, number] }
export interface PieceScore { label: string; found: string | null; category: boolean; color: boolean }
export interface PhotoScore { pieces: PieceScore[]; correct: number; extra: string[] }

export const PASS_RATE = 15 / 18; // نفس نسبة اختبار S1 في MONAYAR.md
const MIN_IOU = 0.3; // أقل تداخل عشان نعتبر إن دي نفس القطعة

function iou(b: Box, [x1, y1, x2, y2]: Expected["box"]): number {
  const w = Math.min(b.x + b.w, x2) - Math.max(b.x, x1), h = Math.min(b.y + b.h, y2) - Math.max(b.y, y1);
  if (w <= 0 || h <= 0) return 0;
  return (w * h) / (b.w * b.h + (x2 - x1) * (y2 - y1) - w * h);
}

/** كل قطعة متوقعة بتاخد أقرب قطعة لمكانها، وكل قطعة بتتحسب مرة واحدة. القطعة صح لو المكان والنوع واللون صح. */
export function scorePhoto(expected: Expected[], got: Piece[]): PhotoScore {
  const pairs = expected.flatMap((e, i) => got.map((g, j) => ({ i, j, v: g.box ? iou(g.box, e.box) : 0 }))).filter((p) => p.v >= MIN_IOU).sort((a, b) => b.v - a.v);
  const match = new Map<number, number>(), used = new Set<number>();
  for (const { i, j } of pairs) if (!match.has(i) && !used.has(j)) { match.set(i, j); used.add(j); }
  const pieces = expected.map((e, i) => {
    const g = match.has(i) ? got[match.get(i)!] : null;
    return { label: e.label, found: g && `${g.name} (${g.color})`, category: g?.category === e.category, color: g !== null && e.colors.includes(g.color) };
  });
  return { pieces, correct: pieces.filter((p) => p.category && p.color).length, extra: got.filter((_, j) => !used.has(j)).map((g) => g.name) };
}
