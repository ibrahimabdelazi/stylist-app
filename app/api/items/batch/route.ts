// حفظ القطع اللي المستخدم أكدها من صورة واحدة. يا كلها يا ولا واحدة.
import { NextResponse } from "next/server";
import { saveImage, update, newId } from "@/lib/db";
import { getUserId } from "@/lib/session";
import { parseItemFields, type ItemFields } from "@/lib/validate";
import { readImage, type ImageType } from "@/lib/upload";
import { MAX_PIECES } from "@/lib/scan";
import { tr } from "@/lib/i18n";
import { DEMO_CLOSED, DEMO_USER } from "@/lib/sample";
import { ctxOf, fail } from "@/lib/server";
import type { Item } from "@/lib/types";

export async function POST(req: Request) {
  const ctx = ctxOf(req), t = tr(ctx.lang), owner = (await getUserId())!;
  if (owner === DEMO_USER) return fail(ctx, 403, DEMO_CLOSED);
  const form = await req.formData();
  let list: unknown;
  try { list = JSON.parse(String(form.get("items"))); } catch { list = null; }
  if (!Array.isArray(list) || !list.length || list.length > MAX_PIECES) return fail(ctx, 400, t(`اختر من قطعة إلى ${MAX_PIECES}`, `Choose between 1 and ${MAX_PIECES} pieces`, `اختار من قطعة لـ ${MAX_PIECES}`));

  const ready: Array<{ fields: ItemFields; buf: Buffer; mime: ImageType }> = [];
  for (const [i, raw] of list.entries()) {
    const fields = parseItemFields({ ...(raw as object), image: "pending.jpg" }, ctx.lang);
    if (typeof fields === "string") return fail(ctx, 400, `${t("القطعة", "Piece")} ${i + 1}: ${fields}`);
    const img = await readImage(form.get(`image${i}`), ctx.lang);
    if (typeof img === "string") return fail(ctx, 400, `${t("القطعة", "Piece")} ${i + 1}: ${img}`);
    ready.push({ fields, ...img });
  }
  const createdAt = new Date().toISOString();
  const items: Item[] = ready.map((r) => ({ ...r.fields, image: saveImage(r.buf, r.mime), id: newId("w"), owner, source: "wardrobe", createdAt }));
  update((db) => db.items.push(...items));
  return NextResponse.json({ items });
}
