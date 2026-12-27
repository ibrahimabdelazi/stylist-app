// "نفسي فيها": منتجات المحلات اللي العميل حفظها
import { NextResponse } from "next/server";
import { readDB, update } from "@/lib/db";
import { getUserId } from "@/lib/session";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const uid = (await getUserId())!, itemId = String(body.itemId);
  if (!readDB().items.some((i) => i.id === itemId && i.source === "shop")) return NextResponse.json({ error: "المنتج ده مش موجود" }, { status: 404 });
  const on = body.on === true;
  update((db) => {
    db.wishes = db.wishes.filter((w) => w.owner !== uid || w.itemId !== itemId);
    if (on) db.wishes.push({ owner: uid, itemId, at: new Date().toISOString() });
  });
  return NextResponse.json({ wished: on });
}
