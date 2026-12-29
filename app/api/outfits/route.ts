// أطقم العميل: حفظ، وإلغاء حفظ، و"هلبسه"
import { NextResponse } from "next/server";
import { newId, update } from "@/lib/db";
import { dayOf } from "@/lib/days";
import { getOccasion } from "@/lib/occasions";
import { tr } from "@/lib/i18n";
import { ctxOf, fail, outfitParts, viewDB, withShop } from "@/lib/server";
import { getUserId } from "@/lib/session";

const MAX_SAVED = 100;
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

export async function GET(req: Request) {
  const ctx = ctxOf(req), uid = (await getUserId())!, db = viewDB(ctx);
  // طقم فيه قطعة اتمسحت مبيظهرش
  const outfits = db.saved.filter((s) => s.owner === uid).reverse().flatMap((s) => {
    const parts = outfitParts(db, uid, s.itemIds);
    return parts ? [{ id: s.id, occasion: s.occasion, title: getOccasion(s.occasion, 0, ctx)?.name ?? tr(ctx.lang)("طقم", "Outfit"), itemIds: s.itemIds, items: parts.map((p) => withShop(db, p)) }] : [];
  });
  return NextResponse.json({ outfits });
}

export async function POST(req: Request) {
  const ctx = ctxOf(req), body = await req.json().catch(() => ({}));
  const uid = (await getUserId())!, parts = outfitParts(viewDB(ctx), uid, body.itemIds);
  if (!parts) return fail(ctx, 400, { ar: "في هذا الطقم قطعة لم تعد موجودة. اختر طقمًا آخر.", en: "A piece in this outfit no longer exists. Pick another outfit.", eg: "فيه قطعة في الطقم ده مبقتش موجودة. اختار طقم تاني." });
  const itemIds = parts.map((p) => p.id);
  if (body.action === "wear") {
    if (parts.some((p) => p.shop)) return fail(ctx, 409, { ar: "في هذا الطقم قطعة من محل ليست عندك بعد. احفظه، وإذا اشتريتها فأضفها إلى دولابك.", en: "This outfit includes a shop piece you don't own yet. Save it, and add the piece to your wardrobe once you buy it.", eg: "الطقم ده فيه قطعة من محل لسه مش عندك. احفظه، ولما تشتريها ضيفها لدولابك." });
    const date = dayOf(new Date(), ctx.tz);
    update((db) => { if (!db.wears.some((w) => w.owner === uid && w.date === date && same(w.itemIds, itemIds))) db.wears.push({ owner: uid, itemIds, date }); });
    return NextResponse.json({ ok: true });
  }
  if (body.action === "remove") {
    update((db) => { db.saved = db.saved.filter((s) => s.owner !== uid || !same(s.itemIds, itemIds)); });
    return NextResponse.json({ saved: false });
  }
  if (body.action !== "save") return fail(ctx, 400, { ar: "طلب غير معروف", en: "Unknown request", eg: "طلب مش معروف" });
  const occasion = getOccasion(String(body.occasion))?.id ?? "";
  const full = update((db) => {
    const mine = db.saved.filter((s) => s.owner === uid);
    if (mine.some((s) => same(s.itemIds, itemIds))) return false;
    if (mine.length >= MAX_SAVED) return true;
    db.saved.push({ id: newId("o"), owner: uid, occasion, itemIds, at: new Date().toISOString() });
    return false;
  });
  return full ? fail(ctx, 409, { ar: `وصلت إلى ${MAX_SAVED} طقم محفوظ. احذف بعضها أولًا.`, en: `You've reached ${MAX_SAVED} saved outfits. Remove some first.`, eg: `وصلت لـ ${MAX_SAVED} طقم محفوظ. احذف شوية منهم الأول.` }) : NextResponse.json({ saved: true });
}
