// "أشتريها ولا لأ؟": القطعة مبتدخلش الدولاب، بنقارنها بيه بس
import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { getProfile, getUserId } from "@/lib/session";
import { allowed } from "@/lib/store";
import { parseItemFields } from "@/lib/validate";
import { evaluatePurchase, MIN_WARDROBE } from "@/lib/purchase";

export async function POST(req: Request) {
  const fields = parseItemFields(await req.json().catch(() => ({})));
  if (typeof fields === "string") return NextResponse.json({ error: fields }, { status: 400 });
  const uid = (await getUserId())!, db = readDB(), profile = getProfile(uid);
  const wardrobe = db.items.filter((i) => i.source === "wardrobe" && i.owner === uid);
  if (wardrobe.length < MIN_WARDROBE) return NextResponse.json({ error: `ضيف ${MIN_WARDROBE} قطع على الأقل لدولابك الأول، عشان نقارن القطعة بيها.` }, { status: 409 });
  const r = evaluatePurchase(fields, uid, wardrobe, db.items.filter((i) => i.source === "shop" && allowed(i, profile)), profile.gender);
  const shops = new Map(db.shops.map((s) => [s.id, s.name]));
  return NextResponse.json({ ...r, alternatives: r.alternatives.map((a) => ({ ...a, shopName: shops.get(a.item.shop!.shopId) })) });
}
