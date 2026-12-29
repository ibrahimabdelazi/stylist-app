// كارت M: نفس الشاشات بطريقتين كلام عربي، مصري خفيف (eg) وعربي سهل (ar)
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";
import sitemap from "@/app/sitemap";
import { LANGS, siteLang, to, tr, type Ctx } from "@/lib/i18n";
import { WORDS_SCRIPT } from "@/lib/words";
import { ART, artName, isDefaultName, type ArtId } from "@/lib/art";
import { occasionsFor } from "@/lib/occasions";
import { countryName, money } from "@/lib/countries";
import { getPosts } from "@/lib/blog";
import { alternates } from "@/lib/site";
import { createShare, viewShare } from "@/lib/share";
import { sampleItems } from "@/lib/sample";
import { templateReason } from "@/lib/outfits";
import { ctxOf } from "@/lib/server";

const word = (list: string) => new RegExp(`(?<![\\u0600-\\u06ff])[وفلب]?(?:${list})(?![\\u0600-\\u06ff])`);
const EGYPTIAN = word("عايز|عاوز|دلوقتي|عشان|علشان|اللي|مش|مفيش|ازاي|إزاي|فين|كده|بتاع|ده|دي|إيه|ايه|يلا|بكرة|النهارده|لسه|هدوم|لبسك|جزمة|كوتشي|طرحة خضرا|ضيف|اختار|زي|ليك|إنت|أصحابي|أصحابك");
const HEAVY = word("لديك|سوف|لن|لم|هل|الذي|التي|هذه|هذا|ذلك|ماذا|أين|ليس|ليست|لكنها|عندما|حتى|يمكنك|تستطيع|إلى|إذا|دون|بدون|حذاء|الحذاء|حقيبة|اختر|أضف|أنشئ|لأن|مثل|صديقك|أصدقاؤك|أصدقائي");
const ARABIC = /[\u0600-\u06ff]/;
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));

