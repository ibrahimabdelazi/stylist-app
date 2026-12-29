// حساب المحل بيتفتح بمفتاحه السري بس، مش برقمه اللي بيظهر للعملاء مع كل منتج
import { afterAll, beforeEach, expect, it, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const { jar } = vi.hoisted(() => ({ jar: new Map<string, string>() }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (k: string) => (jar.has(k) ? { value: jar.get(k) } : undefined), set: (k: string, v: string) => jar.set(k, v) }) }));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "stylisti-"));
vi.stubEnv("DATA_DIR", dir);
afterAll(() => { vi.unstubAllEnvs(); fs.rmSync(dir, { recursive: true, force: true }); });
beforeEach(() => jar.clear());

const post = (body: object) => new Request("http://x", { method: "POST", body: JSON.stringify(body) });
const product = { source: "shop", category: "top", name: "قميص", color: "أبيض", formality: 3, gender: "men", image: "a.jpg", price: 100, sizes: "M" };
const seeShop = async () => ((await shop()).GET as (r: Request) => Promise<Response>)(new Request("http://x"));
const shop = () => import("../app/api/shop/route"), items = () => import("../app/api/items/route"), one = () => import("../app/api/items/[id]/route");

it("المحل بيدير منتجاته، ورقمه لوحده مبيفتحش الحساب", async () => {
  const reg = await (await (await shop()).POST(post({ name: "محل", address: "شارع" }))).json(), key = jar.get("sid")!;
  const { item } = await (await (await items()).POST(post(product))).json(), at = { params: Promise.resolve({ id: item.id }) };
  expect(item.shop.shopId).toBe(reg.shop.id);
  expect(key).not.toBe(reg.shop.id);
  const mine = await (await seeShop()).json();
  expect(mine.shop.id).toBe(reg.shop.id);
  expect(JSON.stringify([reg, item, mine])).not.toContain(key);

  jar.set("sid", reg.shop.id); // حد عرف الرقم من صفحة المنتج
  expect((await (await seeShop()).json()).shop).toBeNull();
  expect((await (await items()).POST(post(product))).status).toBe(401);
  expect((await (await one()).DELETE(new Request("http://x"), at)).status).toBe(404);

  jar.set("sid", key);
  expect((await (await one()).DELETE(new Request("http://x"), at)).status).toBe(200);
});
it("المحل التجريبي لسه مفتوح للكل", async () => {
  await (await shop()).POST(post({ demo: true }));
  expect((await (await seeShop()).json()).shop.id).toBe("shop_demo");
});
