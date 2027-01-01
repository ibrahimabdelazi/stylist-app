// "عجبني" و"مش ذوقي" على طقم. رأي واحد لكل طقم، والجديد بيشيل القديم.
import { NextResponse } from "next/server";
import { update } from "@/lib/db";
import { isOccasion } from "@/lib/occasions";
import { ctxOf, fail, outfitParts, viewDB } from "@/lib/server";
import { getUserId, memoryUser } from "@/lib/session";
import { makeVote, MAX_VOTES, sameOutfit, WHYS, type Why } from "@/lib/taste";

export async function POST(req: Request) {
  const ctx = ctxOf(req), body = await req.json().catch(() => ({})), uid = (await getUserId())!, who = await memoryUser(uid);
  const parts = outfitParts(viewDB(ctx), uid, body.itemIds);
  if (!parts || !isOccasion(body.occasion) || ![true, false, null].includes(body.liked)) return fail(ctx, 400, { ar: "تغيّر هذا الطقم. اختر المناسبة من جديد.", en: "This outfit has changed. Pick the occasion again.", eg: "الطقم ده اتغيّر. اختار المناسبة من جديد." });
  const why: Why | undefined = body.liked === false && WHYS.includes(body.why) ? body.why : undefined;
  const color = why === "color" && parts.some((p) => p.color === body.color) ? (body.color as string) : undefined;
  const ids = parts.map((p) => p.id);
  update((db) => {
    const mine = db.votes.filter((v) => v.owner === who && !sameOutfit(v.itemIds, ids));
    if (body.liked !== null) mine.push(makeVote(who, parts, body.occasion, { liked: body.liked, ...(why && { why }), ...(color && { color }) }));
    db.votes = [...db.votes.filter((v) => v.owner !== who), ...mine.slice(-MAX_VOTES)];
  });
  return NextResponse.json({ liked: body.liked });
}
