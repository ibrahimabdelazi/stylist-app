import { NextResponse } from "next/server";
import { update, readDB } from "@/lib/db";
import { getUserId, getShopId } from "@/lib/session";
import { agoText, dayOf } from "@/lib/days";
import { OCCASIONS } from "@/lib/occasions";
import { fitsOccasion } from "@/lib/outfits";
import { pieceValue } from "@/lib/purchase";
import { wardrobeOf } from "@/lib/server";
import { lastWorn } from "@/lib/today";
import { parseItemFields } from "@/lib/validate";

async function ownerOf(id: string) {
  const it = readDB().items.find((i) => i.id === id);
  if (!it) return null;
  const me = it.source === "shop" ? await getShopId() : await getUserId(false);
  return me && me === it.owner ? it : null;
}

// تفاصيل قطعة من الدولاب: بتنفع لإيه، وبتتلبس مع إيه، وآخر مرة اتلبست
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const item = await ownerOf((await params).id);
  if (!item || item.source !== "wardrobe") return NextResponse.json({ error: "القطعة دي مش في دولابك" }, { status: 404 });
  const db = readDB(), worn = lastWorn(item.id, db.wears.filter((w) => w.owner === item.owner));
  const { best } = pieceValue(item, wardrobeOf(db, item.owner), new Set());
  return NextResponse.json({
    item, worn: worn && agoText(worn, dayOf()), fits: OCCASIONS.filter((o) => fitsOccasion(item, o)).map((o) => o.name),
    looks: best.slice(0, 4).map((b) => ({ occasion: b.occ.name, items: b.parts })),
  });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const it = await ownerOf(id);
  if (!it) return NextResponse.json({ error: "مش موجودة" }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const fields = parseItemFields({ ...it, ...body, image: it.image });
  if (typeof fields === "string") return NextResponse.json({ error: fields }, { status: 400 });
  const link = String(body.link ?? "").trim();
  if (it.shop && link && !/^https?:\/\//.test(link)) return NextResponse.json({ error: "اللينك لازم يبدأ بـ https://" }, { status: 400 });
  const updated = update((db) => {
    const x = db.items.find((i) => i.id === id)!;
    Object.assign(x, fields);
    if (x.shop) {
      if (body.price !== undefined && Number(body.price) > 0) x.shop.price = Number(body.price);
      if (body.sizes !== undefined) x.shop.sizes = String(body.sizes).split(/[,،]/).map((s: string) => s.trim()).filter(Boolean);
      if (body.link !== undefined) x.shop.link = link || undefined;
      if (body.address !== undefined) x.shop.address = String(body.address).trim() || undefined;
    }
    return x;
  });
  return NextResponse.json({ item: updated });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await ownerOf(id))) return NextResponse.json({ error: "مش موجودة" }, { status: 404 });
  update((db) => { db.items = db.items.filter((i) => i.id !== id); db.wishes = db.wishes.filter((w) => w.itemId !== id); });
  return NextResponse.json({ ok: true });
}
