// اختبارات كارت H: شكل الدولاب والطقم. H4 (20 صورة حقيقية) مستني صور إبراهيم، وهنا بنفحص قاعدة الرجوع للأصلية بس.
import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { sampleArt, sampleItems, DEMO_USER } from "../lib/sample";
import { OCCASIONS } from "../lib/occasions";
import { buildOutfits, fitsOccasion, swapOptions, validateOutfit } from "../lib/outfits";
import { BOARD_RATIO, flatLay } from "../lib/flatlay";
import { bySection, colorsOf, filterItems, LEVELS } from "../lib/wardrobe";
import { readMask } from "../lib/mask";
import type { Category } from "../lib/types";

const all = sampleItems(), byId = new Map(all.map((i) => [i.id, i]));
const wardrobe = all.filter((i) => i.source === "wardrobe"), shop = all.filter((i) => i.source === "shop");

describe("H1: تغيير قطعة لوحدها", () => {
  it("باقي الطقم ثابت، والبديل نفس النوع ومناسب للمناسبة (20 تبديلة على الأقل)", () => {
    let swaps = 0;
    for (const occ of OCCASIONS)
      for (const c of buildOutfits(wardrobe, shop, occ, "men", 3).candidates) {
        const parts = c.itemIds.map((id) => byId.get(id)!);
        for (const piece of parts) {
          const options = swapOptions(parts, piece.id, wardrobe, shop, occ, "men");
          expect(options.map((o) => o.id)).toContain(piece.id);
          for (const o of options.filter((x) => x.id !== piece.id)) {
            const next = parts.map((p) => (p.id === piece.id ? o : p));
            expect(o.category).toBe(piece.category);
            expect(fitsOccasion(o, occ, o.category === "accessory")).toBe(true);
            const itemIds = next.map((p) => p.id), shopItemIds = next.filter((p) => p.shop).map((p) => p.id);
            expect(validateOutfit({ itemIds, shopItemIds, score: 0, reason: "" }, byId, DEMO_USER)).toEqual([]);
            // المحل بيدخل بس لو الدولاب مفيهوش النوع ده للمناسبة دي
            if (o.shop) expect(wardrobe.some((w) => w.category === o.category && fitsOccasion(w, occ, o.category === "accessory"))).toBe(false);
            swaps++;
          }
        }
      }
    expect(swaps).toBeGreaterThanOrEqual(20);
  });

  it("الضغطات ورا بعض بتلف على كل البدايل وترجع للأولى", () => {
    const occ = OCCASIONS.find((o) => o.id === "outing")!;
    let parts = buildOutfits(wardrobe, shop, occ, "men", 1).candidates[0].itemIds.map((id) => byId.get(id)!);
    const first = parts.find((p) => p.category === "top")!, seen = [first.id];
    for (let guard = 0; guard < 30; guard++) {
      const now = parts.find((p) => p.category === "top")!, options = swapOptions(parts, now.id, wardrobe, shop, occ, "men");
      const next = options[(options.findIndex((o) => o.id === now.id) + 1) % options.length];
      parts = parts.map((p) => (p.id === now.id ? next : p));
      if (next.id === first.id) break;
      seen.push(next.id);
    }
    expect(new Set(seen).size).toBe(seen.length);
    expect(seen.length).toBe(swapOptions(parts, first.id, wardrobe, shop, occ, "men").length);
  });
});

describe("H2: القطع مفرودة من غير ما واحدة تغطي التانية", () => {
  const sets: Category[][] = [];
  for (const base of [["top", "bottom"], ["dress"]] as Category[][])
    for (const outer of [[], ["outer"]] as Category[][])
      for (const acc of [[], ["accessory"]] as Category[][]) sets.push([...base, ...outer, "shoes", ...acc]);
  for (const width of [328, 358]) // عرض اللوحة على موبايل 360 و390
    for (const set of sets)
      it(`${set.join(" + ")} على عرض ${width}`, () => {
        const boxes = flatLay(set);
        boxes.forEach((a, i) => {
          expect(a.x >= 0 && a.y >= 0 && a.x + a.w <= 100 && a.y + a.h <= 100).toBe(true);
          expect((a.w / 100) * width).toBeGreaterThanOrEqual(44);
          expect((a.h / 100) * (width / BOARD_RATIO)).toBeGreaterThanOrEqual(44);
          for (const b of boxes.slice(i + 1)) expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(true);
        });
      });
});

