// تسجيل المحل. الاشتراك مجاني لفترة محدودة.
import { NextResponse } from "next/server";
import { readDB, update, newId } from "@/lib/db";
import { getShopId, setShopId } from "@/lib/session";
import { DEMO_SHOP } from "@/lib/sample";
import { demand, shopStats } from "@/lib/stats";

const FREE_DAYS = Number(process.env.SHOP_FREE_DAYS || 90); // [تخمين] مدة الفترة المجانية

export async function GET() {
  const sid = await getShopId();
  if (!sid) return NextResponse.json({ shop: null });
  const db = readDB(), products = db.items.filter((i) => i.source === "shop" && i.owner === sid);
  return NextResponse.json({ shop: db.shops.find((s) => s.id === sid), stats: shopStats(products, db.events, db.wishes), demand: demand(db.items) });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (body.demo === true) { await setShopId(DEMO_SHOP); return NextResponse.json({ ok: true }); }
  const name = String(body.name ?? "").trim().slice(0, 80);
  const link = String(body.link ?? "").trim();
  const address = String(body.address ?? "").trim().slice(0, 200);
  const phone = String(body.phone ?? "").trim().slice(0, 20);
  if (!name) return NextResponse.json({ error: "اكتب اسم المحل" }, { status: 400 });
  if (!link && !address) return NextResponse.json({ error: "لازم لينك أونلاين أو عنوان" }, { status: 400 });
  if (link && !/^https?:\/\//.test(link)) return NextResponse.json({ error: "اللينك لازم يبدأ بـ https://" }, { status: 400 });
  const now = new Date();
  const shop = { id: newId("shop"), name, link: link || undefined, address: address || undefined, phone: phone || undefined,
    freeUntil: new Date(now.getTime() + FREE_DAYS * 864e5).toISOString().slice(0, 10), createdAt: now.toISOString() };
  update((db) => db.shops.push(shop));
  await setShopId(shop.id);
  return NextResponse.json({ shop });
}
