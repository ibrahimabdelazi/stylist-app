// اختبارات كارت R: صورة العميل لصاحبها بس، وبتتمسح مع القطعة، ومسح كل البيانات
import { afterAll, beforeEach, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";

const { dir, jar } = vi.hoisted(() => {
  const d = `${process.env.TMPDIR || "/tmp"}/stylisti-photos-${process.pid}-${Date.now()}`;
  process.env.DATA_DIR = d; delete process.env.ANTHROPIC_API_KEY;
  return { dir: d, jar: new Map<string, string>() };
});
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (k: string) => (jar.has(k) ? { value: jar.get(k) } : undefined), set: (k: string, v: string) => jar.set(k, v), delete: (k: string) => jar.delete(k) }) }));

import { GET as open } from "../app/api/img/[name]/route";
import { POST as upload } from "../app/api/image/route";
import { POST as add } from "../app/api/items/route";
import { DELETE as remove } from "../app/api/items/[id]/route";
import { DELETE as wipe } from "../app/api/me/route";
import { POST as vote } from "../app/api/share/[id]/route";
import { readDB, update, UPLOAD_DIR, writeDB } from "../lib/db";
import { addMessage, createChat, seatOf, toLook } from "../lib/friends";
import { dropUnused } from "../lib/photos";
import { createShare } from "../lib/share";
import type { Item } from "../lib/types";

const as = (uid: string) => { jar.clear(); jar.set("uid", uid); jar.set("vid", `dev_${uid}`); };
const see = async (name: string, headers = {}) => (await open(new Request("http://x", { headers }), { params: Promise.resolve({ name }) })).status;
const shoot = async (): Promise<string> => { const fd = new FormData(); fd.set("image", new File(["x"], "a.jpg", { type: "image/jpeg" })); return (await (await upload(new Request("http://x", { method: "POST", body: fd }))).json()).image; };
const post = (body: object) => new Request("http://x", { method: "POST", body: JSON.stringify(body) });
const save = async (image: string, extra = {}) => add(post({ category: "top", name: "قميص", color: "أبيض", formality: 3, gender: "men", image, ...extra }));
const piece = async () => { const image = await shoot(); return (await (await save(image)).json()).item as Item; };
const del = (id: string) => remove(new Request("http://x"), { params: Promise.resolve({ id }) });
const files = () => (fs.existsSync(UPLOAD_DIR) ? fs.readdirSync(UPLOAD_DIR) : []);

afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));
beforeEach(() => { fs.rmSync(dir, { recursive: true, force: true }); as("user_a"); });

