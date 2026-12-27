// المستخدم يختار مناسبة، ويرجعله 3 أطقم
import { NextResponse } from "next/server";
import { readDB, update } from "@/lib/db";
import { dayOf } from "@/lib/days";
import { getDeviceId, getProfile, getUserId } from "@/lib/session";
import { getOccasion, occasionTitle } from "@/lib/occasions";
import { buildAround } from "@/lib/outfits";
import { suggest, type StyleResult } from "@/lib/stylist";
import { aiEnabled, pickOutfits } from "@/lib/ai";
import { wardrobeOf, withShop } from "@/lib/server";
import { addEvents } from "@/lib/stats";
import { allowed } from "@/lib/store";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const occ = getOccasion(String(body.occasion), body.detail);
  if (!occ) return NextResponse.json({ error: "اختار مناسبة" }, { status: 400 });
  const uid = (await getUserId())!;
  const db = readDB(), profile = getProfile(uid);
  let result: StyleResult;
  if (body.with) {
    const wardrobe = wardrobeOf(db, uid), piece = wardrobe.find((i) => i.id === body.with);
    if (!piece) return NextResponse.json({ error: "القطعة دي مش في دولابك" }, { status: 404 });
    const outfits = buildAround(piece, wardrobe, occ);
    result = { outfits, gaps: [], usedAI: false, ms: 0, message: outfits.length ? undefined : `"${piece.name}" مش بتكمّل طقم للمناسبة دي من دولابك. جرّب مناسبة تانية.` };
  } else {
    result = await suggest(uid, db.items.filter((i) => i.source !== "shop" || allowed(i, profile)), occ, profile.gender, aiEnabled() ? pickOutfits : undefined);
  }
  const shown = result.outfits.flatMap((o) => o.shopItemIds);
  if (shown.length) { const who = await getDeviceId(); update((d) => { d.events = addEvents(d.events, "shown", shown, who, dayOf()); }); }
  const byId = new Map(db.items.map((i) => [i.id, i]));
  const saved = db.saved.filter((s) => s.owner === uid).map((s) => [...s.itemIds].sort().join());
  return NextResponse.json({
    ...result, title: occasionTitle(occ.id, body.detail),
    outfits: result.outfits.map((o) => ({ ...o, saved: saved.includes([...o.itemIds].sort().join()), items: o.itemIds.map((id) => withShop(db, byId.get(id)!)) })),
  });
}
