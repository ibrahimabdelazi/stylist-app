// رفع صورة: بنحفظها، ولو الذكاء الاصطناعي شغال بنقترح نوعها ولونها
import { NextResponse } from "next/server";
import { saveImage } from "@/lib/db";
import { aiEnabled, classifyImage } from "@/lib/ai";

const MAX = 5 * 1024 * 1024;
const OK = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("image");
  if (!(file instanceof File)) return NextResponse.json({ error: "مفيش صورة" }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: "الصورة أكبر من 5 ميجا" }, { status: 400 });
  const mime = file.type as (typeof OK)[number];
  if (!OK.includes(mime)) return NextResponse.json({ error: "نوع الصورة مش مدعوم" }, { status: 400 });
  const buf = Buffer.from(await file.arrayBuffer());
  const image = saveImage(buf, mime);
  if (!aiEnabled()) return NextResponse.json({ image, guess: null, note: "التعرف التلقائي مش شغال (مفيش مفتاح API). اختار البيانات بإيدك." });
  try {
    const guess = await classifyImage(buf.toString("base64"), mime);
    return NextResponse.json({ image, guess });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ image, guess: null, note: "معرفتش أتعرف على القطعة. اختار البيانات بإيدك." });
  }
}
