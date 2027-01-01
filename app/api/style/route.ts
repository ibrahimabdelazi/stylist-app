// المستخدم يختار مناسبة، ويرجعله 3 أطقم
import { NextResponse } from "next/server";
import { update } from "@/lib/db";
import { dayOf } from "@/lib/days";
import { tasteMemory } from "@/lib/daily";
import { getDeviceId, getProfile, getUserId, memoryUser } from "@/lib/session";
import { getOccasion, occasionTitle } from "@/lib/occasions";
import { buildAround } from "@/lib/outfits";
import { suggest, type StyleResult } from "@/lib/stylist";
import { aiEnabled, pickOutfits } from "@/lib/ai";
import { tr } from "@/lib/i18n";
import { ctxOf, fail, productsOf, viewDB, wardrobeOf, withShop } from "@/lib/server";
import { addEvents } from "@/lib/stats";
import { allowed } from "@/lib/store";
import { sameOutfit } from "@/lib/taste";

const KEEP_SHOWN = 36; // آخر 12 مرة تقريبًا، 3 أطقم في المرة

export async function POST(req: Request) {
  const ctx = ctxOf(req), body = await req.json().catch(() => ({}));
  const occ = getOccasion(String(body.occasion), body.detail, ctx);
  if (!occ) return fail(ctx, 400, { ar: "اختر مناسبة", en: "Pick an occasion", eg: "اختار مناسبة" });
  const uid = (await getUserId())!, who = await memoryUser(uid);
  const db = viewDB(ctx), profile = getProfile(uid);
  let result: StyleResult;
  if (body.with) {
    const wardrobe = wardrobeOf(db, uid), piece = wardrobe.find((i) => i.id === body.with);
    if (!piece) return fail(ctx, 404, { ar: "هذه القطعة ليست في دولابك", en: "That piece isn't in your wardrobe", eg: "القطعة دي مش في دولابك" });
    const outfits = buildAround(piece, wardrobe, occ, profile.gender);
    result = { outfits, gaps: [], usedAI: false, ms: 0, message: outfits.length ? undefined : tr(ctx.lang)(`لا يوجد في دولابك طقم كامل مع "${piece.name}" لهذه المناسبة. جرّب مناسبة أخرى.`, `Your wardrobe can't complete an outfit with "${piece.name}" for this occasion. Try another one.`, `مفيش في دولابك طقم كامل مع "${piece.name}" للمناسبة دي. جرّب مناسبة تانية.`) };
  } else {
    const seen = new Map<string, number>();
    for (const o of db.shown) if (o.owner === who) for (const id of o.itemIds) seen.set(id, (seen.get(id) ?? 0) + 1);
    result = await suggest(uid, [...wardrobeOf(db, uid), ...productsOf(db, ctx).filter((i) => allowed(i, profile))], occ, profile.gender, aiEnabled() ? pickOutfits({ uid: who }) : undefined, { ...tasteMemory(db, who), seen });
    update((d) => {
      const mine = [...d.shown.filter((o) => o.owner === who), ...result.outfits.map((o) => ({ owner: who, itemIds: o.itemIds }))].slice(-KEEP_SHOWN);
      d.shown = [...d.shown.filter((o) => o.owner !== who), ...mine];
    });
  }
  const shown = result.outfits.flatMap((o) => o.shopItemIds);
  if (shown.length) { const who = await getDeviceId(); update((d) => { d.events = addEvents(d.events, "shown", shown, who, dayOf(new Date(), ctx.tz)); }); }
  const byId = new Map(db.items.map((i) => [i.id, i]));
  const saved = db.saved.filter((s) => s.owner === uid).map((s) => [...s.itemIds].sort().join());
  return NextResponse.json({
    ...result, title: occasionTitle(occ.id, body.detail, ctx),
    outfits: result.outfits.map((o) => ({ ...o, saved: saved.includes([...o.itemIds].sort().join()), liked: db.votes.find((v) => v.owner === who && sameOutfit(v.itemIds, o.itemIds))?.liked ?? null, items: o.itemIds.map((id) => withShop(db, byId.get(id)!)) })),
  });
}
