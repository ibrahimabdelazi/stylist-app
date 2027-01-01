// آخر خطوة في أسئلة البداية: بنحفظ الإجابات ونضيف القطع الأساسية اللي عنده
import { NextResponse } from "next/server";
import { newId, readDB, update } from "@/lib/db";
import { parseProfile } from "@/lib/profile";
import { DEMO_USER } from "@/lib/sample";
import { ctxOf, fail, wardrobeOf } from "@/lib/server";
import { getUserId, setUserId, updateProfile } from "@/lib/session";
import { basicItems, missingForOutfit, missingText } from "@/lib/start";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  let uid = (await getUserId())!;
  // اللي كان بيجرب الدولاب التجريبي بياخد دولاب لوحده
  const fresh = uid === DEMO_USER;
  if (fresh) uid = newId("user");
  const ctx = ctxOf(req), own = wardrobeOf(readDB(), uid), have = new Set(own.map((i) => i.image));
  const items = basicItems(body.basics, uid, () => newId("w"), ctx).filter((i) => !have.has(i.image));
  // من غير ولا قطعة مسموح: هيصوّر بنفسه. غير كده لازم يطلعله طقم كامل من دولابه
  const need = items.length ? missingForOutfit([...own, ...items].map((i) => i.category)) : [];
  if (need.length) return fail(ctx, 400, missingText(need, ctx.lang));
  if (fresh) await setUserId(uid);
  const patch = parseProfile(body);
  if (Object.keys(patch).length) updateProfile(uid, patch);
  if (items.length) update((db) => db.items.push(...items));
  return NextResponse.json({ added: items.length });
}
