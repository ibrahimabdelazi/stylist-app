import { NextResponse } from "next/server";
import { parseProfile } from "@/lib/profile";
import { getProfile, getUserId, updateProfile } from "@/lib/session";

export async function GET() {
  return NextResponse.json({ profile: getProfile((await getUserId())!) });
}

export async function POST(req: Request) {
  const patch = parseProfile(await req.json().catch(() => ({})));
  if (!Object.keys(patch).length) return NextResponse.json({ error: "البيانات مش صح" }, { status: 400 });
  const uid = (await getUserId())!;
  updateProfile(uid, patch);
  return NextResponse.json({ profile: getProfile(uid) });
}
