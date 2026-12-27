// صفحة المنتج، وعدّ اللي فتحوا مكان الشراء
import { NextResponse } from "next/server";
import { readDB, update } from "@/lib/db";
import { dayOf } from "@/lib/days";
import { coveredOccasions, pieceValue } from "@/lib/purchase";
import { wardrobeOf, withShop } from "@/lib/server";
import { getDeviceId, getProfile, getUserId } from "@/lib/session";
import { addEvents } from "@/lib/stats";
import { mySize } from "@/lib/store";

const find = (id: string) => readDB().items.find((i) => i.id === id && i.source === "shop");

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const item = find((await params).id);
  if (!item) return NextResponse.json({ error: "المنتج ده مش موجود" }, { status: 404 });
  const uid = (await getUserId())!, db = readDB(), profile = getProfile(uid), wardrobe = wardrobeOf(db, uid);
  const v = pieceValue(item, wardrobe, coveredOccasions(wardrobe, profile.gender));
  return NextResponse.json({
    item: withShop(db, item), phone: db.shops.find((s) => s.id === item.shop!.shopId)?.phone ?? null,
    count: v.count, unlocks: v.unlocks.map((o) => o.name), looks: v.best.slice(0, 4).map((b) => ({ occasion: b.occ.name, items: b.parts })),
    wished: db.wishes.some((w) => w.owner === uid && w.itemId === item.id), mySize: mySize(item, profile.sizes),
  });
}

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const item = find((await params).id);
  if (!item) return NextResponse.json({ error: "المنتج ده مش موجود" }, { status: 404 });
  const who = await getDeviceId();
  update((db) => { db.events = addEvents(db.events, "opened", [item.id], who, dayOf()); });
  return NextResponse.json({ ok: true });
}
