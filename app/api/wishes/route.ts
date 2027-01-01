// "نفسي فيها": منتجات المحلات اللي العميل حفظها
import { NextResponse } from "next/server";
import { update } from "@/lib/db";
import { ctxOf, fail, viewDB } from "@/lib/server";
import { getUserId } from "@/lib/session";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const uid = (await getUserId())!, itemId = String(body.itemId);
  if (!viewDB(ctxOf(req)).items.some((i) => i.id === itemId && i.source === "shop")) return fail(ctxOf(req), 404, { ar: "هذا المنتج غير موجود", en: "That product doesn't exist", eg: "المنتج ده مش موجود" });
  const on = body.on === true;
  update((db) => {
    db.wishes = db.wishes.filter((w) => w.owner !== uid || w.itemId !== itemId);
    if (on) db.wishes.push({ owner: uid, itemId, at: new Date().toISOString() });
  });
  return NextResponse.json({ wished: on });
}
