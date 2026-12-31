// B4: "ناقصك إيه؟" في صفحة "أشتريها ولا لأ؟"
import { describe, expect, it } from "vitest";
import { basicItems } from "@/lib/start";
import type { ArtId } from "@/lib/art";
import { LANGS } from "@/lib/i18n";
import { missingPieces, MAX_MISSING } from "@/lib/missing";
import { coveredOccasions, evaluatePurchase, isSimilar } from "@/lib/purchase";
import { DEMO_USER, sampleItems } from "@/lib/sample";
import type { Gender, Item } from "@/lib/types";
import { validateOutfit } from "@/lib/outfits";

const all = sampleItems(), demo = all.filter((i) => i.source === "wardrobe"), shop = all.filter((i) => i.source === "shop");
let n = 0;
const items = (...ids: ArtId[]) => basicItems(ids, DEMO_USER, () => `x${n++}`);
function run(art: ArtId, wardrobe: Item[], gender: Gender = "men", w = { lang: "eg" as (typeof LANGS)[number], country: "EG" }, extra = {}) {
  const [piece] = items(art), verdict = evaluatePurchase(piece, DEMO_USER, wardrobe, shop, gender, w).verdict;
  return { piece, verdict, list: missingPieces(piece, verdict, wardrobe, shop, { gender, ...extra }, w) };
}

describe("B4: الناقص من الدولاب", () => {
  it("الدولاب التجريبي: جزمة رسمي ناقصة، ومعاها منتج بسعر ومكان", () => {
    const { list } = run("shirt-white", demo), shoes = list.find((m) => m.piece.category === "shoes")!;
    expect(shoes.why).toContain("فرح"); expect(shoes.product!.shop!.price).toBeGreaterThan(0);
    expect(Boolean(shoes.product!.shop!.link || shoes.product!.shop!.address)).toBe(true);
  });
  it("لو القطعة المصوّرة هي الناقصة، مبنقولوش اشتري زيها", () => {
    const { verdict, list, piece } = run("oxford-black", demo);
    expect(verdict).toBe("buy"); expect(list.some((m) => isSimilar(m.piece, piece) || (m.product && isSimilar(m.product, piece)))).toBe(false);
  });
  it("مفيش حاجة تليق معاها: أول ترشيح يخليها تتلبس", () => {
    const { verdict, list } = run("shirt-burg", items("tee-white", "tee-black", "sneaker-white", "oxford-black"));
    expect(verdict).toBe("skip"); expect(list[0].forPiece).toBe(true); expect(list[0].piece.category).toBe("bottom");
  });
  it("ناقص قطعتين مع بعض: الاتنين بيظهروا وبيتقال إنهم مع بعض", () => {
    const { list } = run("shirt-burg", items("tee-white", "tee-black", "shirt-sky"));
    expect(list.slice(0, 2).map((m) => m.piece.category).sort()).toEqual(["bottom", "shoes"]); expect(list[0].why).toContain("مع بعض");
  });
  it("لكل دولاب وبلد ولغة: مش عنده زيها، ومفيش تكرار، والأطقم سليمة، والمناسبات بتكمل بجد", () => {
    const closets: Array<[Gender, ArtId, Item[]]> = [
      ["men", "chino-beige", demo], ["men", "shirt-sky", items("jeans-blue", "tee-white", "sneaker-white")],
      ["women", "skirt-olive", items("tee-white", "jeans-blue", "sneaker-white", "abaya-black")], ["women", "heel-gold", items("dress-navy", "blouse-ivory", "jeans-black")], ["women", "bag-black", items("tee-white", "scarf-sand", "watch")],
    ];
    for (const [gender, art, wardrobe] of closets) for (const lang of LANGS) for (const country of ["EG", "SA", "US"]) {
      const w = { lang, country }, { list, verdict, piece } = run(art, wardrobe, gender, w), tag = `${art} ${lang} ${country}`;
      expect(list.length, tag).toBeLessThanOrEqual(MAX_MISSING); expect(new Set(list.map((m) => m.piece.id)).size).toBe(list.length);
      for (const m of list) {
        for (const i of [m.piece, m.product]) if (i) { expect(wardrobe.some((x) => isSimilar(i, x)), tag).toBe(false); expect([gender, "unisex"]).toContain(i.gender); }
        expect(m.looks.length, tag).toBeGreaterThan(0); expect(m.why).not.toMatch(/undefined|: \.|\(\)/);
        for (const { parts } of m.looks) for (const swap of [m.piece, m.product]) if (swap) {
          const look = parts.map((p) => (p.id === m.piece.id ? swap : p)), ids = look.map((p) => p.id), byId = new Map(look.map((p) => [p.id, p]));
          expect(ids).toContain(swap.id);
          expect(validateOutfit({ itemIds: ids, shopItemIds: look.filter((p) => p.source === "shop").map((p) => p.id), score: 0, reason: "" }, byId, DEMO_USER), tag).toEqual([]);
        }
      }
      const before = verdict === "buy" ? [...wardrobe, piece] : wardrobe, after = [...before, ...list.map((m) => m.piece)];
      const forWardrobe = list.filter((m) => !m.forPiece && m.looks.some((l) => !coveredOccasions(before, gender, w).has(l.occ.id)));
      const covered = coveredOccasions(after, gender, w);
      for (const m of forWardrobe) for (const l of m.looks) expect(covered.has(l.occ.id), `${tag} ${l.occ.id}`).toBe(true);
    }
  });
  it("الألوان اللي مش بيحبها مبتترشحش", () => {
    const { list } = run("shirt-white", demo, "men", undefined, { avoid: ["أسود"] });
    expect(list.length).toBeGreaterThan(0); for (const m of list) for (const i of [m.piece, m.product]) if (i) expect(i.color).not.toBe("أسود");
  });
  it("سريع حتى مع دولاب كبير", () => {
    const big = Array.from({ length: 6 }, () => demo).flat().map((i, k) => ({ ...i, id: `b${k}` })), at = performance.now();
    run("knit-beige", big); const ms = performance.now() - at; expect(ms).toBeLessThan(5000);
  });
});
