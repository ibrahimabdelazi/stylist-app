// حفظ صورة من غير تعرّف عليها (زي صورة القطعة بعد شيل الخلفية)
import { NextResponse } from "next/server";
import { saveImage } from "@/lib/db";
import { ctxOf, fail } from "@/lib/server";
import { readImage } from "@/lib/upload";

export async function POST(req: Request) {
  const ctx = ctxOf(req), form = await req.formData().catch(() => null);
  const img = await readImage(form?.get("image") ?? null, ctx.lang);
  if (typeof img === "string") return fail(ctx, 400, img);
  return NextResponse.json({ image: saveImage(img.buf, img.mime) });
}
