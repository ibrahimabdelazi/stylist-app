// الاختبارات الآلية للأفكار التلاتة (S و B و V في MONAYAR.md)
import { describe, it, expect } from "vitest";
import { sampleItems, DEMO_USER } from "../lib/sample";
import { cleanPieces, toBox, MAX_PIECES, type RawPiece } from "../lib/scan";
import { evaluatePurchase, isSimilar, CANDIDATE_ID } from "../lib/purchase";
import { validateOutfit } from "../lib/outfits";
import { createShare, findShare, viewShare, vote, SHARE_HOURS } from "../lib/share";
import { costUsd, toEgp } from "../lib/cost";
import type { ItemFields } from "../lib/validate";

const all = sampleItems();
const wardrobe = all.filter((i) => i.source === "wardrobe"), shop = all.filter((i) => i.source === "shop");

describe("S: كذا قطعة من صورة واحدة", () => {
  const raw: RawPiece = { category: "top", name: "قميص أبيض", color: "أبيض", formality: 4, gender: "men", x1: 100, y1: 100, x2: 300, y2: 400 };
  it("القطعة بتتقص جوه حدود الصورة", () => {
    expect(toBox(raw, 1000, 800)).toEqual({ x: 92, y: 88, w: 216, h: 324 });
    const b = toBox({ x1: -50, y1: 700, x2: 2000, y2: 900 }, 1000, 800)!;
    expect(b.x).toBe(0); expect(b.x + b.w).toBeLessThanOrEqual(1000); expect(b.y + b.h).toBeLessThanOrEqual(800);
  });
  it("مستطيل غلط ميضيعش القطعة، وبيانات غلط متدخلش", () => {
    expect(cleanPieces([{ ...raw, x2: 90 }], 1000, 800)[0].box).toBeNull();
    expect(cleanPieces([{ ...raw, color: "لون مش موجود" }, { ...raw, name: " " }], 1000, 800)).toEqual([]);
  });
  it("الحد الأقصى للقطع، وتكلفة القطعة أقل من جنيه", () => {
    expect(cleanPieces(Array(20).fill(raw), 1000, 800)).toHaveLength(MAX_PIECES);
    // تقدير: صورة 1536x1152 حوالي 2310 توكن + 700 تعليمات، والرد حوالي 1200 لـ 6 قطع
    expect(toEgp(costUsd("claude-opus-5-5", 3000, 1200)) / 6).toBeLessThan(1);
  });
});

describe("B: أشتريها ولا لأ؟", () => {
  const f = (p: Partial<ItemFields>): ItemFields => ({ name: "قطعة", category: "top", color: "أبيض", formality: 3, gender: "men", image: "x.jpg", ...p });
  const check = (p: Partial<ItemFields>, w = wardrobe) => evaluatePurchase(f(p), DEMO_USER, w, shop, "men");

  it("عنده زيها: بلاش، مع القطعة الشبيهة", () => {
    const r = check({ name: "قميص أبيض سادة", formality: 4 });
    expect(r.verdict).toBe("skip"); expect(r.similar.map((s) => s.id)).toContain("w1");
  });
  it("ساعة مش زي حزام بنفس اللون", () => {
    const belt = wardrobe.find((i) => i.name === "حزام بني")!;
    expect(isSimilar({ category: "accessory", color: "بني", formality: 3, name: "ساعة بني" }, belt)).toBe(false);
  });
  it("جزمة رسمي ناقصة من الدولاب: اشتريها، وبتفتح مناسبات جديدة", () => {
    const r = check({ name: "جزمة كلاسيك سودا", category: "shoes", color: "أسود", formality: 5 });
    expect(r.verdict).toBe("buy"); expect(r.unlocks.length).toBeGreaterThan(0); expect(r.alternatives).toEqual([]);
  });
  it("مفيش حاجة تمشي معاها: بلاش", () => {
    const r = check({ name: "قميص نبيتي", color: "نبيتي" }, wardrobe.filter((i) => i.category === "top" && i.color !== "نبيتي"));
    expect(r.verdict).toBe("skip"); expect(r.count).toBe(0); expect(r.outfits).toEqual([]);
  });
  it("كل الأطقم سليمة وفيها القطعة ومن دولابه بس، لكل نوع", () => {
    const cases: Array<Partial<ItemFields>> = [{ color: "بيج" }, { category: "bottom", color: "رمادي" }, { category: "dress", color: "أسود" }, { category: "outer", color: "رمادي" }, { category: "shoes", color: "كحلي" }, { category: "accessory", color: "أسود", name: "حزام أسود" }];
    for (const c of cases) {
      const r = check(c), piece = { ...f(c), id: CANDIDATE_ID, owner: DEMO_USER, source: "wardrobe" as const, createdAt: "" };
      const byId = new Map([...wardrobe, piece].map((i) => [i.id, i]));
      expect(r.outfits.length, c.category).toBeGreaterThan(0);
      for (const o of r.outfits) {
        const itemIds = o.items.map((i) => i.id);
        expect(itemIds).toContain(CANDIDATE_ID);
        expect(validateOutfit({ itemIds, shopItemIds: [], score: 0, reason: "" }, byId, DEMO_USER)).toEqual([]);
      }
    }
  });
  it("البديل من المحل: نفس النوع، بسعر ومكان شراء، ومعندوش زيه", () => {
    const r = check({ name: "بنطلون كحلي", category: "bottom", color: "كحلي", formality: 4 });
    expect(r.alternatives.length).toBeGreaterThan(0);
    for (const { item } of r.alternatives) {
      expect(item.category).toBe("bottom"); expect(item.shop!.price).toBeGreaterThan(0); expect(Boolean(item.shop!.link || item.shop!.address)).toBe(true);
      expect(wardrobe.some((w) => isSimilar(item, w))).toBe(false);
    }
  });
});

describe("V: رأي الصحاب", () => {
  const make = (now?: number) => createShare("dev_owner", "فرح", [wardrobe.slice(0, 3), wardrobe.slice(3, 6)], now);
  it("اللينك مبيكشفش صاحبه ولا الدولاب ولا أسامي الصور", () => {
    const json = JSON.stringify(viewShare(make(), "dev_a"));
    for (const secret of ["dev_owner", DEMO_USER, "sample-w", '"w1"']) expect(json).not.toContain(secret);
  });
  it("بينتهي بعد 48 ساعة", () => {
    const s = make(0), h = 36e5;
    expect(findShare([s], s.id, SHARE_HOURS * h - 1)).toBe(s); expect(findShare([s], s.id, SHARE_HOURS * h)).toBeUndefined();
  });
  it("صوت واحد لكل جهاز، والنتيجة بعد التصويت بس", () => {
    const s = make();
    expect(viewShare(s, "dev_a").counts).toBeNull();
    expect(vote(s, "dev_a", 0)).toBeNull(); expect(vote(s, "dev_a", 1)).toBeNull();
    expect(viewShare(s, "dev_a").counts).toEqual([0, 1]);
    expect(viewShare(s, "dev_b").counts).toBeNull();
  });
  it("صاحب التصويت واختيار غلط مبيتحسبوش", () => {
    const s = make();
    for (const [d, c] of [["dev_owner", 0], ["dev_a", 5], ["dev_a", "0"], ["dev_a", null]] as const) expect(vote(s, d, c)).toBeTruthy();
    expect(s.votes).toEqual({});
  });
});
