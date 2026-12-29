import { NextResponse } from "next/server";
import { describeStyle } from "@/lib/mystyle";
import { unreadOf } from "@/lib/friends";
import { ctxOf, viewDB, wardrobeOf } from "@/lib/server";
import { getProfile, getUserId, getDeviceId } from "@/lib/session";
import { isLive } from "@/lib/share";

export async function GET(req: Request) {
  const ctx = ctxOf(req), uid = (await getUserId())!, db = viewDB(ctx), device = await getDeviceId();
  const share = db.shares.findLast((s) => s.owner === device && isLive(s));
  return NextResponse.json({
    style: describeStyle(wardrobeOf(db, uid), ctx.lang), profile: getProfile(uid),
    wishes: db.wishes.filter((w) => w.owner === uid && db.items.some((i) => i.id === w.itemId)).length, share: share ? share.id : null, unread: unreadOf(db.chats, uid),
  });
}
