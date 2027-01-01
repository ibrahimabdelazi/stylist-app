// مقارنة النماذج في اختيار الأطقم: 4 دواليب × 10 مناسبات × عدد مرات الإعادة، بنفس الأطقم المرشحة لكل نموذج.
//   npm run eval:outfits -- --dry                                    من غير مفتاح ولا تكلفة: أطقم القواعد بس
//   npm run eval:outfits -- --models claude-opus-5-6,claude-sonnet-5-6 --repeats 5
// محتاج ANTHROPIC_API_KEY على الجهاز. بيطلع جدول، وملف blind.csv للتقييم من غير أسماء النماذج، وblind-key.json لفك الترميز بعد التقييم.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import type { ArtId } from "../lib/art";
import type { Gender, Item, Outfit } from "../lib/types";

const { values: a } = parseArgs({ options: { models: { type: "string", default: "claude-opus-5-5,claude-opus-5-6,claude-sonnet-5-6" }, repeats: { type: "string", default: "5" }, occasions: { type: "string", default: "10" }, out: { type: "string", default: "eval-out" }, dry: { type: "boolean", default: false } } });
// سجل وحد يومي منفصلين عن الموقع. لازم يتحددوا قبل تحميل lib/db
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "stylisti-eval-"));
process.env.STYLIST_AI_USER_DAILY_USD = process.env.STYLIST_AI_DAILY_USD = "1000";
const { ART } = await import("../lib/art"), { basicItems } = await import("../lib/start"), { occasionsFor } = await import("../lib/occasions");
const { buildOutfits } = await import("../lib/outfits"), { pickOutfits } = await import("../lib/ai"), { readDB } = await import("../lib/db"), { toEgp } = await import("../lib/cost");

const ids = Object.keys(ART) as ArtId[], of = (g: Gender) => ids.filter((id) => ART[id].gender === g || ART[id].gender === "unisex");
let n = 0;
const closet = (list: ArtId[], country = "EG"): Item[] => basicItems(list, "u", () => `p${n++}`, { lang: "eg", country });
const WARDROBES: Array<{ name: string; gender: Gender; country: string; items: Item[] }> = [
  { name: "رجالي كامل", gender: "men", country: "EG", items: closet(of("men")) },
  { name: "حريمي كامل", gender: "women", country: "EG", items: closet(of("women")) },
  { name: "رجالي صغير", gender: "men", country: "EG", items: closet(of("men").filter((_, i) => i % 2 === 0)) },
  { name: "رجالي سعودي", gender: "men", country: "SA", items: closet(of("men"), "SA") },
];
const models = a.dry ? ["rules"] : a.models!.split(","), repeats = Number(a.repeats);
console.log(`القطع: ${WARDROBES.map((w) => `${w.name} ${w.items.length}`).join("، ")}. الطلبات: ${a.dry ? 0 : models.length * WARDROBES.length * Number(a.occasions) * repeats}`);

const avg = (x: number[]) => (x.length ? x.reduce((s, v) => s + v, 0) / x.length : 0);
/** نسبة الأطقم المشتركة بين كل مرتين لنفس الطلب. 100% يعني نفس الـ 3 كل مرة. */
const stability = (runs: string[][]) => avg(runs.flatMap((r, i) => runs.slice(i + 1).map((q) => r.filter((x) => q.includes(x)).length / Math.max(r.length, q.length, 1))));
const rows: object[] = [], blind: Array<{ model: string; wardrobe: string; occasion: string; pieces: string; reason: string }> = [];

for (const model of models) {
  const stable: number[] = [], scores: number[] = []; let skipped = 0;
  for (const w of WARDROBES) for (const occ of occasionsFor({ lang: "eg", country: w.country }).slice(0, Number(a.occasions))) {
    const byId = new Map(w.items.map((i) => [i.id, i])), { candidates } = buildOutfits(w.items, [], occ, w.gender);
    if (candidates.length <= 3) { skipped++; continue; } // زي الموقع: من غير اختيار مفيش طلب
    const runs: Outfit[][] = [];
    for (let i = 0; i < (a.dry ? 2 : repeats); i++) {
      try { runs.push(a.dry ? buildOutfits(w.items, [], occ, w.gender).candidates.slice(0, 3) : await pickOutfits({ uid: "eval", model })(candidates, byId, occ)); }
      catch (e) { console.error(`${model} ${w.name} ${occ.name}: ${(e as Error).message}`); }
    }
    if (runs.length > 1) stable.push(stability(runs.map((r) => r.map((o) => o.itemIds.join()))));
    scores.push(...runs.flat().map((o) => o.score));
    for (const o of runs[0] ?? []) blind.push({ model, wardrobe: w.name, occasion: occ.name, pieces: o.itemIds.map((id) => byId.get(id)!.name).join(" + "), reason: o.reason });
  }
  const log = readDB().usage.filter((u) => u.model === model), ok = log.filter((u) => u.ok);
  rows.push({ model, ok: ok.length, failed: log.length - ok.length, seconds: +(avg(ok.map((u) => u.ms)) / 1000).toFixed(1), egp: +toEgp(avg(ok.map((u) => u.costUsd))).toFixed(3), stability: `${Math.round(avg(stable) * 100)}%`, score: +avg(scores).toFixed(1), skipped });
}
console.table(rows);

fs.mkdirSync(a.out!, { recursive: true });
const shuffled = blind.map((b) => ({ b, r: Math.random() })).sort((x, y) => x.r - y.r).map(({ b }, i) => ({ id: i + 1, ...b })), cell = (s: unknown) => `"${String(s).replaceAll('"', '""')}"`;
fs.writeFileSync(path.join(a.out!, "blind.csv"), "\ufeff" + [["رقم", "الدولاب", "المناسبة", "الطقم", "السبب", "التقييم من 5"], ...shuffled.map((b) => [b.id, b.wardrobe, b.occasion, b.pieces, b.reason, ""])].map((r) => r.map(cell).join(",")).join("\n"));
fs.writeFileSync(path.join(a.out!, "blind-key.json"), JSON.stringify(shuffled.map(({ id, model }) => ({ id, model })), null, 1));
fs.writeFileSync(path.join(a.out!, "results.json"), JSON.stringify(rows, null, 1));
console.log(`الملفات في ${a.out}`);
fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true });
