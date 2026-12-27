// اختبارات كارت J: البيانات متضيعش على السيرفر
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

let dir: string;
const load = async () => { vi.resetModules(); return import("../lib/db"); }; // زي تشغيل جديد للسيرفر
beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), "stylisti-")); vi.stubEnv("DATA_DIR", dir); });
afterEach(() => { vi.unstubAllEnvs(); fs.rmSync(dir, { recursive: true, force: true }); });

describe("J: التخزين الدايم", () => {
  it("البيانات والصور موجودين بعد إعادة التشغيل", async () => {
    const a = await load();
    const image = a.saveImage(Buffer.from("x"), "image/png");
    a.update((db) => db.wishes.push({ owner: "u", itemId: image, at: "" }));
    const b = await load();
    expect(b.readDB().wishes.map((w) => w.itemId)).toEqual([image]);
    expect(b.imagePath(image)).not.toBeNull();
  });
  it("ملف بيانات بايظ ميتمسحش ويتكتب فوقه", async () => {
    const file = path.join(dir, "db.json"), broken = '{"items":[{"id":"w1"';
    fs.writeFileSync(file, broken);
    const db = await load();
    expect(() => db.update((d) => d.wishes.push({ owner: "u", itemId: "i", at: "" }))).toThrow();
    expect(fs.readFileSync(file, "utf8")).toBe(broken);
  });
});
