import { NextResponse } from "next/server";
import { update, readDB, type DB } from "@/lib/db";
import { getProfile, getUserId, getShopId } from "@/lib/session";
import { agoText, dayOf } from "@/lib/days";
import { parseNumber } from "@/lib/countries";
import { occasionsFor } from "@/lib/occasions";
import { fitsOccasion } from "@/lib/outfits";
import { pieceValue } from "@/lib/purchase";
import { ctxOf, fail, shopCurrency, viewDB, wardrobeOf } from "@/lib/server";
import { erase, forgetPhotos } from "@/lib/photos";
import { DEMO_SHOP, DEMO_SHOP_CLOSED } from "@/lib/sample";
import { lastWorn } from "@/lib/today";
import { parseItemFields } from "@/lib/validate";

const GONE = { ar: "القطعة غير موجودة", en: "That piece doesn't exist", eg: "القطعة مش موجودة" }, HTTPS = { ar: "يجب أن يبدأ الرابط بـ https://", en: "The link must start with https://", eg: "الرابط لازم يبدأ بـ https://" };

async function ownerOf(id: string, db: DB = readDB()) {
  const it = db.items.find((i) => i.id === id);
  if (!it) return null;
  const me = it.source === "shop" ? await getShopId() : await getUserId(false);
  return me && me === it.owner ? it : null;
}

// تفاصيل قطعة من الدولاب: بتنفع لإيه، وبتتلبس مع إيه، وآخر مرة اتلبست
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = ctxOf(req), db = viewDB(ctx), item = await ownerOf((await params).id, db);
  if (!item || item.source !== "wardrobe") return fail(ctx, 404, { ar: "هذه القطعة ليست في دولابك", en: "That piece isn't in your wardrobe", eg: "القطعة دي مش في دولابك" });
  const worn = lastWorn(item.id, db.wears.filter((w) => w.owner === item.owner));
  const { best } = pieceValue(item, wardrobeOf(db, item.owner), new Set(), ctx, getProfile(item.owner).gender);
  return NextResponse.json({
    item, worn: worn && agoText(worn, dayOf(new Date(), ctx.tz), ctx.lang), fits: occasionsFor(ctx).filter((o) => fitsOccasion(item, o)).map((o) => o.name),
    looks: best.slice(0, 4).map((b) => ({ occasion: b.occ.name, items: b.parts })),
  });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, ctx = ctxOf(req);
  const it = await ownerOf(id);
  if (!it) return fail(ctx, 404, GONE);
  if (it.owner === DEMO_SHOP) return fail(ctx, 403, DEMO_SHOP_CLOSED);
  const body = await req.json().catch(() => ({}));
  const fields = parseItemFields({ ...it, ...body, image: it.image }, ctx.lang);
  if (typeof fields === "string") return fail(ctx, 400, fields);
  const link = String(body.link ?? "").trim();
  if (it.shop && link && !/^https?:\/\//.test(link)) return fail(ctx, 400, HTTPS);
  const updated = update((db) => {
    const x = db.items.find((i) => i.id === id)!;
    Object.assign(x, fields);
    if (x.shop) {
      const price = parseNumber(body.price), shop = db.shops.find((s) => s.id === x.shop!.shopId);
      // السعر المعروض للمنتج التجريبي محسوب لبلد الزائر، فالتعديل بيتحفظ بنفس العملة
      if (price > 0 && shop) { x.shop.price = price; x.shop.currency = shopCurrency(shop, ctx); }
      if (body.sizes !== undefined) x.shop.sizes = String(body.sizes).split(/[,،]/).map((s: string) => s.trim()).filter(Boolean);
      if (body.link !== undefined) x.shop.link = link || undefined;
      if (body.address !== undefined) x.shop.address = String(body.address).trim() || undefined;
    }
    return x;
  });
  return NextResponse.json({ item: updated });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const it = await ownerOf(id);
  if (!it) return fail(ctxOf(req), 404, GONE);
  if (it.owner === DEMO_SHOP) return fail(ctxOf(req), 403, DEMO_SHOP_CLOSED);
  erase(update((db) => {
    db.items = db.items.filter((i) => i.id !== id);
    db.wishes = db.wishes.filter((w) => w.itemId !== id);
    return forgetPhotos(db, [it.image]);
  }));
  return NextResponse.json({ ok: true });
}
