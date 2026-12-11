// المستخدم يختار مناسبة، ويرجعله 3 أطقم
import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { getUserId, getGender } from "@/lib/session";
import { getOccasion } from "@/lib/occasions";
import { suggest } from "@/lib/stylist";
import { aiEnabled, pickOutfits } from "@/lib/ai";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const occ = getOccasion(String(body.occasion));
  if (!occ) return NextResponse.json({ error: "اختار مناسبة" }, { status: 400 });
  const uid = (await getUserId())!;
  const db = readDB();
  const result = await suggest(uid, db.items, occ, getGender(uid), aiEnabled() ? pickOutfits : undefined);
  const byId = new Map(db.items.map((i) => [i.id, i]));
  const shops = new Map(db.shops.map((s) => [s.id, s]));
  return NextResponse.json({
    ...result,
    occasion: occ,
    outfits: result.outfits.map((o) => ({
      ...o,
      items: o.itemIds.map((id) => {
        const it = byId.get(id)!;
        return { ...it, shopName: it.shop ? shops.get(it.shop.shopId)?.name : undefined };
      }),
    })),
  });
}
