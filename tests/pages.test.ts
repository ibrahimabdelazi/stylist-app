// اختبارات كارت I: باقي الصفحات. I2 (المقاسات في المتصفح) بيتعمل على النسخة المبنية ونتيجته في MONAYAR.md
import { describe, it, expect } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ART, BASICS, LOOKS, artImage } from "../lib/art";
import { getPosts } from "../lib/blog";
import type { Profile } from "../lib/db";
import { getOccasion, OCCASIONS } from "../lib/occasions";
import { buildOutfits, fitsOccasion } from "../lib/outfits";
import { coveredOccasions, pieceValue } from "../lib/purchase";
import { sampleItems } from "../lib/sample";
import { basicItems } from "../lib/start";
import { addEvents, demand, MIN_WARDROBES, shopStats, type ShopEvent } from "../lib/stats";
import { storeFor } from "../lib/store";
import type { Gender, Item } from "../lib/types";

const all = sampleItems(), wardrobe = all.filter((i) => i.source === "wardrobe"), shop = all.filter((i) => i.source === "shop");
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)]));
const profile = (p: Partial<Profile>): Profile => ({ id: "u", gender: "men", createdAt: "", ...p });

describe("I1: كل لينك جوه الموقع بيفتح صفحة موجودة", () => {
  const routes = files("app").filter((f) => f.endsWith("page.tsx") && !f.includes("[...rest]")).map((f) => "/" + f.split("/").slice(1, -1).filter((s) => !s.startsWith("(") && s !== "[lang]").join("/"));
  const patterns = routes.map((r) => new RegExp("^" + r.replace(/\[[^\]]+\]/g, "[^/]+") + "$"));
  const links = [...files("app"), ...files("components")].filter((f) => f.endsWith(".tsx")).flatMap((f) =>
    [...readFileSync(f, "utf8").matchAll(/(?:href|back|location\.href)\s*=\s*\{?["`](\/[^"`]*)["`]/g)].map((m) => ({ f, to: m[1].replace(/\$\{[^}]+\}/g, "x").split(/[?#]/)[0] || "/" })));
  it("اللينكات اللي في الكود", () => {
    expect(links.length).toBeGreaterThan(30);
    expect(links.filter((l) => !/\.\w+$/.test(l.to) && !patterns.some((p) => p.test(l.to)))).toEqual([]);
  });
  it("كل رسمة قطعة ليها ملف، وكل مقال ليه طقم وتصنيف", () => {
    for (const id of Object.keys(ART)) expect(existsSync(`public/samples/${id}.webp`), id).toBe(true);
    for (const look of Object.values(LOOKS)) for (const id of look) expect(id in ART, id).toBe(true);
    for (const p of [...getPosts("ar"), ...getPosts("en")]) { expect(p.look.length, p.slug).toBeGreaterThan(2); expect(["مقالات", "Articles"], p.slug).not.toContain(p.tag); }
  });
});

describe("I3: التسوق على قد الدولاب", () => {
  it("عدد الأطقم والمناسبات اللي المنتج بيفتحها نفس حساب صفحة أشتريها ولا لأ", () => {
    const list = storeFor(wardrobe, shop, profile({})), covered = coveredOccasions(wardrobe, "men");
    expect(list.length).toBeGreaterThan(4);
    for (const e of list) {
      const v = pieceValue(e.item, wardrobe, covered);
      expect([e.count, e.unlocks]).toEqual([v.count, v.unlocks.map((o) => o.id)]);
    }
    expect(list.map((e) => e.unlocks.length)).toEqual(list.map((e) => e.unlocks.length).sort((a, b) => b - a));
  });
  it("اللون اللي العميل مش بيحبه والنوع التاني مش بيظهروا", () => {
    const seen = storeFor(wardrobe, shop, profile({ avoid: ["كحلي", "بني"] })).map((e) => e.item);
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.filter((i) => ["كحلي", "بني"].includes(i.color) || i.gender === "women")).toEqual([]);
  });
});

describe("I4: أول طقم من غير تصوير", () => {
  for (const gender of ["men", "women"] as Gender[])
    it(gender, () => {
      let n = 0;
      const mine = basicItems(BASICS[gender], "u", () => `b${++n}`);
      expect(mine.length).toBe(BASICS[gender].length);
      for (const i of mine) expect(i.image).toMatch(/^art-/);
      for (const id of ["work", "outing"]) expect(buildOutfits(mine, [], getOccasion(id)!, gender, 3).candidates.length, id).toBeGreaterThan(0);
    });
  it("أي حاجة مش من القايمة مش بتتضاف", () => {
    expect(basicItems(["../../etc/passwd", 5, "constructor"], "u", () => "x")).toEqual([]);
    expect(basicItems("shirt-white", "u", () => "x")).toEqual([]);
    expect(artImage("shirt-white")).toBe("art-shirt-white.webp");
  });
});

describe("I5: أرقام المحل", () => {
  it("العميل بيتعد مرة في اليوم لكل منتج، والمحل بيشوف منتجاته بس", () => {
    let ev: ShopEvent[] = [];
    ev = addEvents(ev, "shown", ["s1", "s1", "s2"], "a", "2026-12-27");
    ev = addEvents(ev, "shown", ["s1"], "a", "2026-12-27");
    ev = addEvents(ev, "shown", ["s1"], "a", "2026-12-28");
    ev = addEvents(ev, "shown", ["s1"], "b", "2026-12-27");
    ev = addEvents(ev, "opened", ["s1"], "a", "2026-12-27");
    expect(shopStats(shop.filter((i) => i.id === "s1"), ev, [{ itemId: "s1" }, { itemId: "s2" }])).toEqual({ shown: 3, opened: 1, saved: 1, perItem: { s1: 3 } });
  });
  it("اللي ناقص العملاء مبيظهرش غير لما العدد يكفي", () => {
    const noShoes = (n: number): Item[] => Array.from({ length: n }, (_, o) => wardrobe.filter((i) => i.category !== "shoes").map((i) => ({ ...i, owner: `u${o}` }))).flat();
    expect(demand(noShoes(MIN_WARDROBES - 1))).toEqual([]);
    expect(demand(noShoes(MIN_WARDROBES))[0].wardrobes).toBe(MIN_WARDROBES);
  });
});

describe("سؤال المناسبة", () => {
  it("كل إجابة بتطلع طقم واحد على الأقل، وبقواعدها", () => {
    for (const o of OCCASIONS) o.details.forEach((_, d) => {
      const occ = getOccasion(o.id, d)!, { candidates } = buildOutfits(wardrobe, shop, occ, "men", 3);
      expect(candidates.length, `${o.id}/${d}`).toBeGreaterThan(0);
      for (const id of candidates.flatMap((c) => c.itemIds)) { const i = all.find((x) => x.id === id)!; expect(fitsOccasion(i, occ, i.category === "accessory"), `${o.id}/${d} ${i.name}`).toBe(true); }
    });
    expect(getOccasion("work", "junk")?.minFormality).toBe(3);
  });
});
