// قطع الدولاب (للمستخدم) ومنتجات المحل (لصاحب المحل)
import { NextResponse } from "next/server";
import { readDB, update, newId } from "@/lib/db";
import { getUserId, getShopId } from "@/lib/session";
import { parseItemFields } from "@/lib/validate";
import { dayOf } from "@/lib/days";
import { isIdle } from "@/lib/today";
import { DEMO_CLOSED, DEMO_USER } from "@/lib/sample";
import type { Item } from "@/lib/types";

export async function GET(req: Request) {
  const source = new URL(req.url).searchParams.get("source") === "shop" ? "shop" : "wardrobe";
  const owner = source === "shop" ? await getShopId() : await getUserId();
  if (!owner) return NextResponse.json({ items: [] });
  const items = readDB().items.filter((i) => i.source === source && i.owner === owner).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (source === "shop") return NextResponse.json({ items });
  const wears = readDB().wears.filter((w) => w.owner === owner), today = dayOf();
  return NextResponse.json({ demo: owner === DEMO_USER, items: items.map((i) => ({ ...i, idle: isIdle(i, wears, today) })) });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const fields = parseItemFields(body);
  if (typeof fields === "string") return NextResponse.json({ error: fields }, { status: 400 });
  const source = body.source === "shop" ? "shop" : "wardrobe";
  let item: Item;
  if (source === "shop") {
    const sid = await getShopId();
    if (!sid) return NextResponse.json({ error: "سجّل المحل الأول" }, { status: 401 });
    const shop = readDB().shops.find((s) => s.id === sid)!;
    const price = Number(body.price);
    const sizes = String(body.sizes ?? "").split(/[,،]/).map((s) => s.trim()).filter(Boolean);
    const link = String(body.link ?? "").trim() || shop.link;
    const address = String(body.address ?? "").trim() || shop.address;
    if (!(price > 0)) return NextResponse.json({ error: "اكتب السعر" }, { status: 400 });
    if (!sizes.length) return NextResponse.json({ error: "اكتب المقاسات" }, { status: 400 });
    if (!link && !address) return NextResponse.json({ error: "لازم لينك أونلاين أو عنوان المحل" }, { status: 400 });
    if (link && !/^https?:\/\//.test(link)) return NextResponse.json({ error: "اللينك لازم يبدأ بـ https://" }, { status: 400 });
    item = { ...fields, id: newId("s"), owner: sid, source, createdAt: new Date().toISOString(), shop: { shopId: sid, price, sizes, link, address } };
  } else {
    const uid = (await getUserId())!;
    if (uid === DEMO_USER) return NextResponse.json({ error: DEMO_CLOSED }, { status: 403 });
    item = { ...fields, id: newId("w"), owner: uid, source, createdAt: new Date().toISOString() };
  }
  update((db) => db.items.push(item));
  return NextResponse.json({ item });
}
