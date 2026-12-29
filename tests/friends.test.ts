// اختبارات كارت L: الأصحاب والشات والترشيحات، على الـ API نفسه بمستخدمين مختلفين
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { basicItems } from "../lib/start";
import { BASICS } from "../lib/art";
import type { Item } from "../lib/types";

const { jar } = vi.hoisted(() => ({ jar: new Map<string, string>() }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (k: string) => (jar.has(k) ? { value: jar.get(k) } : undefined), set: (k: string, v: string) => jar.set(k, v) }) }));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "stylisti-"));
vi.stubEnv("DATA_DIR", dir);
afterAll(() => { vi.unstubAllEnvs(); fs.rmSync(dir, { recursive: true, force: true }); });

const as = (uid: string | null) => { jar.clear(); if (uid) jar.set("uid", uid); };
const req = (body?: object, q = "") => new Request(`http://x/${q}`, body ? { method: "POST", body: JSON.stringify(body) } : {});
const at = (id: string) => ({ params: Promise.resolve({ id }) });
const out = async (r: Response) => ({ status: r.status, body: r.headers.get("content-type")?.includes("json") ? await r.json() : null });
const R = {
  list: () => import("../app/api/friends/route"), invite: () => import("../app/api/friends/invite/[id]/route"),
  chat: () => import("../app/api/friends/[id]/route"), style: () => import("../app/api/friends/[id]/style/route"),
  img: () => import("../app/api/friends/[id]/img/route"), today: () => import("../app/api/today/route"),
};
const invite = async (uid: string, name: string) => { as(uid); return out(await (await R.list()).POST(req({ name }))); };
const accept = async (uid: string | null, id: string, body: object) => { as(uid); return out(await (await R.invite()).POST(req(body), at(id))); };
const read = async (uid: string | null, id: string) => { as(uid); return out(await (await R.chat()).GET(req(), at(id))); };
const post = async (uid: string | null, id: string, body: object) => { as(uid); return out(await (await R.chat()).POST(req(body), at(id))); };
const style = async (uid: string | null, id: string, body: object) => { as(uid); return out(await (await R.style()).POST(req(body), at(id))); };
const img = async (uid: string | null, id: string, q: string) => { as(uid); return (await (await R.img()).GET(req(undefined, q), at(id))).status; };
const today = async (uid: string) => { as(uid); return out(await (await R.today()).GET(req())); };

let chat = "", samy: Item[] = [], days: string[] = [];
const outfit = (items: Item[]) => ["top", "bottom", "shoes"].map((c) => items.find((i) => i.category === c)!.id);
let mona: Item[] = [];

beforeAll(async () => {
  const { update } = await import("../lib/db"), { dayOf } = await import("../lib/days");
  let n = 0; const id = () => `w${++n}00`;
  mona = basicItems(BASICS.women, "user_mona", id); samy = basicItems(BASICS.men, "user_samy", id);
  update((db) => { db.items.push(...mona, ...samy); db.profiles.push({ id: "user_samy", gender: "men", createdAt: "", country: "SA" }); });
  const t = dayOf(); days = [0, 1, 2, 3, 4, 5, 6].map((i) => new Date(Date.parse(t) + i * 864e5).toISOString().slice(0, 10));
});

describe("L1: الدعوة", () => {
  it("لازم اسم، ومقفولة في الدولاب التجريبي المشترك", async () => {
    expect((await invite("user_mona", "  ")).status).toBe(400);
    expect((await invite("user_demo", "x")).status).toBe(403);
  });
  it("لصاحب واحد: صاحبها ميقبلهاش، وبعد القبول بتقف", async () => {
    const { body } = await invite("user_mona", "منى");
    expect((await accept("user_mona", body.id, { name: "منى" })).status).toBe(409);
    const ok = await accept("user_samy", body.id, { name: "سامي" });
    chat = ok.body.chat;
    expect(chat).toMatch(/^[0-9a-f]{24}$/);
    expect((await accept("user_x", body.id, { name: "غريب" })).status).toBe(404);
  });
  it("بتنتهي بعد أسبوع", async () => {
    const { createInvite, findInvite } = await import("../lib/friends"), i = createInvite("u", 0);
    expect([!!findInvite([i], i.id, 6.9 * 864e5), !!findInvite([i], i.id, 7.1 * 864e5)]).toEqual([true, false]);
  });
  it("اللي بيجرب الدولاب التجريبي بياخد حساب لوحده لما يقبل", async () => {
    const { body } = await invite("user_mona", "منى");
    const r = await accept("user_demo", body.id, { name: "ضيف" });
    expect(r.status).toBe(200);
    expect(jar.get("uid")).not.toBe("user_demo");
  });
});

