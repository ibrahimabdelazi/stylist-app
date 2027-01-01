// المرحلة 1 من خطة الإطلاق: درجة الطقم، والدولاب الكبير، وخلط الرجالي والحريمي، وحد الذكاء الاصطناعي ووقته
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { ART, type ArtId } from "../lib/art";
import { getOccasion, OCCASIONS } from "../lib/occasions";
import { buildOutfits, templateReason } from "../lib/outfits";
import { rateOutfit, WEIGHTS } from "../lib/rating";
import { DEMO_USER, sampleItems } from "../lib/sample";
import { basicItems } from "../lib/start";
import { suggest } from "../lib/stylist";
import type { Category, Gender, Item } from "../lib/types";

// المكان بيتحدد قبل أي import، عشان الاختبار ميكتبش في data/ الحقيقية
const { jar, dir } = vi.hoisted(() => {
  const dir = `${process.env.TMPDIR || "/tmp"}/stylisti-quality-${process.pid}-${Date.now()}`;
  process.env.DATA_DIR = dir;
  return { jar: new Map<string, string>(), dir };
});
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (k: string) => (jar.has(k) ? { value: jar.get(k) } : undefined), set: (k: string, v: string) => jar.set(k, v) }) }));
beforeEach(() => jar.clear());

const item = (id: string, category: Category, color: string, formality = 3, gender: Gender = "men"): Item => ({ id, owner: "u", source: "wardrobe", category, color, formality, gender, name: id, image: "a.jpg", createdAt: "" });
const work = getOccasion("work")!;

describe("الدرجة من 100", () => {
  it("المعايير مجموعها 100، وكل طقم معاه تفصيل مجموعه هو الدرجة", () => {
    expect(Object.values(WEIGHTS).reduce((a: number, b) => a + b, 0)).toBe(100);
    const all = sampleItems(), own = all.filter((i) => i.source === "wardrobe"), shop = all.filter((i) => i.source === "shop");
    for (const occ of OCCASIONS) for (const o of buildOutfits(own, shop, occ, "men").candidates) {
      expect(Object.values(o.rating!).reduce((a, b) => a + b)).toBeCloseTo(o.score, 1);
      expect(o.score).toBeGreaterThan(0); expect(o.score).toBeLessThanOrEqual(100);
      for (const [k, v] of Object.entries(o.rating!)) expect(v).toBeLessThanOrEqual(WEIGHTS[k as keyof typeof WEIGHTS]);
    }
  });
  it("الأحمر مع الأخضر بيترفض حتى لو باقي الطقم محايد", () => {
    const parts = [item("t", "top", "أحمر"), item("b", "bottom", "أخضر"), item("s", "shoes", "أبيض")];
    expect(rateOutfit(parts, work)).toMatchObject({ total: 0, rejected: "colors" });
    expect(buildOutfits(parts, [], work, "men").candidates).toEqual([]);
  });
  it("الجينز الأزرق بيمشي مع الأخضر", () => {
    const jeans = { ...item("b", "bottom", "أزرق"), name: "جينز أزرق" };
    expect(rateOutfit([item("t", "top", "أخضر"), jeans, item("s", "shoes", "أبيض")], work).total).toBeGreaterThan(0);
  });
  it("السبب مبيقولش إن الألوان ماشية مع بعض لما تكون جريئة", () => {
    const loud = [item("t", "top", "أصفر"), item("b", "bottom", "أزرق"), item("s", "shoes", "أحمر")], calm = [item("t", "top", "أبيض"), item("b", "bottom", "كحلي"), item("s", "shoes", "بني")];
    expect(templateReason(loud, work)).not.toMatch(/متناسقة|ماشية/); expect(templateReason(calm, work)).toMatch(/متناسقة|ماشية/);
  });
});

