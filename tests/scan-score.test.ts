// أداة القياس نفسها لازم تبقى صح قبل ما نصدق نتيجتها
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { scorePhoto, type Expected } from "../lib/scan-score";
import { cleanPieces, type RawPiece } from "../lib/scan";

const photos: Record<string, { width: number; height: number; pieces: Expected[] }> = JSON.parse(fs.readFileSync("tests/scan-photos/expected.json", "utf8"));
const perfect = (e: Expected): RawPiece => ({ category: e.category, name: e.label, color: e.colors[0], formality: 3, gender: "women", x1: e.box[0], y1: e.box[1], x2: e.box[2], y2: e.box[3] });

describe("قياس التعرف على كذا قطعة", () => {
  for (const [name, p] of Object.entries(photos)) {
    const run = (raw: RawPiece[]) => scorePhoto(p.pieces, cleanPieces(raw, p.width, p.height));
    it(`${name}: الإجابة الصح تاخد الدرجة كاملة بأي ترتيب`, () => {
      expect(run(p.pieces.map(perfect).reverse())).toMatchObject({ correct: p.pieces.length, extra: [] });
    });
    it(`${name}: قطعة ناقصة، ونوع غلط، ولون غلط، وقطعة زيادة`, () => {
      const raw = p.pieces.map(perfect);
      const s = run([{ ...raw[1], category: "dress" }, { ...raw[2], color: "بنفسجي" }, ...raw.slice(3), { ...raw[3], name: "مكررة" }]);
      expect(s.correct).toBe(p.pieces.length - 3);
      expect(s.pieces[0].found).toBeNull();
      expect(s.extra).toHaveLength(1);
    });
  }
});
