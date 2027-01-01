// المرحلة 3 من خطة الإطلاق: الذوق، واقتراح النهارده، والمناسبات الجاية، والبداية السريعة
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import { ART, BASICS, type ArtId } from "../lib/art";
import { addPlan, dailyLook, plansOf, swapPlan, type Who } from "../lib/daily";
import { readDB, update, writeDB } from "../lib/db";
import { DEFAULT_CTX } from "../lib/i18n";
import { getOccasion } from "../lib/occasions";
import { buildOutfits } from "../lib/outfits";
import { rateOutfit } from "../lib/rating";
import { basicItems, missingForOutfit } from "../lib/start";
import { baseKey, makeVote, rejectedOf, tasteOf, type Vote } from "../lib/taste";
import { dayOccasion } from "../lib/today";
import type { Category, Item } from "../lib/types";

const { jar, dir } = vi.hoisted(() => {
  const dir = `${process.env.TMPDIR || "/tmp"}/stylisti-habit-${process.pid}-${Date.now()}`;
  process.env.DATA_DIR = dir;
  return { jar: new Map<string, string>(), dir };
});
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (k: string) => (jar.has(k) ? { value: jar.get(k) } : undefined), set: (k: string, v: string) => jar.set(k, v) }) }));
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

const ids = (Object.keys(ART) as ArtId[]).filter((id) => ART[id].gender !== "women");
let closet: Item[] = [];
beforeEach(() => {
  let n = 0; closet = basicItems(ids, "me", () => `c${n++}`);
  jar.clear(); jar.set("uid", "me");
  update((d) => { Object.assign(d, { items: [...closet], wears: [], votes: [], daily: [], plans: [], profiles: [{ id: "me", gender: "men", createdAt: "" }] }); });
});
const who = (today: string): Who => ({ uid: "me", who: "me", ctx: DEFAULT_CTX, profile: { id: "me", gender: "men", createdAt: "" }, today });
const day = (n: number) => new Date(Date.UTC(2027, 0, 3 + n)).toISOString().slice(0, 10);
const find = (name: ArtId) => closet.find((i) => i.image === `art-${name}.webp`)!;
const post = (body: object) => new Request("http://x", { method: "POST", body: JSON.stringify(body) });

describe("عجبني ومش ذوقي", () => {
  const occ = getOccasion("work")!;
  const red = (i: number): Vote => makeVote("me", [{ ...find("shirt-burg"), id: `r${i}` }, find("trouser-navy"), find("loafer-brown")], "work", { liked: false, why: "color", color: "نبيتي" });
  it("رفض لون 3 مرات ينزّل أطقمه في الترتيب، ومن غير ما يأثر على الباقي", () => {
    const where = (votes: Vote[]) => { const taste = tasteOf(votes), { candidates } = buildOutfits(closet, [], occ, "men", 8, { taste, stale: rejectedOf(votes) }); return candidates.map((c) => c.itemIds.includes(find("shirt-burg").id)); };
    const before = where([]), after = where([red(1), red(2), red(3)]);
    expect(before).toContain(true); expect(after).not.toContain(true);
    // مرة واحدة بتنزّل الدرجة بس، ومبتخفيش اللون
    expect(where([red(1)])).toContain(true);
    const other = [find("shirt-white"), find("trouser-gray"), find("oxford-black")], taste = tasteOf([red(1), red(2), red(3)]);
    expect(rateOutfit(other, occ, { taste }).parts.taste).toBe(5); expect(rateOutfit([find("shirt-burg"), find("trouser-gray"), find("oxford-black")], occ, { taste }).parts.taste).toBeLessThan(1);
  });
  it("اللي عجبه بيطلع فوق، واللي رفضه مبيرجعش، والرسمي زيادة بينزّل الرسمي", () => {
    const parts = [find("shirt-white"), find("trouser-navy"), find("loafer-brown")];
    expect(tasteOf([makeVote("me", parts, "work", { liked: true })])(parts, "work")).toBeGreaterThan(0.5);
    const no = [makeVote("me", parts, "work", { liked: false, why: "match" })];
    expect(tasteOf(no)(parts, "work")).toBe(0);
    for (const c of buildOutfits(closet, [], occ, "men", 8, { stale: rejectedOf(no) }).candidates) expect(c.itemIds.includes(parts[0].id) && c.itemIds.includes(parts[1].id)).toBe(false);
    const dressy = tasteOf([makeVote("me", parts, "work", { liked: false, why: "formal" })]);
    expect(dressy([find("shirt-white"), find("trouser-gray"), find("oxford-black")], "work")).toBeLessThan(0.5); expect(dressy([find("shirt-navy"), find("chino-beige"), find("loafer-brown")], "work")).toBe(0.5);
  });
  it("الـ API: رأي واحد لكل طقم، وبيتشال، وطقم مش بتاعه بيترفض", async () => {
    const { POST } = await import("../app/api/votes/route"), itemIds = [find("shirt-white"), find("trouser-navy"), find("loafer-brown")].map((i) => i.id), send = async (b: object) => (await POST(post({ itemIds, occasion: "work", ...b }))).status;
    await send({ liked: true }); await send({ liked: false, why: "color", color: "كحلي" });
    expect(readDB().votes).toHaveLength(1); expect(readDB().votes[0]).toMatchObject({ liked: false, why: "color", color: "كحلي" });
    await send({ liked: false, why: "color", color: "أصفر" }); expect(readDB().votes[0].color).toBeUndefined(); // لون مش في الطقم
    await send({ liked: null }); expect(readDB().votes).toEqual([]);
    expect(await send({ liked: "x" })).toBe(400); jar.set("uid", "other"); expect(await send({ liked: true })).toBe(400);
  });
});

