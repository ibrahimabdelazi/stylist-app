// تغيير قطعة واحدة في الطقم. بيرجّع القطعة اللي بعدها، والباقي زي ما هو.
import { NextResponse } from "next/server";
import { getOccasion } from "@/lib/occasions";
import { swapOptions, templateReason } from "@/lib/outfits";
import { ctxOf, fail, outfitParts, productsOf, viewDB, wardrobeOf, withShop } from "@/lib/server";
import { getProfile, getUserId } from "@/lib/session";
import { allowed } from "@/lib/store";

export async function POST(req: Request) {
  const ctx = ctxOf(req), body = await req.json().catch(() => ({}));
  const occ = getOccasion(String(body.occasion), body.detail, ctx), pieceId = String(body.pieceId);
  const uid = (await getUserId())!, db = viewDB(ctx), parts = outfitParts(db, uid, body.itemIds);
  if (!occ || !parts?.some((p) => p.id === pieceId)) return fail(ctx, 400, { ar: "تغيّر هذا الطقم. اختر المناسبة من جديد.", en: "This outfit has changed. Pick the occasion again.", eg: "الطقم ده اتغيّر. اختار المناسبة من جديد." });
  const profile = getProfile(uid);
  const options = swapOptions(parts, pieceId, wardrobeOf(db, uid), productsOf(db, ctx).filter((i) => allowed(i, profile)), occ, profile.gender);
  const next = options[(options.findIndex((i) => i.id === pieceId) + 1) % options.length];
  return NextResponse.json({ item: withShop(db, next), total: options.length, reason: templateReason(parts.map((p) => (p.id === pieceId ? next : p)), occ) });
}
