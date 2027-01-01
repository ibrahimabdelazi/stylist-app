// المناسبات الجاية: إضافة، وتغيير الطقم، وحذف
import { NextResponse } from "next/server";
import { addPlan, MAX_PLANS, removePlan, swapPlan } from "@/lib/daily";
import { isDay } from "@/lib/days";
import { getOccasion } from "@/lib/occasions";
import { ctxOf, fail, viewDB } from "@/lib/server";
import { whoIs } from "@/lib/session";

export async function POST(req: Request) {
  const ctx = ctxOf(req), body = await req.json().catch(() => ({})), w = await whoIs(ctx), db = viewDB(ctx), id = String(body.id ?? "");
  if (body.action === "remove") { removePlan(w.who, id); return NextResponse.json({ ok: true }); }
  if (body.action === "swap") {
    const r = swapPlan(db, w, id);
    if (r === "gone") return fail(ctx, 404, { ar: "هذه المناسبة غير موجودة.", en: "That event isn't here anymore.", eg: "المناسبة دي مش موجودة." });
    return r === "ok" ? NextResponse.json({ ok: true }) : fail(ctx, 409, { ar: "لا يوجد طقم آخر لهذه المناسبة في دولابك.", en: "Your wardrobe has no other outfit for this event.", eg: "مفيش طقم تاني للمناسبة دي في دولابك." });
  }
  const occ = getOccasion(String(body.occasion), body.detail, ctx), detail = occ && occ.details[Number(body.detail)] ? Number(body.detail) : 0;
  if (!occ || !isDay(body.date) || body.date < w.today) return fail(ctx, 400, { ar: "اختر المناسبة ويومها", en: "Pick the event and its day", eg: "اختار المناسبة ويومها" });
  if (addPlan(db, w, { occasion: occ.id, detail, date: body.date }) === "full") return fail(ctx, 409, { ar: `يمكنك إضافة ${MAX_PLANS} مناسبات فقط. احذف واحدة أولًا.`, en: `You can add up to ${MAX_PLANS} events. Remove one first.`, eg: `تقدر تضيف ${MAX_PLANS} مناسبات بس. شيل واحدة الأول.` });
  return NextResponse.json({ ok: true });
}