describe("الدولاب المخلوط", () => {
  const mixed = basicItems((Object.keys(ART) as ArtId[]).filter((id) => ART[id].category !== "accessory" || ART[id].gender !== "unisex"), "u", (() => { let n = 0; return () => `m${n++}`; })());
  const byId = new Map(mixed.map((i) => [i.id, i]));
  for (const gender of ["men", "women", "unisex"] as const) it(`${gender}: مفيش طقم فيه رجالي وحريمي`, () => {
    let n = 0;
    for (const occ of OCCASIONS) for (const o of buildOutfits(mixed, [], occ, gender).candidates) {
      const g = new Set(o.itemIds.map((id) => byId.get(id)!.gender)); n++;
      expect(g.has("men") && g.has("women")).toBe(false);
      if (gender !== "unisex") expect(g.has(gender === "men" ? "women" : "men")).toBe(false);
    }
    expect(n).toBeGreaterThan(20);
  });
});

it("الذكاء الاصطناعي رجّع طقم واحد أو طقم بايظ: بنكمّل لـ 3 مختلفين", async () => {
  const all = sampleItems(), occ = getOccasion("outing")!;
  for (const pick of [(c: any[]) => [c[5]], (c: any[]) => [{ ...c[0], itemIds: ["invented"] }, c[2]]]) {
    const r = await suggest(DEMO_USER, all, occ, "men", async (c) => pick(c));
    expect(r.usedAI).toBe(true); expect(new Set(r.outfits.map((o) => o.itemIds.join())).size).toBe(3);
  }
});

const post = (body: object) => new Request("http://x", { method: "POST", body: JSON.stringify(body) });
const style = async (occasion: string) => (await (await import("../app/api/style/route")).POST(post({ occasion }))).json();
const db = () => import("../lib/db");

it("دولاب 68 قطعة: 50 قطعة على الأقل بيظهروا مع الوقت", async () => {
  const COLORS = ["أبيض", "أسود", "رمادي", "كحلي", "بيج", "سماوي", "أخضر", "زيتي", "نبيتي", "أزرق"];
  const many = (n: number, c: Category) => Array.from({ length: n }, (_, i) => ({ ...item(`${c}${i}`, c, COLORS[i % COLORS.length]), owner: "big" }));
  const closet = [...many(40, "top"), ...many(14, "bottom"), ...many(8, "shoes"), ...many(6, "outer")];
  const { update, readDB } = await db();
  update((d) => { d.items.push(...closet); d.profiles.push({ id: "big", gender: "men", createdAt: "" }); });
  jar.set("uid", "big");
  const used = new Set<string>();
  for (let i = 0; i < 30; i++) { const r = await style(["work", "outing", "university"][i % 3]); expect(r.outfits.length).toBe(3); for (const o of r.outfits) for (const id of o.itemIds) used.add(id); }
  expect(used.size).toBeGreaterThanOrEqual(50);
  expect(readDB().shown.filter((s) => s.owner === "big").length).toBe(36); // السجل مبيكبرش من غير حد
});

