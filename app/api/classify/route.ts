// رفع صورة: بنحفظها، ولو الذكاء الاصطناعي شغال بنقترح نوعها ولونها
import { NextResponse } from "next/server";
import { aiEnabled, classifyImage } from "@/lib/ai";
import { tr } from "@/lib/i18n";
import { keepPhoto } from "@/lib/photos";
import { ctxOf, fail } from "@/lib/server";
import { memoryUser } from "@/lib/session";
import { readImage } from "@/lib/upload";
import { AiLimitError } from "@/lib/usage";

export async function POST(req: Request) {
  const ctx = ctxOf(req), t = tr(ctx.lang), img = await readImage((await req.formData()).get("image"), ctx.lang);
  if (typeof img === "string") return fail(ctx, 400, img);
  const uid = await memoryUser(), image = keepPhoto(img.buf, img.mime, uid);
  if (!aiEnabled()) return NextResponse.json({ image, guess: null, note: t("التعرف التلقائي غير متاح الآن. اختر البيانات بنفسك.", "Automatic recognition is off right now. Fill in the details yourself.", "التعرف التلقائي مش متاح دلوقتي. اختار البيانات بنفسك.") });
  try {
    const guess = await classifyImage(img.buf.toString("base64"), img.mime, ctx, { uid });
    return NextResponse.json({ image, guess });
  } catch (e) {
    if (e instanceof AiLimitError) return NextResponse.json({ image, guess: null, note: t("وصلنا إلى حد التعرف التلقائي لليوم. اختر البيانات بنفسك، ويعود غدًا.", "We've reached today's limit for automatic recognition. Fill in the details yourself, it's back tomorrow.", "وصلنا لحد التعرف التلقائي النهارده. اختار البيانات بنفسك، وهيرجع بكرة.") });
    console.error(e);
    return NextResponse.json({ image, guess: null, note: t("تعذّر التعرف على القطعة. اختر البيانات بنفسك.", "We couldn't recognize the piece. Fill in the details yourself.", "معرفناش نتعرف على القطعة. اختار البيانات بنفسك.") });
  }
}