describe("L2: الشات لطرفيه بس", () => {
  it("الكلام بيوصل، والجديد بيتعد لحد ما يتفتح", async () => {
    expect((await post("user_mona", chat, { kind: "text", text: " ألبس إيه؟ " })).status).toBe(200);
    expect((await today("user_samy")).body.unread).toBe(1);
    expect((await read("user_samy", chat)).body.messages).toMatchObject([{ mine: false, text: "ألبس إيه؟" }]);
    expect((await today("user_samy")).body.unread).toBe(0);
  });
  it("رسالة فاضية أو أطول من الحد مرفوضة", async () => {
    for (const text of ["  ", "x".repeat(1001)]) expect((await post("user_mona", chat, { kind: "text", text })).status).toBe(400);
  });
  it("أي حد تاني، أو من غير حساب، ميشوفش ولا يبعت ولا يمسح", async () => {
    for (const who of ["user_x", null]) {
      expect((await read(who, chat)).status).toBe(404);
      expect((await post(who, chat, { kind: "text", text: "x" })).status).toBe(404);
      expect((await style(who, chat, { days: [{ day: days[0], occasion: "work" }] })).status).toBe(404);
      as(who); expect((await (await R.chat()).DELETE(req(), at(chat))).status).toBe(404);
    }
  });
});

describe("L3: مشاركة طقم والكلام عليه", () => {
  it("طقم من دولابي بس، وصوره لطرفي الشات بس", async () => {
    expect((await post("user_mona", chat, { kind: "outfits", occasion: "work", looks: [outfit(samy)] })).status).toBe(400);
    const r = await post("user_mona", chat, { kind: "outfits", occasion: "work", looks: [outfit(mona), outfit(mona)] });
    const m = r.body.messages.at(-1);
    expect(m.looks).toHaveLength(2);
    const q = m.looks[0].pieces[0].src.split("/").at(-1);
    expect([await img("user_samy", chat, q), await img("user_mona", chat, q), await img("user_x", chat, q), await img(null, chat, q)]).toEqual([307, 307, 404, 404]);
  });
  it("صاحبي بيختار، وأنا مختارش لنفسي", async () => {
    const n = (await read("user_samy", chat)).body.messages.at(-1).n, pick = { action: "respond", n, look: 1, answer: "pick" };
    expect((await post("user_mona", chat, pick)).status).toBe(400);
    expect((await post("user_samy", chat, { ...pick, look: 5 })).status).toBe(400);
    expect((await post("user_samy", chat, pick)).status).toBe(200);
    expect((await read("user_mona", chat)).body.messages.at(-1).pick).toBe(1);
  });
});

describe("L4: الإذن على الدولاب", () => {
  const plan = () => ({ kind: "plan", looks: [{ day: days[0], occasion: "work", itemIds: outfit(samy) }] });
  it("مقفول من الأول: مفيش تنسيق ولا ترشيح ولا صور", async () => {
    expect((await read("user_mona", chat)).body).toMatchObject({ theirOpen: false, myOpen: false });
    expect((await style("user_mona", chat, { days: [{ day: days[0], occasion: "work" }] })).status).toBe(403);
    expect((await post("user_mona", chat, plan())).status).toBe(403);
    expect(await img("user_mona", chat, `?item=${samy[0].id}`)).toBe(404);
  });
  it("صاحب الدولاب بس اللي بيفتحه، ويقدر يقفله تاني", async () => {
    await post("user_mona", chat, { action: "open", open: true }); // ده بيفتح دولاب منى نفسها، مش سامي
    expect((await read("user_mona", chat)).body).toMatchObject({ theirOpen: false, myOpen: true });
    await post("user_mona", chat, { kind: "ask" });
    await post("user_samy", chat, { action: "open", open: true });
    expect(await img("user_mona", chat, `?item=${samy[0].id}`)).toBe(307);
    expect(await img("user_mona", chat, `?item=${mona[0].id}`)).toBe(404);
    await post("user_samy", chat, { action: "open", open: false });
    expect(await img("user_mona", chat, `?item=${samy[0].id}`)).toBe(404);
    await post("user_samy", chat, { action: "open", open: true });
  });
});