describe("اقتراح النهارده", () => {
  it("7 أيام ورا بعض من غير تكرار طقم، لبسه أو لأ", () => {
    for (const wear of [true, false]) {
      update((d) => { d.daily = []; d.wears = []; }); const seen: string[] = [];
      for (let i = 0; i < 7; i++) {
        const w = who(day(i)), { look, occ } = dailyLook(readDB(), w, dayOccasion(day(i)));
        expect(dailyLook(readDB(), w, occ.id).look!.map((x) => x.id)).toEqual(look!.map((x) => x.id)); // ثابت طول اليوم
        seen.push(baseKey(look!)); if (wear) update((d) => d.wears.push({ owner: "me", itemIds: look!.map((x) => x.id), date: day(i) }));
      }
      expect(new Set(seen).size).toBe(7);
    }
  });
  it("القطع المنسية بترجع قبل اللي بتتلبس كل أسبوع", () => {
    const used = closet.filter((i) => i.category === "top" && !["shirt-white", "shirt-navy"].some((n) => i.image.includes(n)));
    update((d) => { d.items.forEach((i) => { i.createdAt = "2026-10-01T00:00:00Z"; }); for (const i of [...used, ...closet.filter((x) => x.category !== "top")]) d.wears.push({ owner: "me", itemIds: [i.id], date: day(-10) }); });
    const { look } = dailyLook(readDB(), who(day(0)), "work"); expect(look!.some((i) => /shirt-(white|navy)/.test(i.image))).toBe(true);
  });
  it("اقترح غيره: كل ضغطة طقم مختلف، ولو الدولاب فيه طقم واحد بيقول مفيش", () => {
    const w = who(day(0)), seen = [baseKey(dailyLook(readDB(), w, "work").look!)];
    for (let i = 0; i < 5; i++) seen.push(baseKey(dailyLook(readDB(), w, "work", true).look!));
    expect(new Set(seen).size).toBe(6);
    update((d) => { d.daily = []; d.items = [find("shirt-white"), find("trouser-navy"), find("loafer-brown")]; });
    dailyLook(readDB(), w, "work"); expect(dailyLook(readDB(), w, "work", true).same).toBe(true);
  });
  it("اقترح غيره بيلف من الأول لما الأطقم تخلص", () => {
    update((d) => { d.items = [find("shirt-white"), find("shirt-navy"), find("trouser-navy"), find("loafer-brown")]; });
    const w = who(day(0)), a = baseKey(dailyLook(readDB(), w, "work").look!), keys = [1, 2, 3].map(() => baseKey(dailyLook(readDB(), w, "work", true).look!));
    expect(keys[0]).not.toBe(a); expect(keys[1]).toBe(a); expect(keys[2]).toBe(keys[0]);
  });
});

