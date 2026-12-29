// التسوق: المنتجات متترتبة على قد دولاب العميل
import { NextResponse } from "next/server";
import { getOccasion } from "@/lib/occasions";
import { ctxOf, productsOf, viewDB, wardrobeOf, withShop } from "@/lib/server";
import { getProfile, getUserId } from "@/lib/session";
import { cheapLimit, mySize, storeFor } from "@/lib/store";

export async function GET(req: Request) {
  const ctx = ctxOf(req), uid = (await getUserId())!, db = viewDB(ctx), profile = getProfile(uid);
  const wished = new Set(db.wishes.filter((w) => w.owner === uid).map((w) => w.itemId));
  const wardrobe = wardrobeOf(db, uid);
  const entries = storeFor(wardrobe, productsOf(db, ctx), profile, ctx);
  return NextResponse.json({
    cheap: { price: cheapLimit(entries.map((e) => e.item.shop!.price)), currency: entries[0]?.item.shop!.currency }, pieces: wardrobe.length,
    entries: entries.map((e) => ({
      ...e, item: withShop(db, e.item), unlocks: e.unlocks.map((id) => getOccasion(id, 0, ctx)!.name), wished: wished.has(e.item.id), mySize: mySize(e.item, profile.sizes),
    })),
  });
}
