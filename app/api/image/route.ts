// حفظ صورة من غير تعرّف عليها (زي صورة القطعة بعد شيل الخلفية)
import { NextResponse } from "next/server";
import { saveImage } from "@/lib/db";
import { readImage } from "@/lib/upload";

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const img = await readImage(form?.get("image") ?? null);
  if (typeof img === "string") return NextResponse.json({ error: img }, { status: 400 });
  return NextResponse.json({ image: saveImage(img.buf, img.mime) });
}
