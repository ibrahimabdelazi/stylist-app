// اختبارات كارت Q: محل جديد ميظهرش غير بموافقة إدارة الموقع
import { afterAll, beforeEach, expect, it, vi } from "vitest";
import fs from "node:fs";

const { dir, jar } = vi.hoisted(() => {
  const d = `${process.env.TMPDIR || "/tmp"}/stylisti-review-${process.pid}-${Date.now()}`;
  process.env.DATA_DIR = d; delete process.env.ANTHROPIC_API_KEY;
  return { dir: d, jar: new Map<string, string>() };
});
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (k: string) => (jar.has(k) ? { value: jar.get(k) } : undefined), set: (k: string, v: string) => jar.set(k, v), delete: (k: string) => jar.delete(k) }) }));

import { GET as list, POST as admin } from "../app/api/admin/route";
import { GET as photo } from "../app/api/img/[name]/route";
import { POST as upload } from "../app/api/image/route";
import { GET as mine, POST as add } from "../app/api/items/route";
import { DELETE as remove, PATCH as patch } from "../app/api/items/[id]/route";
import { GET as dashboard, POST as register } from "../app/api/shop/route";
import { GET as store } from "../app/api/store/route";
import { GET as product, POST as opened } from "../app/api/store/[id]/route";
import { POST as wish } from "../app/api/wishes/route";
import { POST as swap } from "../app/api/style/swap/route";
import { readDB, update } from "../lib/db";
import { DEFAULT_CTX } from "../lib/i18n";
import { productsOf, viewDB } from "../lib/server";

const KEY = "correct-horse-battery";
const get = () => new Request("http://x?source=shop"), post = (b: object) => new Request("http://x", { method: "POST", body: JSON.stringify(b) });
const at = (id: string) => ({ params: Promise.resolve({ id }) }), as = (o: Record<string, string>) => { jar.clear(); for (const [k, v] of Object.entries(o)) jar.set(k, v); };
const fields = { source: "shop", category: "shoes", name: "جزمة اختبار", color: "أسود", formality: 4, gender: "men", price: 500, sizes: "42" };
async function newShop() {
  as({ uid: "user_shop" });
  const { shop } = await (await register(post({ name: "محل اختبار", address: "شارع", phone: "0100" }))).json(), sid = jar.get("sid")!;
  const fd = new FormData(); fd.set("image", new File(["x"], "a.jpg", { type: "image/jpeg" }));
  const { image } = await (await upload(new Request("http://x", { method: "POST", body: fd }))).json();
  const { item } = await (await add(post({ ...fields, image }))).json();
  return { shop, sid, item, image: image as string };
}
const see = async (name: string) => (await photo(new Request("http://x"), { params: Promise.resolve({ name }) })).status;
const inStore = async (id: string) => JSON.stringify(await (await store(new Request("http://x"))).json()).includes(id);
const signIn = async () => { jar.clear(); return (await admin(post({ key: KEY }))).status; };

afterAll(() => { vi.unstubAllEnvs(); fs.rmSync(dir, { recursive: true, force: true }); });
beforeEach(() => { fs.rmSync(dir, { recursive: true, force: true }); jar.clear(); vi.stubEnv("STYLISTI_ADMIN_KEY", KEY); });

