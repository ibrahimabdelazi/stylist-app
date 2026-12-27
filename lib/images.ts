// إرسال صورة قطعة محفوظة، أو رسمة القطعة التجريبية
import fs from "node:fs";
import { imagePath } from "./db";
import { sampleItems } from "./sample";
import { garmentSvg } from "./svg";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", svg: "image/svg+xml" };
const CSP = "default-src 'none'; style-src 'unsafe-inline'";

export function imageResponse(name: string, cache?: string): Response {
  const p = imagePath(name);
  if (!p) {
    // صور البيانات التجريبية بتترسم وقت الطلب لو مش محفوظة
    const it = /^sample-[ws]\d+\.svg$/.test(name) ? sampleItems().find((i) => i.image === name) : undefined;
    if (!it) return new Response("not found", { status: 404 });
    return new Response(garmentSvg(it.category, it.color, it.name), { headers: { "content-type": "image/svg+xml", "cache-control": cache ?? "public, max-age=86400", "content-security-policy": CSP } });
  }
  const ext = name.split(".").pop()!.toLowerCase();
  return new Response(fs.readFileSync(p), {
    headers: { "content-type": TYPES[ext], "cache-control": cache ?? "public, max-age=31536000, immutable", "content-security-policy": CSP },
  });
}
