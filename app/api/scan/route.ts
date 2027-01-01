// صورة فيها كذا قطعة: بنرجّع القطع ومكان كل واحدة. مفيش حاجة بتتحفظ هنا، الحفظ بعد تأكيد المستخدم.
import { NextResponse } from "next/server";
import { aiEnabled, scanImage } from "@/lib/ai";
import { readImage } from "@/lib/upload";
import { ctxOf, fail } from "@/lib/server";
import { memoryUser } from "@/lib/session";
import { AiLimitError } from "@/lib/usage";
import { cleanPieces, SCAN_EDGE } from "@/lib/scan";

export async function POST(req: Request) {
  const ctx = ctxOf(req), form = await req.formData();
  const img = await readImage(form.get("image"), ctx.lang);
  if (typeof img === "string") return fail(ctx, 400, img);
  const width = Number(form.get("width")), height = Number(form.get("height"));
  const ok = (n: number) => Number.isInteger(n) && n > 0 && n <= SCAN_EDGE;
  if (!ok(width) || !ok(height)) return fail(ctx, 400, { ar: "مقاس الصورة غير صحيح", en: "The photo size isn't valid", eg: "مقاس الصورة مش مظبوط" });
  if (!aiEnabled()) return fail(ctx, 503, { ar: "التعرف على عدة قطع في صورة واحدة غير متاح الآن. أضف القطع واحدة واحدة.", en: "Finding several pieces in one photo is off right now. Add them one at a time.", eg: "مش متاح دلوقتي نتعرف على كذا قطعة في صورة واحدة. ضيفهم واحدة واحدة." });
  try {
    const pieces = cleanPieces(await scanImage(img.buf.toString("base64"), img.mime, width, height, ctx, { uid: await memoryUser() }), width, height);
    if (!pieces.length) return fail(ctx, 422, { ar: "لم نجد قطع ملابس واضحة. افرد القطع بجانب بعضها حتى لا تتداخل، وصوّرها من الأعلى.", en: "We couldn't see any clear pieces. Lay them side by side without overlapping and shoot from above.", eg: "مش شايفين قطع لبس واضحة. افرد القطع جنب بعض من غير ما تغطي بعضها، وصوّرها من فوق." });
    return NextResponse.json({ pieces });
  } catch (e) {
    if (e instanceof AiLimitError) return fail(ctx, 429, { ar: "وصلنا إلى حد التعرف التلقائي لليوم. أضف القطع واحدة واحدة، ويعود غدًا.", en: "We've reached today's limit for automatic recognition. Add pieces one at a time, it's back tomorrow.", eg: "وصلنا لحد التعرف التلقائي النهارده. ضيف القطع واحدة واحدة، وهيرجع بكرة." });
    console.error(e);
    return fail(ctx, 502, { ar: "تعذّر التعرف على القطع. جرّب صورة أخرى.", en: "We couldn't recognize the pieces. Try another photo.", eg: "معرفناش نتعرف على القطع. جرّب صورة تانية." });
  }
}
