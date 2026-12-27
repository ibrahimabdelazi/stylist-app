// حفظ القطع اللي المستخدم أكدها من صورة واحدة. يا كلها يا ولا واحدة.
import { NextResponse } from "next/server";
import { saveImage, update, newId } from "@/lib/db";
import { getUserId } from "@/lib/session";
import { parseItemFields, type ItemFields } from "@/lib/validate";
import { readImage, type ImageType } from "@/lib/upload";
import { MAX_PIECES } from "@/lib/scan";
import { DEMO_CLOSED, DEMO_USER } from "@/lib/sample";
import type { Item } from "@/lib/types";

export async function POST(req: Request) {
  const owner = (await getUserId())!;
  if (owner === DEMO_USER) return NextResponse.json({ error: DEMO_CLOSED }, { status: 403 });
  const form = await req.formData();
  let list: unknown;
  try { list = JSON.parse(String(form.get("items"))); } catch { list = null; }
  if (!Array.isArray(list) || !list.length || list.length > MAX_PIECES) return NextResponse.json({ error: `اختار من قطعة لـ ${MAX_PIECES}` }, { status: 400 });

  const ready: Array<{ fields: ItemFields; buf: Buffer; mime: ImageType }> = [];
  for (const [i, raw] of list.entries()) {
    const fields = parseItemFields({ ...(raw as object), image: "pending.jpg" });
    if (typeof fields === "string") return NextResponse.json({ error: `القطعة ${i + 1}: ${fields}` }, { status: 400 });
    const img = await readImage(form.get(`image${i}`));
    if (typeof img === "string") return NextResponse.json({ error: `القطعة ${i + 1}: ${img}` }, { status: 400 });
    ready.push({ fields, ...img });
  }
  const createdAt = new Date().toISOString();
  const items: Item[] = ready.map((r) => ({ ...r.fields, image: saveImage(r.buf, r.mime), id: newId("w"), owner, source: "wardrobe", createdAt }));
  update((db) => db.items.push(...items));
  return NextResponse.json({ items });
}
