// صورة قطعة. الجاهزة ومنتجات المحلات للكل، وصورة الدولاب لصاحبها بس.
import { imagePath, peekDB } from "@/lib/db";
import { imageResponse } from "@/lib/images";
import { isPhoto, photoAccess } from "@/lib/photos";
import { viewer } from "@/lib/session";

export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!isPhoto(name)) return imageResponse(name);
  const access = photoAccess(peekDB(), name, await viewer());
  if (!access || !imagePath(name)) return new Response("not found", { status: 404, headers: { "cache-control": "no-store" } });
  // المتصفح بيحتفظ بالصورة بس بيسأل كل مرة، فلو اتمسحت مبتفتحش
  const cache = access === "public" ? "public, max-age=3600" : "private, no-cache", etag = `"${name}"`;
  if (req.headers.get("if-none-match")?.includes(etag)) return new Response(null, { status: 304, headers: { etag, "cache-control": cache } });
  const res = imageResponse(name, cache);
  res.headers.set("etag", etag);
  return res;
}
