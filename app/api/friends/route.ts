// أصحاب المستخدم، وعمل لينك دعوة لصاحب جديد
import { NextResponse } from "next/server";
import { readDB, update } from "@/lib/db";
import { chatsOf, cleanName, createInvite, inviteLive, MAX_FRIENDS, MAX_INVITES, nameOf, seatOf, unreadIn } from "@/lib/friends";
import { DEMO_USER } from "@/lib/sample";
import { ctxOf, fail } from "@/lib/server";
import { getProfile, getUserId, updateProfile } from "@/lib/session";

export async function GET(req: Request) {
  const ctx = ctxOf(req), uid = (await getUserId())!, db = readDB();
  // الدولاب التجريبي مشترك بين كل الزوار، فأي شات فيه كان هيبقى مكشوف للكل
  if (uid === DEMO_USER) return NextResponse.json({ demo: true, name: "", friends: [] });
  const friends = chatsOf(db.chats, uid).map((c) => {
    const s = seatOf(db.chats, c.id, uid)!, m = c.messages.at(-1);
    return { id: c.id, name: nameOf(db.profiles, s.friend.uid, ctx.lang), unread: unreadIn(s), theirOpen: s.friend.open, last: m ? { kind: m.kind, text: m.text?.slice(0, 80), mine: m.by === s.me, at: m.at } : null };
  });
  return NextResponse.json({ demo: false, name: getProfile(uid).name ?? "", friends: friends.sort((a, b) => (b.last?.at ?? "").localeCompare(a.last?.at ?? "")) });
}

export async function POST(req: Request) {
  const ctx = ctxOf(req), body = await req.json().catch(() => ({})), uid = (await getUserId())!, name = cleanName(body.name);
  if (uid === DEMO_USER) return fail(ctx, 403, { ar: "هذا دولاب تجريبي مشترك بين الجميع. أنشئ دولابك أولًا، ثم أضف أصدقاءك.", en: "This sample wardrobe is shared by everyone. Create your own first, then add friends.", eg: "ده دولاب تجريبي الكل بيشوفه. اعمل دولابك الأول، وبعدها ضيف أصحابك." });
  if (!name) return fail(ctx, 400, { ar: "اكتب اسمك حتى يعرفك صديقك", en: "Enter your name so your friend knows it's you", eg: "اكتب اسمك عشان صاحبك يعرفك" });
  updateProfile(uid, { name });
  const invite = update((db) => {
    db.invites = db.invites.filter((i) => inviteLive(i));
    if (chatsOf(db.chats, uid).length >= MAX_FRIENDS || db.invites.filter((i) => i.from === uid).length >= MAX_INVITES) return null;
    const i = createInvite(uid);
    db.invites.push(i);
    return i;
  });
  return invite ? NextResponse.json({ id: invite.id }) : fail(ctx, 409, { ar: "عندك دعوات كثيرة لم يستعملها أحد. أرسل واحدة منها أو انتظر حتى تنتهي.", en: "You have too many unused invites. Send one of those or wait for them to expire.", eg: "عندك دعوات كتير لسه محدش استخدمها. ابعت واحدة منهم أو استنى لما تنتهي." });
}