it("Q1: قبل الموافقة مفيش حاجة من المحل بتوصل للعميل، وبعدها كله بيظهر", async () => {
  const s = await newShop(), customer = { uid: "user_c", vid: "dev_c" };
  const shown = async () => { as(customer); return [await inStore(s.item.id), (await product(new Request("http://x"), at(s.item.id))).status, (await opened(post({}), at(s.item.id))).status, (await wish(post({ itemId: s.item.id, on: true }))).status, await see(s.image), productsOf(viewDB(DEFAULT_CTX), DEFAULT_CTX).some((i) => i.id === s.item.id)]; };
  expect(await shown()).toEqual([false, 404, 404, 404, 404, false]);
  await signIn(); expect((await admin(post({ shopId: s.shop.id, status: "approved" }))).status).toBe(200);
  expect(await shown()).toEqual([true, 200, 200, 200, 200, true]);
  await signIn(); await admin(post({ shopId: s.shop.id, status: "rejected", note: "الصور مش واضحة" }));
  expect(await shown()).toEqual([false, 404, 404, 404, 404, false]);
});
it("Q1: محدش يقدر يدخل منتج محل مستني في طقم برقمه", async () => {
  const s = await newShop(); as({ uid: "user_c" });
  const r = await swap(post({ occasion: "work", itemIds: [s.item.id], pieceId: s.item.id }));
  expect(r.status).toBeGreaterThanOrEqual(400);
});
it("Q2: صاحب المحل بيشوف منتجاته وصورها وحالته وهو مستني", async () => {
  const s = await newShop(); as({ sid: s.sid });
  expect((await (await dashboard(get())).json()).shop.status).toBe("pending");
  expect((await (await mine(get())).json()).items.map((i: { id: string }) => i.id)).toEqual([s.item.id]);
  expect(await see(s.image)).toBe(200);
  await signIn(); await admin(post({ shopId: s.shop.id, status: "rejected", note: "الصور مش واضحة" }));
  as({ sid: s.sid });
  expect((await (await dashboard(get())).json()).shop).toMatchObject({ status: "rejected", note: "الصور مش واضحة" });
});
it("Q3: الموافقة لإدارة الموقع بس", async () => {
  const s = await newShop();
  const tries = async () => [(await admin(post({ shopId: s.shop.id, status: "approved" }))).status, (await (await list()).json()).ok];
  expect(await tries()).toEqual([401, false]); // صاحب المحل نفسه
  as({ admin: KEY }); expect(await tries()).toEqual([401, false]); // الكلمة نفسها مش كوكي سليمة
  expect((await admin(post({ key: "wrong" }))).status).toBe(401);
  expect(await signIn()).toBe(200);
  expect(jar.get("admin")).not.toContain(KEY);
  const seen = await (await list()).json();
  expect(seen.shops[0]).toMatchObject({ id: s.shop.id, status: "pending", phone: "0100", products: [{ id: s.item.id }] });
  expect(JSON.stringify(seen)).not.toContain(s.sid);
  expect(await see(s.image)).toBe(200);
  vi.stubEnv("STYLISTI_ADMIN_KEY", "another-long-password"); // تغيير الكلمة بيقفل الدخول القديم
  expect(await tries()).toEqual([401, false]);
  expect(readDB().shops.find((x) => x.id === s.shop.id)!.status).toBe("pending");
});
it.each([["", ""], ["short", "short"]])("Q3: من غير كلمة سر طويلة الصفحة مقفولة (%s)", async (env, key) => {
  vi.stubEnv("STYLISTI_ADMIN_KEY", env);
  expect(await (await list()).json()).toEqual({ ready: false, ok: false });
  expect((await admin(post({ key }))).status).toBe(401);
});
it("Q4: المحل التجريبي للمشاهدة بس، فمينفعش يبقى باب خلفي", async () => {
  await newShop(); as({ sid: "shop_demo", uid: "user_x" });
  const sample = readDB().items.find((i) => i.owner === "shop_demo")!;
  expect((await add(post({ ...fields, image: "a.jpg" }))).status).toBe(403);
  expect((await patch(post({ price: 1 }), at(sample.id))).status).toBe(403);
  expect((await remove(new Request("http://x"), at(sample.id))).status).toBe(403);
});
it("Q5: الفترة المجانية بتبدأ من أول موافقة، ومبتتجددش بعد الإخفاء", async () => {
  const s = await newShop();
  update((db) => { const x = db.shops.find((y) => y.id === s.shop.id)!; x.freeUntil = "2020-01-01"; delete x.status; }); // واتسجل قبل المراجعة
  await signIn();
  const free = () => readDB().shops.find((x) => x.id === s.shop.id)!.freeUntil;
  await admin(post({ shopId: s.shop.id, status: "approved" }));
  expect(free() > new Date().toISOString().slice(0, 10)).toBe(true);
  update((db) => { db.shops.find((y) => y.id === s.shop.id)!.freeUntil = "2020-01-01"; });
  await admin(post({ shopId: s.shop.id, status: "rejected" })); await admin(post({ shopId: s.shop.id, status: "approved" }));
  expect(free()).toBe("2020-01-01");
});
