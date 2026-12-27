// تغيير قطعة واحدة في الطقم. بيرجّع القطعة اللي بعدها، والباقي زي ما هو.
import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { getOccasion } from "@/lib/occasions";
import { swapOptions, templateReason } from "@/lib/outfits";
import { outfitParts, productsOf, wardrobeOf, withShop } from "@/lib/server";
import { getProfile, getUserId } from "@/lib/session";
import { allowed } from "@/lib/store";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const occ = getOccasion(String(body.occasion), body.detail), pieceId = String(body.pieceId);
  const uid = (await getUserId())!, db = readDB(), parts = outfitParts(db, uid, body.itemIds);
  if (!occ || !parts?.some((p) => p.id === pieceId)) return NextResponse.json({ error: "الطقم ده اتغير. اختار المناسبة من جديد." }, { status: 400 });
  const profile = getProfile(uid);
  const options = swapOptions(parts, pieceId, wardrobeOf(db, uid), productsOf(db).filter((i) => allowed(i, profile)), occ, profile.gender);
  const next = options[(options.findIndex((i) => i.id === pieceId) + 1) % options.length];
  return NextResponse.json({ item: withShop(db, next), total: options.length, reason: templateReason(parts.map((p) => (p.id === pieceId ? next : p)), occ) });
}
