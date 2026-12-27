// إرسال صورة قطعة محفوظة، أو رسمة القطعة التجريبية
import fs from "node:fs";
import { imagePath } from "./db";
import { artUrl, isArt } from "./art";
import { sampleArt } from "./sample";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", svg: "image/svg+xml" };
const CSP = "default-src 'none'; style-src 'unsafe-inline'";

export function imageResponse(name: string, cache?: string): Response {
  // القطع التجريبية واللي اتضافت من غير تصوير ليها رسومات جاهزة، حتى لو فيه نسخة قديمة محفوظة منها
  const drawn = /^art-(.+)\.webp$/.exec(name)?.[1];
  const art = isArt(drawn) ? artUrl(drawn) : sampleArt(name);
  if (art) return new Response(null, { status: 307, headers: { location: art, "cache-control": cache ?? "public, max-age=3600" } });
  const p = imagePath(name);
  if (!p) return new Response("not found", { status: 404 });
  const ext = name.split(".").pop()!.toLowerCase();
  return new Response(fs.readFileSync(p), {
    headers: { "content-type": TYPES[ext], "cache-control": cache ?? "public, max-age=31536000, immutable", "content-security-policy": CSP },
  });
}
