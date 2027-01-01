// تظبيط أطقم لصاحبك من دولابه هو، بعد ما يسمح: طقم لكل يوم، وتغيير قطعة لوحدها
import { NextResponse } from "next/server";
import { tasteMemory } from "@/lib/daily";
import { dayOf, isDay } from "@/lib/days";
import { inPlan, PLAN_DAYS, pieceView, seatOf, spread } from "@/lib/friends";
import { getOccasion } from "@/lib/occasions";
import { buildOutfits, swapOptions } from "@/lib/outfits";
import { ctxOf, fail, friendCtx, outfitParts, productsOf, viewDB, wardrobeOf } from "@/lib/server";
import { getProfile, getUserId } from "@/lib/session";
import { allowed } from "@/lib/store";
import type { Item } from "@/lib/types";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const base = ctxOf(req), body = await req.json().catch(() => ({})), { id } = await params, uid = await getUserId(false);
  const s = seatOf(viewDB(base).chats, id, uid);
  if (!s) return fail(base, 404, { ar: "هذه المحادثة غير موجودة.", en: "This chat isn't here.", eg: "المحادثة دي مش موجودة." });
  if (!s.friend.open) return fail(base, 403, { ar: "لم يسمح لك صديقك بالتنسيق من دولابه بعد.", en: "Your friend hasn't let you style from their wardrobe yet.", eg: "لسه صاحبك ماسمحش إنك تنسّق من دولابه." });
  // المحلات والأسعار والتفضيلات بتاعة صاحبك، لأنه هو اللي هيلبس
  const who = s.friend.uid, profile = getProfile(who), ctx = friendCtx(base, profile), db = viewDB(ctx);
  const wardrobe = wardrobeOf(db, who), shops = productsOf(db, ctx).filter((i) => allowed(i, profile));
  const show = (i: Item) => pieceView(i, i.source === "shop" ? `/api/img/${i.image}` : `/api/friends/${id}/img?item=${i.id}`);

  if (body.pieceId) {
    const occ = getOccasion(String(body.occasion), 0, ctx), parts = outfitParts(db, who, body.itemIds), at = parts?.find((p) => p.id === body.pieceId);
    if (!occ || !parts || !at) return fail(ctx, 400, { ar: "تغيّر هذا الطقم. ابدأ من جديد.", en: "This outfit has changed. Start again.", eg: "الطقم ده اتغيّر. ابدأ من جديد." });
    const options = swapOptions(parts, at.id, wardrobe, shops, occ, profile.gender);
    return NextResponse.json({ piece: show(options[(options.findIndex((i) => i.id === at.id) + 1) % options.length]), total: options.length });
  }

  const today = dayOf(new Date(), ctx.tz), days: Array<{ day: string; occasion: string }> = [];
  for (const d of Array.isArray(body.days) ? body.days.slice(0, PLAN_DAYS) : [])
    if (isDay(d?.day) && inPlan(d.day, today) && getOccasion(String(d.occasion)) && !days.some((x) => x.day === d.day)) days.push({ day: d.day, occasion: d.occasion });
  if (!days.length) return fail(ctx, 400, { ar: "اختر يومًا واحدًا على الأقل", en: "Pick at least one day", eg: "اختار يوم واحد على الأقل" });
  if (!wardrobe.length) return fail(ctx, 409, { ar: "دولاب صديقك ما زال فارغًا. اطلب منه أن يضيف قطعه أولًا.", en: "Your friend's wardrobe is still empty. Ask them to add their pieces first.", eg: "دولاب صاحبك لسه فاضي. اطلب منه يضيف قطعه الأول." });
  const byId = new Map(db.items.map((i) => [i.id, i]));
  const options = days.map((d) => buildOutfits(wardrobe, shops, getOccasion(d.occasion, 0, ctx)!, profile.gender, 6, tasteMemory(db, who)).candidates.map((c) => c.itemIds.map((x) => byId.get(x)!)));
  const first = spread(options);
  return NextResponse.json({ days: days.map((d, n) => ({ ...d, at: first[n], options: options[n].map((o) => o.map(show)) })) });
}
