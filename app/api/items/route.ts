// قطع الدولاب (للمستخدم) ومنتجات المحل (لصاحب المحل)
import { NextResponse } from "next/server";
import { readDB, update, newId } from "@/lib/db";
import { getUserId, getShopId, memoryUser } from "@/lib/session";
import { parseItemFields } from "@/lib/validate";
import { dayOf } from "@/lib/days";
import { canUsePhoto } from "@/lib/photos";
import { isIdle } from "@/lib/today";
import { parseNumber } from "@/lib/countries";
import { DEMO_CLOSED, DEMO_SHOP, DEMO_SHOP_CLOSED, DEMO_USER } from "@/lib/sample";
import { ctxOf, fail, shopCurrency, viewDB } from "@/lib/server";
import type { Item } from "@/lib/types";

export async function GET(req: Request) {
  const source = new URL(req.url).searchParams.get("source") === "shop" ? "shop" : "wardrobe";
  const owner = source === "shop" ? await getShopId() : await getUserId();
  if (!owner) return NextResponse.json({ items: [] });
  const ctx = ctxOf(req), db = viewDB(ctx, undefined, source === "shop" ? owner : undefined), items = db.items.filter((i) => i.source === source && i.owner === owner).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (source === "shop") return NextResponse.json({ items });
  const wears = db.wears.filter((w) => w.owner === owner), today = dayOf(new Date(), ctx.tz);
  return NextResponse.json({ demo: owner === DEMO_USER, items: items.map((i) => ({ ...i, idle: isIdle(i, wears, today) })) });
}

export async function POST(req: Request) {
  const ctx = ctxOf(req), body = await req.json().catch(() => ({}));
  const fields = parseItemFields(body, ctx.lang);
  if (typeof fields === "string") return fail(ctx, 400, fields);
  if (!canUsePhoto(readDB(), fields.image, await memoryUser())) return fail(ctx, 400, { ar: "لم نجد الصورة. ارفعها من جديد.", en: "We couldn't find the photo. Upload it again.", eg: "ملقيناش الصورة. ارفعها تاني." });
  const source = body.source === "shop" ? "shop" : "wardrobe";
  let item: Item;
  if (source === "shop") {
    const sid = await getShopId();
    if (!sid) return fail(ctx, 401, { ar: "سجّل المحل أولًا", en: "Register the shop first", eg: "سجّل المحل الأول" });
    if (sid === DEMO_SHOP) return fail(ctx, 403, DEMO_SHOP_CLOSED);
    const shop = readDB().shops.find((s) => s.id === sid)!;
    const price = parseNumber(body.price);
    const sizes = String(body.sizes ?? "").split(/[,،]/).map((s) => s.trim()).filter(Boolean);
    const link = String(body.link ?? "").trim() || shop.link;
    const address = String(body.address ?? "").trim() || shop.address;
    if (!(price > 0)) return fail(ctx, 400, { ar: "اكتب السعر", en: "Enter the price" });
    if (!sizes.length) return fail(ctx, 400, { ar: "اكتب المقاسات", en: "Enter the sizes" });
    if (!link && !address) return fail(ctx, 400, { ar: "أضف رابطًا للشراء أو عنوان المحل", en: "Add an online link or the shop address", eg: "ضيف رابط للشرا أو عنوان المحل" });
    if (link && !/^https?:\/\//.test(link)) return fail(ctx, 400, { ar: "يجب أن يبدأ الرابط بـ https://", en: "The link must start with https://", eg: "الرابط لازم يبدأ بـ https://" });
    item = { ...fields, id: newId("s"), owner: sid, source, createdAt: new Date().toISOString(), shop: { shopId: sid, price, currency: shopCurrency(shop, ctx), sizes, link, address } };
  } else {
    const uid = (await getUserId())!;
    if (uid === DEMO_USER) return fail(ctx, 403, DEMO_CLOSED);
    item = { ...fields, id: newId("w"), owner: uid, source, createdAt: new Date().toISOString() };
  }
  update((db) => db.items.push(item));
  return NextResponse.json({ item });
}
