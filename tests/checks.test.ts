// الاختبارات الثابتة من MONAYAR.md اللي ممكن تتشغل آليًا.
// بتشتغل على البيانات التجريبية، فنتيجتها Provisional لحد ما تتعاد على صور ومحل حقيقيين.
import { describe, it, expect } from "vitest";
import { sampleItems, DEMO_USER } from "../lib/sample";
import { OCCASIONS, getOccasion } from "../lib/occasions";
import { buildOutfits, validateOutfit } from "../lib/outfits";
import { suggest, type Picker } from "../lib/stylist";
import { costUsd, toEgp, COST_TARGET_EGP } from "../lib/cost";
import type { Item } from "../lib/types";

const all = sampleItems();
const byId = new Map(all.map((i) => [i.id, i]));
const wardrobe = all.filter((i) => i.source === "wardrobe");
const shop = all.filter((i) => i.source === "shop");

describe("T2: 3 أطقم في أقل من 30 ثانية", () => {
  for (const occ of OCCASIONS) {
    it(occ.name, async () => {
      const r = await suggest(DEMO_USER, all, occ, "men");
      expect(r.outfits.length).toBe(3);
      expect(r.ms).toBeLessThan(30_000);
    });
  }
});

describe("T3: الأطقم سليمة ومن الدولاب نفسه (20 طقم على الأقل)", () => {
  it("كل الأطقم في كل المناسبات صفر أخطاء", () => {
    let total = 0;
    for (const occ of OCCASIONS) {
      const { candidates } = buildOutfits(wardrobe, shop, occ, "men", 8);
      for (const o of candidates) {
        expect(validateOutfit(o, byId, DEMO_USER)).toEqual([]);
        total++;
      }
    }
    expect(total).toBeGreaterThanOrEqual(20);
  });

  it("الفاحص بيمسك القطع المخترعة والأطقم الناقصة", () => {
    expect(validateOutfit({ itemIds: ["w1", "w9", "fake"], shopItemIds: [], score: 0, reason: "" }, byId, DEMO_USER).length).toBeGreaterThan(0);
    expect(validateOutfit({ itemIds: ["w1", "w9"], shopItemIds: [], score: 0, reason: "" }, byId, DEMO_USER)).toContain("لازم جزمة واحدة");
    expect(validateOutfit({ itemIds: ["w1", "w9", "w10", "w14"], shopItemIds: [], score: 0, reason: "" }, byId, DEMO_USER)).toContain("الطقم لازم يبقى (فوق + تحت) أو فستان واحد");
    expect(validateOutfit({ itemIds: ["w1", "w9", "w14"], shopItemIds: [], score: 0, reason: "" }, byId, "someone_else").length).toBeGreaterThan(0);
  });

  it("لو الذكاء الاصطناعي رجّع أرقام غلط، مفيش قطعة مخترعة توصل للمستخدم", async () => {
    const badPicker: Picker = async (c) => [{ ...c[0], itemIds: [...c[0].itemIds, "invented"] }];
    const r = await suggest(DEMO_USER, all, getOccasion("outing")!, "men", badPicker);
    for (const o of r.outfits) expect(validateOutfit(o, byId, DEMO_USER)).toEqual([]);
  });
});

describe("T6: قطعة المحل تظهر بس لما تكمّل الطقم، ومعاها السعر ومكان الشراء", () => {
  const cases: Array<[string, boolean]> = [["wedding", true], ["work", true], ["condolence", true], ["outing", false], ["university", false]];
  for (const [id, expectShop] of cases) {
    it(`${getOccasion(id)!.name}: ${expectShop ? "الدولاب ناقصه حاجة، المحل يكمّل" : "الدولاب كفاية، مفيش محل"}`, async () => {
      const r = await suggest(DEMO_USER, all, getOccasion(id)!, "men");
      const shopIds = r.outfits.flatMap((o) => o.shopItemIds);
      if (!expectShop) { expect(shopIds).toEqual([]); expect(r.gaps).toEqual([]); return; }
      expect(r.gaps.length).toBeGreaterThan(0);
      expect(shopIds.length).toBeGreaterThan(0);
      for (const sid of shopIds) {
        const it: Item = byId.get(sid)!;
        expect(it.source).toBe("shop");
        expect(it.gender === "men" || it.gender === "unisex").toBe(true);
        expect(it.shop!.price).toBeGreaterThan(0);
        expect(Boolean(it.shop!.link || it.shop!.address)).toBe(true);
        // قطعة المحل لازم تكون من نوع ناقص فعلًا من الدولاب
        const gapCats = r.gaps.flatMap((g) => (g === "base" ? ["top", "bottom", "dress"] : [g]));
        expect(gapCats).toContain(it.category);
      }
    });
  }
});

describe("T8: تكلفة الاقتراح أقل من جنيه (تقدير بأحجام نموذجية)", () => {
  it("تصنيف صورة + اختيار أطقم", () => {
    // صورة 1024px حوالي 1400 توكن + تعليمات 300، والرد 150. اختيار الأطقم: 900 دخل و 400 خرج.
    const perSuggestion = costUsd("claude-opus-5-5", 900, 400);
    const perPhoto = costUsd("claude-opus-5-5", 1700, 150);
    expect(toEgp(perSuggestion)).toBeLessThan(COST_TARGET_EGP);
    expect(toEgp(perPhoto)).toBeLessThan(COST_TARGET_EGP);
  });
});
