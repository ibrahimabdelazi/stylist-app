// اختبارات كارت K: كل الدول العربية بالعربي، وباقي العالم بالإنجليزي. K2 (الصفحات في المتصفح) نتيجته في MONAYAR.md
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { artName, basicsFor } from "../lib/art";
import { ARAB, COUNTRIES, countryName, currencyOf, guessCountry, isArab, money, parseNumber, samplePrice } from "../lib/countries";
import { initial, type DB } from "../lib/db";
import { DEFAULT_CTX, LANGS, to, type Ctx } from "../lib/i18n";
import { occasionsFor } from "../lib/occasions";
import { buildOutfits } from "../lib/outfits";
import { isSimilar } from "../lib/purchase";
import { localizeItem, sampleItems } from "../lib/sample";
import { ctxOf, productsOf, viewDB } from "../lib/server";
import { basicItems } from "../lib/start";
import type { Item } from "../lib/types";

const ctx = (country: string, lang: Ctx["lang"] = "ar"): Ctx => ({ lang, country, tz: "UTC" });
const ARABIC = /[\u0600-\u06ff]/;
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : [join(dir, f.name)]));

describe("K1: كل بلد بعملته ومناسباته", () => {
  it("الـ 22 دولة عربية موجودين، وكل بلد في العالم ليه اسم وعملة وسعر مكتوب صح", () => {
    expect(ARAB.length).toBe(22);
    expect([currencyOf("EG"), currencyOf("SA"), currencyOf("AE"), currencyOf("KW"), currencyOf("MA"), currencyOf("GB"), currencyOf("DE"), currencyOf("IN")]).toEqual(["EGP", "SAR", "AED", "KWD", "MAD", "GBP", "EUR", "INR"]);
    for (const c of COUNTRIES) for (const lang of LANGS) {
      expect(countryName(c, lang), c).not.toBe(c);
      expect(money(1250, currencyOf(c), lang), `${c} ${lang}`).toMatch(/1,250/);
      const s = samplePrice(850, currencyOf(c));
      expect(s.price > 0 && Number.isInteger(s.price), c).toBe(true);
    }
    expect(money(1250, "SAR", "ar")).toBe("1,250 ريال");
  });
  it("تخمين البلد من توقيت الجهاز، وبعده اللغة", () => {
    expect(guessCountry("Asia/Riyadh", ["en-US"], "ar")).toBe("SA");
    expect(guessCountry("Etc/UTC", ["ar-KW"], "ar")).toBe("KW");
    expect([guessCountry("Etc/UTC", ["ar"], "ar"), guessCountry("Etc/UTC", ["en"], "en")]).toEqual(["EG", "US"]);
  });
  it("الأرقام العربي وفواصل الآلاف", () => {
    expect(["١٢٠", "1,250", "١٬٢٥٠", "12٫5", "12.5"].map(parseNumber)).toEqual([120, 1250, 1250, 12.5, 12.5]);
    expect(parseNumber("")).toBeNaN();
  });
  it("أي بلد أو لغة غلط في الطلب بترجع للافتراضي", () => {
    expect(ctxOf(new Request("http://x", { headers: { "x-lang": "fr", "x-country": "XX", "x-tz": "Moon/Base" } }))).toEqual(DEFAULT_CTX);
    expect(ctxOf(new Request("http://x", { headers: { "x-lang": "en", "x-country": "AE", "x-tz": "Asia/Dubai" } }))).toEqual({ lang: "en", country: "AE", tz: "Asia/Dubai" });
  });
  it("مناسبات الدول العربية غير باقي العالم، وعقد القران باسمه في كل بلد", () => {
    for (const c of ARAB) expect(occasionsFor(ctx(c)).map((o) => o.id)).toEqual(expect.arrayContaining(["wedding", "nikah", "eid", "friday"]));
    expect(occasionsFor(ctx("US", "en")).map((o) => o.id)).not.toContain("friday");
    expect(["EG", "SA", "TN"].map((c) => occasionsFor(ctx(c)).find((o) => o.id === "nikah")!.name)).toEqual(["كتب كتاب", "ملكة", "عقد قران"]);
  });
});

