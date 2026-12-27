// التسوق: المنتجات متترتبة على قد دولاب العميل
import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { getOccasion } from "@/lib/occasions";
import { productsOf, wardrobeOf, withShop } from "@/lib/server";
import { getProfile, getUserId } from "@/lib/session";
import { mySize, storeFor } from "@/lib/store";

export async function GET() {
  const uid = (await getUserId())!, db = readDB(), profile = getProfile(uid);
  const wished = new Set(db.wishes.filter((w) => w.owner === uid).map((w) => w.itemId));
  const wardrobe = wardrobeOf(db, uid);
  return NextResponse.json({
    pieces: wardrobe.length,
    entries: storeFor(wardrobe, productsOf(db), profile).map((e) => ({
      ...e, item: withShop(db, e.item), unlocks: e.unlocks.map((id) => getOccasion(id)!.name), wished: wished.has(e.item.id), mySize: mySize(e.item, profile.sizes),
    })),
  });
}
