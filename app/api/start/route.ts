// آخر خطوة في أسئلة البداية: بنحفظ الإجابات ونضيف القطع الأساسية اللي عنده
import { NextResponse } from "next/server";
import { newId, readDB, update } from "@/lib/db";
import { parseProfile } from "@/lib/profile";
import { DEMO_USER } from "@/lib/sample";
import { ctxOf, wardrobeOf } from "@/lib/server";
import { getUserId, setUserId, updateProfile } from "@/lib/session";
import { basicItems } from "@/lib/start";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  let uid = (await getUserId())!;
  // اللي كان بيجرب الدولاب التجريبي بياخد دولاب لوحده
  if (uid === DEMO_USER) { uid = newId("user"); await setUserId(uid); }
  const patch = parseProfile(body);
  if (Object.keys(patch).length) updateProfile(uid, patch);
  const have = new Set(wardrobeOf(readDB(), uid).map((i) => i.image));
  const items = basicItems(body.basics, uid, () => newId("w"), ctxOf(req)).filter((i) => !have.has(i.image));
  if (items.length) update((db) => db.items.push(...items));
  return NextResponse.json({ added: items.length });
}