// بيقرا النصوص من الكود نفسه: كل t("...", "...", "...") وكل { ar, en, eg }
function skip(s: string, i: number): number { // من علامة التنصيص لحد اللي بعد قفلها
  const q = s[i++];
  while (s[i] !== q) {
    if (s[i] === "\\") i += 2;
    else if (q === "`" && s.startsWith("${", i)) { let d = 1; i += 2; while (d) { if (`"'\``.includes(s[i])) { i = skip(s, i); continue; } d += +(s[i] === "{") - +(s[i] === "}"); i++; } }
    else i++;
  }
  return i + 1;
}
function args(s: string, i: number): string[] {
  const out: string[] = []; let from = i, d = 0;
  for (;;) {
    const c = s[i];
    if (`"'\``.includes(c)) { i = skip(s, i); continue; }
    if ("([{".includes(c)) d++;
    if (")]}".includes(c) && d-- === 0) return [...out, s.slice(from, i)].map((x) => x.trim()).filter(Boolean);
    if (c === "," && d === 0) { out.push(s.slice(from, i)); from = i + 1; }
    i++;
  }
}
interface Said { file: string; ar: string; eg: string }
function texts(): Said[] {
  return [...files("app"), ...files("components"), ...files("lib")].flatMap((file) => {
    const s = readFileSync(file, "utf8").replace(/^\s*\/\/.*$/gm, "").replace(/\/\*\*[\s\S]*?\*\//g, ""), out: Said[] = [];
    for (const m of s.matchAll(/(?<![\w.])(?:t|x|say|appMeta)\(|tr\([\w.]+\)\(|\bt\[\w+\]\(/g)) {
      const a = args(s, m.index + m[0].length);
      if (a.length > 1 && ARABIC.test(a[0])) out.push({ file, ar: a[0], eg: a[2] ?? a[0] });
    }
    for (const m of s.matchAll(/\{\s*ar:/g)) {
      const o = Object.fromEntries(args(s, m.index + 1).map((x) => [x.split(":")[0], x.slice(x.indexOf(":") + 1)]));
      if (ARABIC.test(o.ar)) out.push({ file, ar: o.ar, eg: o.eg ?? o.ar });
    }
    return out;
  });
}
const ctx = (lang: Ctx["lang"], country = "EG"): Ctx => ({ lang, country, tz: "Africa/Cairo" });

describe("M1: كل نسخة بكلامها", () => {
  const all = texts();
  it("العربي السهل من غير كلام مصري", () => {
    expect(all.length).toBeGreaterThan(700);
    expect(all.filter((x) => EGYPTIAN.test(x.ar)).map((x) => `${x.file}: ${x.ar}`)).toEqual([]);
  });
  it("المصري من غير كلام تقيل، وصفحة الخصوصية بنسخة واحدة", () => {
    expect(all.filter((x) => !x.file.includes("privacy") && HEAVY.test(x.eg)).map((x) => `${x.file}: ${x.eg}`)).toEqual([]);
  });
  it("«لديك» و«سوف» مش في أي نسخة", () => {
    expect(all.filter((x) => !x.file.includes("privacy") && word("لديك|سوف").test(x.ar + x.eg))).toEqual([]);
  });
  it("القطع والمناسبات وسبب الطقم", () => {
    for (const id of Object.keys(ART) as ArtId[]) {
      expect(artName(id, ctx("eg"))).not.toMatch(HEAVY); expect(artName(id, ctx("ar"))).not.toMatch(EGYPTIAN);
      for (const l of LANGS) expect(isDefaultName(artName(id, ctx(l)))).toBe(true);
    }
    expect([artName("oxford-black", ctx("eg")), artName("oxford-black", ctx("ar"))]).toEqual(["جزمة كلاسيك سودا", "حذاء رسمي أسود"]);
    const name = (lang: Ctx["lang"], country: string, id: string) => occasionsFor(ctx(lang, country)).find((o) => o.id === id)!.name;
    expect([name("eg", "SA", "wedding"), name("ar", "EG", "wedding"), name("eg", "SA", "nikah"), name("ar", "SA", "nikah")]).toEqual(["فرح", "زفاف", "كتب كتاب", "ملكة"]);
    expect(templateReason(sampleItems(ctx("eg")).slice(0, 3), occasionsFor(ctx("eg"))[0])).not.toMatch(HEAVY);
  });
});

describe("M2: أول زيارة", () => {
  const visit = (tz: string, { cookie = "", store = {} as Record<string, string>, blocked = false } = {}) => {
    let jar = cookie, reloads = 0;
    const document = { get cookie() { return jar; }, set cookie(v: string) { if (!blocked) jar = v.split(";")[0]; } };
    vm.runInNewContext(WORDS_SCRIPT, { document, localStorage: { getItem: (k: string) => store[k] ?? null }, location: { reload: () => { reloads++; } }, Intl: { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone: tz }) }) } });
    return [jar, reloads];
  };
  it("توقيت مصر مصري، وباقي الدول عربي سهل", () => {
    expect(visit("Africa/Cairo")).toEqual(["words=eg", 1]);
    for (const tz of ["Asia/Riyadh", "Asia/Kuwait", "Africa/Casablanca", "UTC"]) expect(visit(tz)).toEqual(["words=ar", 0]);
  });
  it("الاختيار المحفوظ أقوى من التخمين، والكوكي الموجودة مبتتغيرش", () => {
    expect(visit("Africa/Cairo", { store: { words: "ar" } })).toEqual(["words=ar", 0]);
    expect(visit("Asia/Riyadh", { store: { words: "eg" } })).toEqual(["words=eg", 1]);
    expect(visit("Asia/Riyadh", { store: { country: "EG" } })).toEqual(["words=eg", 1]);
    expect(visit("Africa/Cairo", { cookie: "words=ar" })).toEqual(["words=ar", 0]);
  });
  it("لو المتصفح قافل الكوكيز الصفحة مبتلفش حوالين نفسها", () => expect(visit("Africa/Cairo", { blocked: true })).toEqual(["", 0]));
});

describe("M3: لينك واحد للنسختين", () => {
  const go = (url: string, cookie?: string) => proxy(new NextRequest(`https://x.test${url}`, { headers: cookie ? { cookie } : {} }));
  const page = (url: string, cookie?: string) => new URL(go(url, cookie).headers.get("x-middleware-rewrite")!).pathname;
  it("الكوكي بتختار الكلام، ومن غيرها السهل (جوجل ومعاينة الواتساب)", () => {
    expect([page("/v/abc", "words=eg"), page("/v/abc"), page("/v/abc", "words=ar"), page("/", "words=eg"), page("/", "words=zz")]).toEqual(["/eg/v/abc", "/ar/v/abc", "/ar/v/abc", "/eg", "/ar"]);
    expect(go("/en/me", "words=eg").headers.get("x-middleware-next")).toBe("1");
  });
  it("مفيش لينك لوحده للمصري", () => {
    for (const p of ["/eg/me", "/ar/me"]) expect(go(p).headers.get("location")).toBe("https://x.test/me");
    expect([to("eg", "/me"), to("eg", "/")]).toEqual(["/me", "/"]);
    expect(JSON.stringify(sitemap())).not.toMatch(/\/eg(\/|")/);
    expect(alternates("eg", "/shops")).toEqual(alternates("ar", "/shops"));
  });
  it("المقالات نسخة عربي واحدة", () => { expect(getPosts("eg")).toEqual(getPosts("ar")); expect(siteLang("eg")).toBe("ar"); });
});

describe("M4: الكلام مالوش علاقة بالبلد، وكل واحد بيشوف بكلامه", () => {
  it("مصري عايش في السعودية: كلام مصري وريال سعودي", () => {
    const c = ctxOf(new Request("https://x.test", { headers: { "x-lang": "eg", "x-country": "SA", "x-tz": "Asia/Riyadh" } }));
    expect(c).toEqual({ lang: "eg", country: "SA", tz: "Asia/Riyadh" });
    expect(money(200, "SAR", "eg")).toBe("200 ريال");
    expect(countryName("SA", "eg")).toBe("السعودية");
  });
  it("تصويت من مصر بيظهر لصاحبه في الكويت بالعربي السهل", () => {
    const s = createShare("me", "wedding", [sampleItems(ctx("eg")).slice(0, 14)]);
    const names = (c: Ctx) => { const v = viewShare(s, "friend", c); return [v.occasion, v.outfits[0][13].name]; };
    expect(names(ctx("eg"))).toEqual(["فرح", "كوتشي أبيض"]);
    expect(names(ctx("ar", "KW"))).toEqual(["زفاف", "حذاء رياضي أبيض"]);
    expect(names(ctx("en", "US"))).toEqual(["Wedding", "White sneakers"]);
  });
  it("tr بيرجع للعربي السهل لو مفيش مصري", () => { expect(tr("eg")("أ", "b")).toBe("أ"); expect(tr("eg")({ ar: "أ", en: "b", eg: "ج" })).toBe("ج"); });
});