describe("L5: الترشيح ليوم أو للأسبوع", () => {
  it("أسبوع كامل: كل يوم طقم سليم من دولاب صاحبي أو محلات بلده", async () => {
    const r = await style("user_mona", chat, { days: days.map((day) => ({ day, occasion: "work" })) });
    expect(r.body.days).toHaveLength(7);
    const own = new Set(samy.map((i) => i.id));
    for (const d of r.body.days) {
      expect(d.options.length).toBeGreaterThan(0);
      for (const o of d.options) for (const p of o) expect(own.has(p.id) || p.shop, p.name).toBe(true);
    }
    const tops = r.body.days.map((d: any) => d.options[d.at][0].id), possible = new Set(r.body.days[0].options.map((o: any) => o[0].id)).size;
    expect(new Set(tops).size).toBe(Math.min(7, possible)); // ميكررش القميص طول ما فيه غيره
  });
  it("تغيير قطعة بيرجع بديل من نفس النوع", async () => {
    const d = (await style("user_mona", chat, { days: [{ day: days[0], occasion: "outing" }] })).body.days[0], ids = d.options[0].map((p: any) => p.id);
    const r = await style("user_mona", chat, { occasion: "outing", itemIds: ids, pieceId: ids[0] });
    expect(r.body.piece.category).toBe(d.options[0][0].category);
  });
  it("اليوم المكرر أو برة الأسبوع أو قطع من دولاب تاني مرفوضين", async () => {
    const l = { day: days[0], occasion: "work", itemIds: outfit(samy) };
    for (const looks of [[l, l], [{ ...l, day: "2020-01-01" }], [{ ...l, day: "2099-01-01" }], [{ ...l, itemIds: outfit(mona) }], [null], []])
      expect((await post("user_mona", chat, { kind: "plan", looks })).status, JSON.stringify(looks)).toBe(400);
  });
  it("بيظهر في صفحة اليوم عند صاحبي بس، ولو رفضه بيختفي", async () => {
    const looks = [days[1], days[0]].map((day) => ({ day, occasion: "work", itemIds: outfit(samy) }));
    const m = (await post("user_mona", chat, { kind: "plan", text: "ده يليق عليك", looks })).body.messages.at(-1);
    expect(m.looks.map((l: any) => l.day)).toEqual([days[0], days[1]]);
    expect((await today("user_samy")).body.fromFriend).toMatchObject({ name: "منى", chat, n: m.n, look: 0 });
    expect((await today("user_mona")).body.fromFriend).toBeNull();
    await post("user_samy", chat, { action: "respond", n: m.n, look: 0, answer: "no" });
    expect((await today("user_samy")).body.fromFriend).toBeNull();
    expect((await read("user_mona", chat)).body.messages.at(-1).looks.map((l: any) => l.answer)).toEqual(["no", undefined]);
  });
});

describe("L6: الخصوصية", () => {
  it("رقم حساب صاحبي (مفتاح حسابه) واسم ملف صورته ميظهروش في أي رد", async () => {
    as("user_mona");
    const all = JSON.stringify([await out(await (await R.list()).GET(req())), await read("user_mona", chat), await style("user_mona", chat, { days: [{ day: days[0], occasion: "work" }] }), await today("user_samy")].map((r) => r.body));
    expect(all).not.toContain("user_mona");
    expect(JSON.stringify((await read("user_mona", chat)).body) + JSON.stringify((await style("user_mona", chat, { days: [{ day: days[0], occasion: "work" }] })).body)).not.toMatch(/user_samy|art-/);
  });
  it("إلغاء الصداقة بيمسح المحادثة والصور عند الاتنين", async () => {
    as("user_samy"); expect((await (await R.chat()).DELETE(req(), at(chat))).status).toBe(200);
    expect((await read("user_mona", chat)).status).toBe(404);
    expect(await img("user_mona", chat, "?m=2&o=0&i=0")).toBe(404);
    expect((await today("user_samy")).body.fromFriend).toBeNull();
  });
});
