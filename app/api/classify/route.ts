// رفع صورة: بنحفظها، ولو الذكاء الاصطناعي شغال بنقترح نوعها ولونها
import { NextResponse } from "next/server";
import { saveImage } from "@/lib/db";
import { aiEnabled, classifyImage } from "@/lib/ai";
import { readImage } from "@/lib/upload";

export async function POST(req: Request) {
  const img = await readImage((await req.formData()).get("image"));
  if (typeof img === "string") return NextResponse.json({ error: img }, { status: 400 });
  const image = saveImage(img.buf, img.mime);
  if (!aiEnabled()) return NextResponse.json({ image, guess: null, note: "التعرف التلقائي مش شغال (مفيش مفتاح API). اختار البيانات بإيدك." });
  try {
    const guess = await classifyImage(img.buf.toString("base64"), img.mime);
    return NextResponse.json({ image, guess });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ image, guess: null, note: "معرفتش أتعرف على القطعة. اختار البيانات بإيدك." });
  }
}