describe("المناسبات الجاية", () => {
  it("3 مناسبات، كل واحدة بطقم مختلف ومناسب، وبالترتيب", () => {
    const w = who(day(0));
    for (const [occasion, n] of [["work", 9], ["wedding", 5], ["engagement", 2]] as const) expect(addPlan(readDB(), w, { occasion, detail: 1, date: day(n) })).toBe("ok");
    const plans = plansOf(readDB(), w);
    expect(plans.map((p) => p.plan.occasion)).toEqual(["engagement", "wedding", "work"]);
    expect(new Set(plans.map((p) => baseKey(p.look!))).size).toBe(3); for (const p of plans) expect(rateOutfit(p.look!, p.occ).total).toBeGreaterThan(0);
    const [first] = plans; expect(swapPlan(readDB(), w, first.plan.id)).toBe("ok"); expect(baseKey(plansOf(readDB(), w)[0].look!)).not.toBe(baseKey(first.look!));
    const gone = plansOf(readDB(), w)[1].look![0].id; update((d) => { d.items = d.items.filter((i) => i.id !== gone); }); // قطعة اتمسحت
    const again = plansOf(readDB(), w)[1].look!; expect(again.some((i) => i.id === gone)).toBe(false); expect(readDB().plans.find((p) => p.occasion === "wedding")!.itemIds).toEqual(again.map((i) => i.id));
    expect(plansOf(readDB(), who(day(6))).map((p) => p.plan.occasion)).toEqual(["work"]); // اللي فات بيختفي
  });
  it("الـ API: يوم فات أو مناسبة غلط بيترفضوا، ومناسبات حد تاني مبتتشالش", async () => {
    const { POST } = await import("../app/api/plans/route"), send = async (b: object) => (await POST(post(b))).status;
    expect(await send({ occasion: "work", date: "2020-01-01" })).toBe(400); expect(await send({ occasion: "x", date: "2099-01-01" })).toBe(400);
    expect(await send({ occasion: "work", detail: 1, date: "2099-01-01" })).toBe(200);
    const id = readDB().plans[0].id, { GET } = await import("../app/api/today/route"), t = await (await GET(new Request("http://x"))).json();
    expect(t.plans).toHaveLength(1); expect(t.plans[0].items.length).toBeGreaterThan(2); expect(t.items.length).toBeGreaterThan(2);
    jar.set("uid", "other"); await send({ action: "remove", id }); expect(await send({ action: "swap", id })).toBe(404); expect(readDB().plans).toHaveLength(1);
    jar.set("uid", "me"); await send({ action: "remove", id }); expect(readDB().plans).toEqual([]);
  });
});

describe("البداية السريعة", () => {
  it("من غير جزمة أو بنطلون بيطلب الناقص، ومن غير ولا قطعة بتعدي", async () => {
    const { POST } = await import("../app/api/start/route"), send = async (basics: string[]) => { jar.set("uid", "new"); const r = await POST(post({ gender: "men", basics })); return { status: r.status, body: await r.json() }; };
    const r = await send(["shirt-white", "trouser-navy"]); expect(r.status).toBe(400); expect(r.body.error).toMatch(/حذاء/); expect(readDB().items.some((i) => i.owner === "new")).toBe(false);
    expect((await send([])).status).toBe(200); expect((await send(["shirt-white", "trouser-navy", "loafer-brown"])).status).toBe(200);
    expect(missingForOutfit(["dress", "shoes"] as Category[])).toEqual([]);
  });
  it("أول طقم كله من دولاب العميل", () => {
    const bad: string[] = []; let n = 0;
    for (const gender of ["men", "women"] as const) {
      const of = (c: Category) => BASICS[gender].filter((id) => ART[id].category === c);
      for (const t of of("top")) for (const b of of("bottom")) for (const s of of("shoes")) for (const d of [day(0), day(5), day(6)]) {
        const mine = basicItems([t, b, s], "me", () => `q${n++}`), w = { ...who(d), profile: { id: "me", gender, createdAt: "" } };
        const db = { ...readDB(), items: [...mine, ...readDB().items.filter((i) => i.source === "shop")], daily: [] };
        const { look } = dailyLook(db, w, dayOccasion(d)); if (!look || look.some((i) => i.source === "shop")) bad.push(`${gender} ${t}+${b}+${s} ${d}`);
      }
    }
    writeDB(readDB()); expect(bad).toEqual([]);
  });
});
