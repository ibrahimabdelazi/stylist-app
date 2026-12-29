import { NextResponse } from "next/server";
import { parseProfile } from "@/lib/profile";
import { ctxOf, fail } from "@/lib/server";
import { getProfile, getUserId, updateProfile } from "@/lib/session";

export async function GET() {
  return NextResponse.json({ profile: getProfile((await getUserId())!) });
}

export async function POST(req: Request) {
  const patch = parseProfile(await req.json().catch(() => ({})));
  if (!Object.keys(patch).length) return fail(ctxOf(req), 400, { ar: "البيانات غير صحيحة", en: "Those details aren't valid", eg: "البيانات مش مظبوطة" });
  const uid = (await getUserId())!;
  updateProfile(uid, patch);
  return NextResponse.json({ profile: getProfile(uid) });
}
