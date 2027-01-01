// صفحة النهارده: طقم اليوم، والمناسبات الجاية وطقم لكل واحدة، والقطع اللي متلبستش من فترة
import { NextResponse } from "next/server";
import { dailyLook, plansOf } from "@/lib/daily";
import { whenText } from "@/lib/days";
import { DEMO_USER } from "@/lib/sample";
import { nameOf, pickFor, unreadOf } from "@/lib/friends";
import { ctxOf, fail, outfitParts, viewDB, wardrobeOf, withShop } from "@/lib/server";
import { whoIs } from "@/lib/session";
import { dayOccasion, isIdle, lastWorn } from "@/lib/today";

export async function GET(req: Request) {
  const ctx = ctxOf(req), w = await whoIs(ctx), { uid, today } = w, db = viewDB(ctx);
  const wardrobe = wardrobeOf(db, uid), mine = db.wears.filter((x) => x.owner === uid);
  const plans = wardrobe.length ? plansOf(db, w) : [], now = plans.find((p) => p.plan.date === today), daily = now ?? (wardrobe.length ? dailyLook(db, w, dayOccasion(today, ctx.country)) : null);
  const idle = wardrobe.filter((i) => isIdle(i, mine, today)), never = wardrobe.filter((i) => !lastWorn(i.id, mine));
  const pick = pickFor(db.chats, uid, today), pickParts = pick && outfitParts(db, uid, pick.parts.map((p) => p.id)); // لو قطعة اتمسحت الترشيح مبيظهرش
  return NextResponse.json({
    unread: unreadOf(db.chats, uid),
    fromFriend: pick && pickParts ? { chat: pick.chat, n: pick.n, look: pick.look, answer: pick.answer, name: nameOf(db.profiles, pick.from, ctx.lang), items: pickParts.map((p) => withShop(db, p)) } : null,
    demo: uid === DEMO_USER, pieces: wardrobe.length, today,
    occasion: daily && { id: daily.occ.id, name: daily.occ.name, plan: now?.plan.id ?? null },
    items: daily?.look?.map((p) => withShop(db, p)) ?? [],
    plans: plans.filter((p) => p !== now).map(({ plan, occ, look }) => ({ id: plan.id, occasion: occ.id, name: occ.title || occ.name, when: whenText(plan.date, today, ctx), items: look?.map((p) => withShop(db, p)) ?? [] })),
    rest: { idle: idle.length > 0, items: (idle.length ? idle : never).slice(-8).reverse() },
  });
}

/** "اقترح غيره" */
export async function POST(req: Request) {
  const ctx = ctxOf(req), w = await whoIs(ctx), db = viewDB(ctx);
  const { look, same } = dailyLook(db, w, dayOccasion(w.today, ctx.country), true);
  if (!look || same) return fail(ctx, 409, { ar: "لا يوجد طقم آخر لليوم في دولابك. أضف قطعًا ليزيد الاختيار.", en: "Your wardrobe has no other outfit for today. Add pieces for more choice.", eg: "مفيش طقم تاني للنهارده في دولابك. ضيف قطع عشان الاختيار يزيد." });
  return NextResponse.json({ items: look.map((p) => withShop(db, p)) });
}
