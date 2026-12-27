// صفحة النهارده: المناسبة الجاية وأول طقم ليها، والقطع اللي متلبستش من فترة
import { NextResponse } from "next/server";
import { dayOf, whenText } from "@/lib/days";
import { getOccasion } from "@/lib/occasions";
import { buildOutfits } from "@/lib/outfits";
import { DEMO_USER } from "@/lib/sample";
import { ctxOf, productsOf, viewDB, wardrobeOf, withShop } from "@/lib/server";
import { getProfile, getUserId } from "@/lib/session";
import { allowed } from "@/lib/store";
import { isIdle, lastWorn, nextOccasion } from "@/lib/today";

export async function GET(req: Request) {
  const ctx = ctxOf(req), uid = (await getUserId())!, db = viewDB(ctx), profile = getProfile(uid), today = dayOf(new Date(), ctx.tz);
  const wardrobe = wardrobeOf(db, uid), mine = db.wears.filter((w) => w.owner === uid);
  const next = nextOccasion(profile.plan, today, ctx.country), occ = getOccasion(next.id, 0, ctx)!;
  const { candidates } = buildOutfits(wardrobe, productsOf(db, ctx).filter((i) => allowed(i, profile)), occ, profile.gender, 3);
  const byId = new Map(db.items.map((i) => [i.id, i]));
  const idle = wardrobe.filter((i) => isIdle(i, mine, today)), never = wardrobe.filter((i) => !lastWorn(i.id, mine));
  return NextResponse.json({
    demo: uid === DEMO_USER, pieces: wardrobe.length,
    occasion: { id: occ.id, name: occ.name, planned: next.planned, when: whenText(next.date, today, ctx), date: next.date }, today,
    count: candidates.length, items: candidates[0]?.itemIds.map((id) => withShop(db, byId.get(id)!)) ?? [],
    rest: { idle: idle.length > 0, items: (idle.length ? idle : never).slice(-8).reverse() },
  });
}
