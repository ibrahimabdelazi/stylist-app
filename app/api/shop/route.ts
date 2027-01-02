// تسجيل المحل. الاشتراك مجاني لفترة محدودة.
import { NextResponse } from "next/server";
import { update, newId } from "@/lib/db";
import { getShopId, setShopId } from "@/lib/session";
import { DEMO_SHOP } from "@/lib/sample";
import { isCountry } from "@/lib/countries";
import { DEFAULT_CTX } from "@/lib/i18n";
import { ctxOf, fail, shopCountry, shopCurrency, viewDB } from "@/lib/server";
import { freeUntil } from "@/lib/shops";
import { demand, shopStats } from "@/lib/stats";

export async function GET(req: Request) {
  const sid = await getShopId();
  if (!sid) return NextResponse.json({ shop: null });
  const ctx = ctxOf(req), db = viewDB(ctx, undefined, sid), products = db.items.filter((i) => i.source === "shop" && i.owner === sid);
  const shop = db.shops.find((s) => s.id === sid)!, country = shopCountry(shop) ?? ctx.country, at = new Map(db.profiles.map((p) => [p.id, p.country]));
  const local = (owner: string) => (at.get(owner) ?? DEFAULT_CTX.country) === country;
  return NextResponse.json({ shop, currency: shopCurrency(shop, ctx), stats: shopStats(products, db.events, db.wishes), demand: demand(db.items, ctx.lang, local) });
}

export async function POST(req: Request) {
  const ctx = ctxOf(req), body = await req.json().catch(() => ({}));
  if (body.demo === true) { await setShopId(DEMO_SHOP); return NextResponse.json({ ok: true }); }
  const name = String(body.name ?? "").trim().slice(0, 80);
  const link = String(body.link ?? "").trim();
  const address = String(body.address ?? "").trim().slice(0, 200);
  const phone = String(body.phone ?? "").trim().slice(0, 20);
  if (!name) return fail(ctx, 400, { ar: "اكتب اسم المحل", en: "Enter the shop name" });
  if (!link && !address) return fail(ctx, 400, { ar: "أضف رابط المتجر أو عنوان المحل", en: "Add an online link or an address", eg: "ضيف رابط المتجر أو عنوان المحل" });
  if (link && !/^https?:\/\//.test(link)) return fail(ctx, 400, { ar: "يجب أن يبدأ الرابط بـ https://", en: "The link must start with https://", eg: "الرابط لازم يبدأ بـ https://" });
  const now = new Date();
  const shop = { id: newId("shop"), name, country: isCountry(body.country) ? body.country : ctx.country, link: link || undefined, address: address || undefined, phone: phone || undefined,
    status: "pending" as const, freeUntil: freeUntil(now), createdAt: now.toISOString() };
  update((db) => db.shops.push(shop));
  await setShopId(shop.id);
  return NextResponse.json({ shop });
}