describe("H3: كل قطعة في قسمها، والفلتر بيعدّ صح", () => {
  it("كل القطع بتظهر مرة واحدة وفي قسم نوعها", () => {
    const sections = bySection(all);
    expect(sections.flatMap((s) => s.items.map((i) => i.id)).sort()).toEqual(all.map((i) => i.id).sort());
    for (const s of sections) for (const i of s.items) expect(i.category).toBe(s.category);
  });
  it("الدولاب التجريبي: العدد اللي على كل فلتر", () => {
    const n = (level: (typeof LEVELS)[number]["id"], color: string | null = null) => filterItems(wardrobe, { level, color }).length;
    expect([n("all"), n("casual"), n("smart"), n("formal")]).toEqual([20, 10, 6, 4]);
    expect(n("all", "أسود")).toBe(5);
    expect(n("formal", "أسود")).toBe(1);
  });
  it("مجموع المستويات = الكل، ومجموع الألوان = الكل", () => {
    const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);
    expect(sum(LEVELS.filter((l) => l.id !== "all").map((l) => filterItems(all, { level: l.id, color: null }).length))).toBe(all.length);
    expect(sum(colorsOf(all).map((color) => filterItems(all, { level: "all", color }).length))).toBe(all.length);
  });
  it("كل قطعة تجريبية ليها رسمة موجودة", () => {
    for (const i of all) expect(existsSync(`public${sampleArt(i.image)}`), i.name).toBe(true);
    expect(sampleArt("../../etc/passwd")).toBeNull();
  });
});

describe("H4: قاعدة الرجوع للصورة الأصلية", () => {
  const W = 40, H = 40;
  const make = (f: (x: number, y: number) => number) => Float32Array.from({ length: W * H }, (_, i) => f(i % W, Math.floor(i / W)));
  const inside = (x: number, y: number) => x >= 10 && x < 30 && y >= 5 && y < 35;
  it("قطعة واضحة: قص نضيف وعلى قدها", () => {
    const m = readMask(make((x, y) => (inside(x, y) ? 1 : 0)), W, H);
    expect(m.ok).toBe(true);
    expect(m.box).toEqual({ x: 10, y: 5, w: 20, h: 30 });
  });
  it("بقعة صغيرة من الخلفية بتتشال", () => {
    const m = readMask(make((x, y) => (inside(x, y) || (x < 3 && y < 3) ? 1 : 0)), W, H);
    expect(m.ok).toBe(true);
    expect(m.alpha[0]).toBe(0);
  });
  it("فردتين جزمة منفصلين بيفضلوا الاتنين", () => {
    const m = readMask(make((x, y) => (y > 10 && y < 30 && ((x > 4 && x < 17) || (x > 22 && x < 35)) ? 1 : 0)), W, H);
    expect(m.ok).toBe(true);
    expect(m.box).toEqual({ x: 5, y: 11, w: 30, h: 19 });
  });
  for (const [name, f] of [
    ["فاضية", () => 0], ["الصورة كلها", () => 1], ["كلها شك", (x: number, y: number) => (inside(x, y) ? 0.6 : 0)],
    ["نقط متبعترة", (x: number, y: number) => (x % 3 === 0 && y % 3 === 0 && y > 9 ? 1 : inside(x, y) && y < 9 ? 1 : 0)],
  ] as Array<[string, (x: number, y: number) => number]>)
    it(`${name}: نسيب الأصلية`, () => expect(readMask(make(f), W, H).ok).toBe(false));
});
