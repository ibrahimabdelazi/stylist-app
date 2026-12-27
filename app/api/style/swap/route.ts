// تغيير قطعة واحدة في الطقم. بيرجّع القطعة اللي بعدها، والباقي زي ما هو.
import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { getGender, getUserId } from "@/lib/session";
import { getOccasion } from "@/lib/occasions";
import { swapOptions, templateReason, validateOutfit } from "@/lib/outfits";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const occ = getOccasion(String(body.occasion)), ids: unknown = body.itemIds, pieceId = String(body.pieceId);
  if (!occ || !Array.isArray(ids) || ids.length > 6 || !ids.includes(pieceId)) return NextResponse.json({ error: "اختار قطعة من الطقم" }, { status: 400 });
  const uid = (await getUserId())!, db = readDB(), byId = new Map(db.items.map((i) => [i.id, i]));
  const itemIds = ids.map(String);
  const shopItemIds = itemIds.filter((id) => byId.get(id)?.source === "shop");
  if (validateOutfit({ itemIds, shopItemIds, score: 0, reason: "" }, byId, uid).length)
    return NextResponse.json({ error: "الطقم ده اتغير. اختار المناسبة من جديد." }, { status: 400 });

  const parts = itemIds.map((id) => byId.get(id)!);
  const wardrobe = db.items.filter((i) => i.source === "wardrobe" && i.owner === uid);
  const options = swapOptions(parts, pieceId, wardrobe, db.items.filter((i) => i.source === "shop"), occ, getGender(uid));
  const at = options.findIndex((i) => i.id === pieceId);
  const next = options[(at + 1) % options.length];
  const shopName = next.shop && db.shops.find((s) => s.id === next.shop!.shopId)?.name;
  return NextResponse.json({
    item: { ...next, shopName }, total: options.length,
    reason: templateReason(parts.map((p) => (p.id === pieceId ? next : p)), occ),
  });
}