it("R1: صورة الدولاب تفتح لصاحبها بس، حتى قبل ما يحفظ القطعة", async () => {
  const draft = await shoot(), it = await piece();
  expect([await see(draft), await see(it.image)]).toEqual([200, 200]);
  as("user_b");
  expect([await see(draft), await see(it.image), await see(it.image, { "if-none-match": `"${it.image}"` })]).toEqual([404, 404, 404]);
  jar.clear();
  expect(await see(it.image)).toBe(404);
  expect(jar.size).toBe(0); // فتح صورة مبيعملش حساب
});
it("R1: محدش يقدر يضيف صورة غيره لدولابه عشان يفتحها", async () => {
  const it = await piece();
  as("user_b");
  expect((await save(it.image)).status).toBe(400);
});
it("R1: كل جهاز في الدولاب التجريبي صوره لوحده", async () => {
  as("user_demo"); jar.set("vid", "dev_1");
  const draft = await shoot();
  expect(await see(draft)).toBe(200);
  jar.set("vid", "dev_2");
  expect(await see(draft)).toBe(404);
});
it("R1: صورة منتج المحل والصور الجاهزة للكل", async () => {
  const image = await shoot();
  update((db) => { db.shops.push({ id: "shop_1", name: "محل", status: "approved", freeUntil: "", createdAt: "" }); return db.items.push({ id: "s1", owner: "shop_1", source: "shop", category: "top", name: "x", color: "أبيض", formality: 3, gender: "men", image, createdAt: "" }); });
  jar.clear();
  expect([await see(image), await see("art-tee-white.webp")]).toEqual([200, 307]);
});
it("R2: مسح القطعة يمسح الملف ويشيلها من المحادثات والتصويت، والباقي يفضل", async () => {
  const a = await piece(), b = await piece();
  update((db) => {
    const chat = createChat("user_a", "user_b", true); db.chats.push(chat);
    addMessage(seatOf(db.chats, chat.id, "user_a")!, { kind: "outfits", looks: [toLook([a, b], "work")] });
    db.shares.push(createShare("dev_user_a", "work", [[a, b], [b]]));
  });
  const rev = readDB().chats[0].rev;
  expect((await del(a.id)).status).toBe(200);
  const db = readDB();
  expect(files()).toEqual([b.image]);
  expect([await see(a.image), await see(a.image, { "if-none-match": `"${a.image}"` }), await see(b.image)]).toEqual([404, 404, 200]);
  expect(db.chats[0].messages[0].looks![0].parts.map((p) => p.id)).toEqual([b.id]);
  expect(db.chats[0].rev).toBe(rev + 1);
  expect(JSON.stringify(db)).not.toContain(a.image);
});
it("R2: صورة مستخدمة في قطعة تانية مبتتمسحش", async () => {
  const a = await piece(), copy = (await (await save(a.image)).json()).item as Item;
  await del(a.id);
  expect(await see(copy.image)).toBe(200);
});
it("R3: الصور اللي متحفظتش بتتمسح بعد يوم، والمستخدمة والجديدة تفضل", async () => {
  const used = (await piece()).image, old = await shoot(), fresh = await shoot(), past = new Date(Date.now() - 25 * 36e5);
  for (const n of [used, old]) fs.utimesSync(path.join(UPLOAD_DIR, n), past, past);
  const db = readDB();
  expect(dropUnused(db)).toEqual([old]);
  expect(db.photos.map((p) => p.name).sort()).toEqual([used, fresh].sort());
});
it("R4: مسح كل البيانات مبيسيبش أثر للعميل، ومبيلمسش غيره", async () => {
  as("user_b"); const theirs = await piece();
  as("user_a"); const mine = await piece(); await shoot();
  let share = "";
  update((db) => {
    const o = { owner: "user_a", itemIds: [mine.id] }, at = "2027-01-01";
    db.profiles.push({ id: "user_a", gender: "men", createdAt: at, name: "اسمي" }, { id: "user_b", gender: "men", createdAt: at });
    db.shown.push(o); db.saved.push({ ...o, id: "o1", occasion: "work", at }); db.wears.push({ ...o, date: at }); db.wishes.push({ owner: "user_a", itemId: "s1", at }, { owner: "user_b", itemId: "s1", at });
    db.votes.push({ ...o } as never); db.daily.push({ ...o } as never); db.plans.push({ ...o } as never);
    db.chats.push(createChat("user_a", "user_b", true), createChat("user_b", "user_c", true)); db.invites.push({ id: "i", from: "user_a", expiresAt: at });
    db.usage.push({ at, kind: "scan", uid: "user_a", costUsd: 1, inputTokens: 0, outputTokens: 0, ms: 0 });
    db.events.push({ day: at, kind: "shown", itemId: "s1", who: "dev_user_a" });
    db.shares.push(createShare("dev_user_a", "work", [[mine], [mine]]), createShare("dev_user_b", "work", [[theirs], [theirs]]));
    share = db.shares[1].id;
  });
  await vote(post({ choice: 1 }), { params: Promise.resolve({ id: share }) });
  expect((await wipe()).status).toBe(200);
  const db = readDB(), text = JSON.stringify(db);
  for (const s of ["user_a", mine.id, mine.image, "اسمي"]) expect(text).not.toContain(s);
  expect(files()).toEqual([theirs.image]);
  expect([db.chats.length, db.wishes.length, db.shares.length, db.usage[0].costUsd, db.events.length]).toEqual([1, 1, 1, 1, 1]);
  expect(Object.values(db.shares[0].votes)).toEqual([1]);
  expect([jar.has("uid"), jar.has("vid")]).toEqual([false, false]);
});
it("R4: من الدولاب التجريبي بيمسح حاجات الجهاز بس", async () => {
  as("user_demo"); jar.set("vid", "dev_1"); const before = readDB().items.length;
  writeDB(readDB()); const draft = await shoot();
  await wipe();
  expect(readDB().items.length).toBe(before);
  expect(readDB().profiles.some((p) => p.id === "user_demo")).toBe(true);
  expect(files()).not.toContain(draft);
});
