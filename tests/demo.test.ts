// الدولاب التجريبي مشترك بين كل الزوار، فالإضافة فيه مقفولة
import { afterAll, beforeEach, expect, it, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const { dir, jar } = vi.hoisted(() => ({ dir: { path: "" }, jar: new Map<string, string>() }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: (k: string) => (jar.has(k) ? { value: jar.get(k) } : undefined), set: (k: string, v: string) => jar.set(k, v) }) }));
dir.path = fs.mkdtempSync(path.join(os.tmpdir(), "stylisti-"));
vi.stubEnv("DATA_DIR", dir.path);
afterAll(() => { vi.unstubAllEnvs(); fs.rmSync(dir.path, { recursive: true, force: true }); });

const piece = { category: "top", name: "قميص", color: "أبيض", formality: 3, gender: "men", image: "a.jpg" };
const single = async () => (await import("../app/api/items/route")).POST(new Request("http://x", { method: "POST", body: JSON.stringify(piece) }));
const batch = async () => {
  const fd = new FormData();
  fd.set("items", JSON.stringify([piece])); fd.set("image0", new File(["x"], "a.jpg", { type: "image/jpeg" }));
  return (await import("../app/api/items/batch/route")).POST(new Request("http://x", { method: "POST", body: fd }));
};
beforeEach(() => jar.clear());

it("قطعة أو كذا قطعة: مرفوضين في التجريبي ومفيش صورة بتتحفظ", async () => {
  jar.set("uid", "user_demo");
  expect([(await single()).status, (await batch()).status]).toEqual([403, 403]);
  expect(fs.readdirSync(dir.path)).toEqual([]);
});
it("وشغالين في دولاب المستخدم نفسه", async () => {
  jar.set("uid", "user_me");
  expect([(await single()).status, (await batch()).status]).toEqual([200, 200]);
});
