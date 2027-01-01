// تجربة "كذا قطعة من صورة واحدة" على موقع شغال فيه مفتاح Claude API:
//   npm run eval:scan -- https://example.com
// المفتاح بيفضل على السيرفر. كل تشغيل بيبعت 3 صور، وبيتحسب على حساب صاحب المفتاح.
import fs from "node:fs";
import path from "node:path";
import { PASS_RATE, scorePhoto, type Expected } from "../lib/scan-score";

const site = process.argv[2];
if (!site) { console.error("اكتب عنوان الموقع: npm run eval:scan -- https://example.com"); process.exit(2); }
const dir = path.join(import.meta.dirname, "../tests/scan-photos");
const photos: Record<string, { width: number; height: number; pieces: Expected[] }> = JSON.parse(fs.readFileSync(path.join(dir, "expected.json"), "utf8"));

let correct = 0, total = 0;
for (const [name, p] of Object.entries(photos)) {
  const form = new FormData();
  form.append("image", new Blob([fs.readFileSync(path.join(dir, name))], { type: "image/jpeg" }), name);
  form.append("width", String(p.width)); form.append("height", String(p.height));
  const started = Date.now();
  const res = await fetch(new URL("/api/scan", site), { method: "POST", body: form });
  const body = await res.json().catch(() => ({ error: "رد مش مفهوم" }));
  if (!res.ok) { console.error(`${name}: ${res.status} ${body.error}`); process.exit(2); }
  const s = scorePhoto(p.pieces, body.pieces);
  correct += s.correct; total += p.pieces.length;
  console.log(`\n${name}: ${s.correct} من ${p.pieces.length} في ${((Date.now() - started) / 1000).toFixed(1)} ثانية`);
  for (const x of s.pieces) if (!x.category || !x.color) console.log(`  غلط: ${x.label} -> ${x.found ?? "ملقاهاش"}${x.found ? ` [النوع ${x.category ? "صح" : "غلط"}، اللون ${x.color ? "صح" : "غلط"}]` : ""}`);
  if (s.extra.length) console.log(`  زيادة: ${s.extra.join("، ")}`);
}
const ok = correct / total >= PASS_RATE;
console.log(`\nالنتيجة: ${correct} من ${total} (المطلوب ${Math.ceil(total * PASS_RATE)}). ${ok ? "نجح" : "منجحش"}`);
process.exit(ok ? 0 : 1);
