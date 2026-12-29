// "أشتريها ولا لأ؟": القطعة مبتدخلش الدولاب، بنقارنها بيه بس
import { NextResponse } from "next/server";
import { tr } from "@/lib/i18n";
import { ctxOf, fail, productsOf, viewDB, wardrobeOf } from "@/lib/server";
import { getProfile, getUserId } from "@/lib/session";
import { allowed } from "@/lib/store";
import { parseItemFields } from "@/lib/validate";
import { evaluatePurchase, MIN_WARDROBE } from "@/lib/purchase";

export async function POST(req: Request) {
  const ctx = ctxOf(req), fields = parseItemFields(await req.json().catch(() => ({})), ctx.lang);
  if (typeof fields === "string") return fail(ctx, 400, fields);
  const uid = (await getUserId())!, db = viewDB(ctx), profile = getProfile(uid);
  const wardrobe = wardrobeOf(db, uid);
  if (wardrobe.length < MIN_WARDROBE) return fail(ctx, 409, tr(ctx.lang)(`أضف ${MIN_WARDROBE} قطع على الأقل إلى دولابك أولًا لنقارن بها.`, `Add at least ${MIN_WARDROBE} pieces to your wardrobe first, so we have something to compare it with.`, `ضيف ${MIN_WARDROBE} قطع على الأقل لدولابك الأول، عشان نقدر نقارن.`));
  const r = evaluatePurchase(fields, uid, wardrobe, productsOf(db, ctx).filter((i) => allowed(i, profile)), profile.gender, ctx);
  const shops = new Map(db.shops.map((s) => [s.id, s.name]));
  return NextResponse.json({ ...r, alternatives: r.alternatives.map((a) => ({ ...a, shopName: shops.get(a.item.shop!.shopId) })) });
}