describe("K3: القطع الأساسية بتطلع طقم لكل مناسبة في كل بلد", () => {
  for (const c of COUNTRIES)
    it(c, () => {
      for (const gender of ["men", "women"] as const) {
        const w = ctx(c, isArab(c) ? "ar" : "en"); let n = 0;
        const mine = basicItems(basicsFor(gender, c), "u", () => `b${++n}`, w), byId = new Map(mine.map((i) => [i.id, i]));
        expect(mine.length).toBe(basicsFor(gender, c).length);
        for (const id of ["work", "outing", "eid"]) {
          const { candidates } = buildOutfits(mine, [], occasionsFor(w).find((o) => o.id === id)!, gender, 3);
          expect(candidates.length, `${gender} ${id}`).toBeGreaterThan(0);
          for (const o of candidates) { // الغطا مع الثوب بس، والثوب من غير كرافتة أو حزام أو بليزر
            const names = o.itemIds.map((x) => byId.get(x)!), robe = names.some((i) => i.image === "art-thobe-white.webp");
            if (names.some((i) => /shemagh|ghutra/.test(i.image))) expect(robe).toBe(true);
            if (robe) expect(names.some((i) => i.category === "outer" || /tie|belt/.test(i.image))).toBe(false);
          }
        }
      }
    });
  it("الثوب أول اقتراح في العيد والزفاف في الخليج، ومش برة بلاده", () => {
    const first = (c: string, id: string) => {
      let n = 0; const mine = basicItems([...basicsFor("men", "SA"), "blazer-navy"], "u", () => `b${++n}`, ctx(c));
      return buildOutfits(mine, [], occasionsFor(ctx(c)).find((o) => o.id === id)!, "men", 3).candidates[0].itemIds.map((x) => mine.find((i) => i.id === x)!.image);
    };
    for (const c of ["SA", "AE", "KW"]) for (const id of ["eid", "wedding", "friday"]) {
      expect(first(c, id), `${c} ${id}`).toContain("art-thobe-white.webp");
      expect(first(c, id)).not.toContain("art-sneaker-white.webp");
    }
    expect(first("US", "eid")).not.toContain("art-thobe-white.webp");
  });
  it("الثوب في السعودية والكندورة في الإمارات، ومفيش عباءة مقترحة في أمريكا", () => {
    expect(basicsFor("men", "SA").slice(0, 2)).toEqual(["thobe-white", "shemagh-red"]);
    expect(artName("thobe-white", ctx("AE"))).toBe("كندورة بيضاء");
    expect(basicsFor("women", "US")).not.toContain("abaya-black");
    expect(basicsFor("women", "SA")).toContain("abaya-black");
  });
});

describe("K4: كل محل لعملاء بلده", () => {
  const shop = { id: "s-sa", name: "متجر", country: "SA" } as DB["shops"][number];
  const item = { ...sampleItems().find((i) => i.source === "shop")!, id: "p-sa", shop: { shopId: "s-sa", price: 200, currency: "SAR", sizes: ["M"] } } as Item;
  const data = initial(); data.shops.push(shop); data.items.push(item); // نفس البيانات اللي التطبيق بيبدأ بيها
  it("منتج محل سعودي بيظهر في السعودية بس، وبسعره", () => {
    for (const c of COUNTRIES) expect(productsOf(viewDB(ctx(c), data), ctx(c)).some((i) => i.id === "p-sa"), c).toBe(c === "SA");
    expect(productsOf(viewDB(ctx("SA"), data), ctx("SA")).find((i) => i.id === "p-sa")!.shop!.price).toBe(200);
  });
  it("المحل التجريبي بيظهر في كل البلاد", () => {
    for (const c of COUNTRIES) expect(productsOf(viewDB(ctx(c), data), ctx(c)).filter((i) => i.id !== "p-sa").length, c).toBeGreaterThan(5);
  });
});

describe("K5: كل لغة لوحدها", () => {
  it("النسخة الإنجليزي من غير عربي في المناسبات والقطع والأسباب", () => {
    for (const c of ["US", "SA", "EG"]) {
      const w = ctx(c, "en"), all = sampleItems().map((i) => localizeItem(i, w));
      for (const i of all) expect(i.name).not.toMatch(ARABIC);
      for (const o of occasionsFor(w)) {
        expect([o.name, o.question, ...o.details.flatMap((d) => [d.name, d.title])].join()).not.toMatch(ARABIC);
        const { candidates } = buildOutfits(all.filter((i) => i.source === "wardrobe"), all.filter((i) => i.source === "shop"), o, "men", 3);
        for (const x of candidates) expect(x.reason, o.id).not.toMatch(ARABIC);
      }
    }
  });
  it("مفيش كلام عامي في نصوص الشاشات", () => {
    const dialect = /(?<![\u0600-\u06ff])(?:عايز|عاوز|دلوقتي|عشان|علشان|اللي|مش|مفيش|ازاي|إزاي|فين|كده|بتاع|ده|دي|إيه|ايه|يلا|بكرة|النهارده|لسه|هدوم|جزمة|كوتشي)(?![\u0600-\u06ff])/;
    const bad: string[] = [];
    for (const f of [...files("app"), ...files("components"), ...files("lib")].filter((f) => /\.tsx?$/.test(f))) {
      const src = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[\s;{}),])\/\/.*$/gm, "$1").replace(/(?:throw new Error|errs\.push)\(.*$/gm, ""); // من غير التعليقات ورسايل المطور
      for (const m of src.matchAll(/"([^"\n]*)"|`([^`]*)`|>([^<>{}\n]+)</g)) { const s = m[1] ?? m[2] ?? m[3]; if (dialect.test(s)) bad.push(`${f}: ${s.slice(0, 80)}`); }
    }
    expect(bad).toEqual([]);
  });
  it("القطعة المتشابهة بتتعرف بالإنجليزي", () => {
    const i = (name: string, category: Item["category"]) => ({ name, category, color: "أسود", formality: 3 });
    expect(isSimilar(i("Black belt", "accessory"), i("Leather belt", "accessory"))).toBe(true);
    expect(isSimilar(i("Black belt", "accessory"), i("Black watch", "accessory"))).toBe(false);
  });
  it("لينكات اللغتين", () => {
    expect([to("ar", "/me"), to("en", "/me"), to("en", "/"), to("ar", "/")]).toEqual(["/me", "/en/me", "/en", "/"]);
  });
});
