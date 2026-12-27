import { NextResponse } from "next/server";
import { getGender, getUserId, setUserId, updateProfile } from "@/lib/session";
import { DEMO_USER } from "@/lib/sample";
import { aiEnabled } from "@/lib/ai";
import type { Gender } from "@/lib/types";

export async function GET() {
  const uid = (await getUserId())!;
  return NextResponse.json({ uid, gender: getGender(uid), demo: uid === DEMO_USER, ai: aiEnabled() });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (body.demo === true) { await setUserId(DEMO_USER); return NextResponse.json({ ok: true }); }
  const uid = (await getUserId())!;
  if (["men", "women", "unisex"].includes(body.gender)) updateProfile(uid, { gender: body.gender as Gender });
  return NextResponse.json({ ok: true, gender: getGender(uid) });
}
