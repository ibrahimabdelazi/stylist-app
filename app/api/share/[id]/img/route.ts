// صور الأطقم المشاركة. بتقف مع انتهاء اللينك، واسم الملف الأصلي مبيظهرش.
import { readDB } from "@/lib/db";
import { imageResponse } from "@/lib/images";
import { findShare } from "@/lib/share";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const q = new URL(req.url).searchParams;
  const image = findShare(readDB().shares, (await params).id)?.outfits[Number(q.get("o"))]?.[Number(q.get("i"))]?.image;
  return image ? imageResponse(image, "private, max-age=300") : new Response("not found", { status: 404 });
}
