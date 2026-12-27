import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { describeStyle } from "@/lib/mystyle";
import { wardrobeOf } from "@/lib/server";
import { getProfile, getUserId, getDeviceId } from "@/lib/session";
import { isLive } from "@/lib/share";

export async function GET() {
  const uid = (await getUserId())!, db = readDB(), device = await getDeviceId();
  const share = db.shares.findLast((s) => s.owner === device && isLive(s));
  return NextResponse.json({
    style: describeStyle(wardrobeOf(db, uid)), profile: getProfile(uid),
    wishes: db.wishes.filter((w) => w.owner === uid && db.items.some((i) => i.id === w.itemId)).length, share: share ? share.id : null,
  });
}