describe("حد الذكاء الاصطناعي ووقته", () => {
  let reply: ((res: http.ServerResponse) => void) | null = null, calls = 0;
  const server = http.createServer((req, res) => { calls++; req.resume(); req.on("end", () => reply?.(res)); });
  const message = (text: string, stop_reason = "end_turn") => (res: http.ServerResponse) => { res.setHeader("content-type", "application/json"); res.end(JSON.stringify({ id: "m", type: "message", role: "assistant", model: "claude-sonnet-5-6", content: [{ type: "text", text }], stop_reason, usage: { input_tokens: 1000, output_tokens: 100 } })); };
  const picks = message(JSON.stringify({ picks: [0, 1, 2].map((index) => ({ index, reason: "سبب" })) }));
  const usage = async () => (await db()).readDB().usage;

  beforeAll(async () => {
    await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
    vi.stubEnv("ANTHROPIC_BASE_URL", `http://127.0.0.1:${(server.address() as AddressInfo).port}`);
    vi.stubEnv("ANTHROPIC_API_KEY", "test"); vi.stubEnv("STYLIST_AI_TIMEOUT_MS", "300"); vi.stubEnv("STYLIST_MODEL_OUTFITS", "claude-sonnet-5-6");
  });
  beforeEach(async () => { calls = 0; (await db()).update((d) => { d.usage = []; }); });
  afterEach(() => { vi.stubEnv("STYLIST_AI_USER_DAILY_USD", ""); vi.stubEnv("STYLIST_AI_DAILY_USD", ""); });
  afterAll(() => { server.closeAllConnections(); server.close(); vi.unstubAllEnvs(); fs.rmSync(dir, { recursive: true, force: true }); });

  it("كل عملية بتتسجل بالمستخدم والنموذج والتكلفة، وتكلفة أي عميل رقم", async () => {
    reply = picks; jar.set("uid", "big");
    expect((await style("work")).usedAI).toBe(true);
    const [u] = await usage();
    expect(u).toMatchObject({ uid: "big", kind: "outfits", model: "claude-sonnet-5-6", ok: true }); expect(u.error).toBeUndefined();
    expect((await import("../lib/usage")).costOfUser(await (await db()).readDB(), "big")).toBeCloseTo(0.003, 6);
  });
  it("الخدمة معلّقة: الأطقم بتطلع بالقواعد بعد الوقت المحدد، والفشل بيتسجل", async () => {
    reply = null; jar.set("uid", "big"); const at = Date.now(), r = await style("work");
    expect(Date.now() - at).toBeLessThan(2000); expect(r.usedAI).toBe(false); expect(r.outfits.length).toBe(3);
    const [u] = await usage(); expect(u).toMatchObject({ ok: false, error: "timeout" }); expect(u.costUsd).toBeGreaterThan(0);
  });
  it("مفتاح متلصق معاه كلام: الذكاء الاصطناعي مقفول، ومسافة زيادة عادي", async () => {
    const { aiEnabled } = await import("../lib/ai"), log = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("ANTHROPIC_API_KEY", "curl https://x -H 'x-api-key: sk-secret'"); expect(aiEnabled()).toBe(false); expect(JSON.stringify(log.mock.calls)).not.toContain("sk-secret");
    vi.stubEnv("ANTHROPIC_API_KEY", " test\n"); expect(aiEnabled()).toBe(true); vi.stubEnv("ANTHROPIC_API_KEY", "test"); log.mockRestore();
  });
  it("رد مش مكتمل أو مش مطابق مبيتستخدمش", async () => {
    jar.set("uid", "big");
    for (const stop of ["refusal", "max_tokens", "schema_enforcement_failed"]) { reply = message("{}", stop); const r = await style("work"); expect(r.usedAI).toBe(false); expect(r.outfits.length).toBe(3); }
    expect((await usage()).map((u) => u.error)).toEqual(["refusal", "max_tokens", "schema_enforcement_failed"]);
  });
  it("حد العميل: اللي بعده بيترفض برسالة واضحة، والعميل التاني شغال", async () => {
    reply = picks; vi.stubEnv("STYLIST_AI_USER_DAILY_USD", "0.031"); jar.set("uid", "big");
    await style("work"); const r = await style("work");
    expect(calls).toBe(1); expect(r.usedAI).toBe(false); expect(r.note).toBeTruthy(); expect(r.outfits.length).toBe(3);
    (await db()).update((d) => { d.items.push(...d.items.filter((i) => i.owner === "big").map((i) => ({ ...i, id: `o-${i.id}`, owner: "other" }))); });
    jar.set("uid", "other"); expect((await style("work")).usedAI).toBe(true);
  });
  it("حد الموقع: طلبات في نفس اللحظة متعديهوش، والصور بترجع برسالة واضحة", async () => {
    vi.stubEnv("STYLIST_AI_DAILY_USD", "0.07"); reply = (res) => setTimeout(() => picks(res), 50); jar.set("uid", "big");
    await Promise.all(Array.from({ length: 6 }, () => style("work"))); expect(calls).toBe(2);
    vi.stubEnv("STYLIST_AI_DAILY_USD", "0.001");
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64"), form = new FormData();
    form.set("image", new Blob([png], { type: "image/png" }), "a.png"); form.set("width", "1"); form.set("height", "1");
    const send = () => new Request("http://x", { method: "POST", body: form });
    const scan = await (await import("../app/api/scan/route")).POST(send()); expect(scan.status).toBe(429); expect((await scan.json()).error).toBeTruthy();
    const one = await (await (await import("../app/api/classify/route")).POST(send())).json(); expect(one.guess).toBeNull(); expect(one.note).toMatch(/حد/); expect(calls).toBe(2);
  });
});
