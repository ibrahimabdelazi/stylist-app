// عمل لينك تصويت على الأطقم، وقايمة التصويتات الشغالة بتاعة الجهاز ده
import { NextResponse } from "next/server";
import { readDB, update } from "@/lib/db";
import { getDeviceId, getUserId } from "@/lib/session";
import { getOccasion } from "@/lib/occasions";
import { validateOutfit } from "@/lib/outfits";
import { ctxOf, fail, viewDB } from "@/lib/server";
import { createShare, isLive, occasionName } from "@/lib/share";
import type { Item } from "@/lib/types";

export async function GET(req: Request) {
  const device = await getDeviceId();
  const shares = readDB().shares.filter((s) => s.owner === device && isLive(s));
  return NextResponse.json({ shares: shares.reverse().map((s) => ({ id: s.id, occasion: occasionName(s.occasion, ctxOf(req)), votes: Object.keys(s.votes).length })) });
}

export async function POST(req: Request) {
  const ctx = ctxOf(req), body = await req.json().catch(() => ({}));
  const occ = getOccasion(String(body.occasion), 0, ctx);
  const lists: unknown = body.outfits;
  if (!occ || !Array.isArray(lists) || lists.length < 2 || lists.length > 3 || !lists.every((l) => Array.isArray(l) && l.length <= 6 && l.every((id) => typeof id === "string")))
    return fail(ctx, 400, { ar: "نحتاج إلى طقمين على الأقل حتى يختار أصدقاؤك", en: "Your friends need at least two outfits to choose from", eg: "محتاجين طقمين على الأقل عشان أصحابك يختاروا" });
  const uid = (await getUserId())!, byId = new Map(viewDB(ctx).items.map((i) => [i.id, i]));
  const outfits: Item[][] = [];
  for (const itemIds of lists as string[][]) {
    // نفس الفحص بتاع الاقتراحات: ميتشاركش غير طقم سليم من دولاب صاحبه أو من المحلات
    const shopItemIds = itemIds.filter((id) => byId.get(id)?.source === "shop");
    if (validateOutfit({ itemIds, shopItemIds, score: 0, reason: "" }, byId, uid).length) return fail(ctx, 400, { ar: "تغيّر أحد الأطقم. اطلب أطقمًا جديدة وحاول مرة أخرى.", en: "One of the outfits has changed. Get new outfits and try again.", eg: "فيه طقم اتغيّر. اطلب أطقم جديدة وجرّب تاني." });
    outfits.push(itemIds.map((id) => byId.get(id)!));
  }
  const share = createShare(await getDeviceId(), occ.id, outfits);
  update((db) => { db.shares = [...db.shares.filter((s) => isLive(s)), share]; });
  return NextResponse.json({ id: share.id });
}
