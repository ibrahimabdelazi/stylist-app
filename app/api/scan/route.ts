// صورة فيها كذا قطعة: بنرجّع القطع ومكان كل واحدة. مفيش حاجة بتتحفظ هنا، الحفظ بعد تأكيد المستخدم.
import { NextResponse } from "next/server";
import { aiEnabled, scanImage } from "@/lib/ai";
import { readImage } from "@/lib/upload";
import { cleanPieces, SCAN_EDGE } from "@/lib/scan";

export async function POST(req: Request) {
  const form = await req.formData();
  const img = await readImage(form.get("image"));
  if (typeof img === "string") return NextResponse.json({ error: img }, { status: 400 });
  const width = Number(form.get("width")), height = Number(form.get("height"));
  const ok = (n: number) => Number.isInteger(n) && n > 0 && n <= SCAN_EDGE;
  if (!ok(width) || !ok(height)) return NextResponse.json({ error: "مقاس الصورة مش صح" }, { status: 400 });
  if (!aiEnabled()) return NextResponse.json({ error: "التعرف على كذا قطعة محتاج الذكاء الاصطناعي، وهو مش شغال دلوقتي. ضيف قطعة قطعة." }, { status: 503 });
  try {
    const pieces = cleanPieces(await scanImage(img.buf.toString("base64"), img.mime, width, height), width, height);
    if (!pieces.length) return NextResponse.json({ error: "ملقتش قطع لبس واضحة. افرد القطع جنب بعض من غير ما تغطي بعضها وصوّر من فوق." }, { status: 422 });
    return NextResponse.json({ pieces });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "معرفتش أتعرف على القطع. جرّب صورة تانية." }, { status: 502 });
  }
}
