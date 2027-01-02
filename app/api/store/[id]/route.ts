// صفحة المنتج، وعدّ اللي فتحوا مكان الشراء
import { NextResponse } from "next/server";
import { update, type DB } from "@/lib/db";
import { dayOf } from "@/lib/days";
import { coveredOccasions, pieceValue } from "@/lib/purchase";
import { ctxOf, fail, viewDB, wardrobeOf, withShop } from "@/lib/server";
import { getDeviceId, getProfile, getUserId } from "@/lib/session";
import { addEvents } from "@/lib/stats";
import { mySize } from "@/lib/store";

const GONE = { ar: "هذا المنتج غير موجود", en: "That product doesn't exist", eg: "المنتج ده مش موجود" };
const find = (id: string, db: DB) => db.items.find((i) => i.id === id && i.source === "shop");

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = ctxOf(req), db = viewDB(ctx), item = find((await params).id, db);
  if (!item) return fail(ctx, 404, GONE);
  const uid = (await getUserId())!, profile = getProfile(uid), wardrobe = wardrobeOf(db, uid);
  const v = pieceValue(item, wardrobe, coveredOccasions(wardrobe, profile.gender, ctx), ctx);
  return NextResponse.json({
    item: withShop(db, item), phone: db.shops.find((s) => s.id === item.shop!.shopId)?.phone ?? null,
    count: v.count, unlocks: v.unlocks.map((o) => o.name), looks: v.best.slice(0, 4).map((b) => ({ occasion: b.occ.name, items: b.parts })),
    wished: db.wishes.some((w) => w.owner === uid && w.itemId === item.id), mySize: mySize(item, profile.sizes),
  });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const item = find((await params).id, viewDB(ctxOf(req)));
  if (!item) return fail(ctxOf(req), 404, GONE);
  const who = await getDeviceId();
  update((db) => { db.events = addEvents(db.events, "opened", [item.id], who, dayOf(new Date(), ctxOf(req).tz)); });
  return NextResponse.json({ ok: true });
}
