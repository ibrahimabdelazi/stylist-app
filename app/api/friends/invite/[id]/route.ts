// لينك الدعوة: لصاحب واحد، وبيقف بعد القبول أو بعد أسبوع
import { NextResponse } from "next/server";
import { newId, readDB, update } from "@/lib/db";
import { between, chatsOf, cleanName, createChat, findInvite, MAX_FRIENDS, nameOf } from "@/lib/friends";
import { DEMO_USER } from "@/lib/sample";
import { ctxOf, fail } from "@/lib/server";
import { getProfile, getUserId, setUserId, updateProfile } from "@/lib/session";

type P = { params: Promise<{ id: string }> };
const gone = (req: Request) => fail(ctxOf(req), 404, { ar: "انتهت هذه الدعوة أو استعملها شخص آخر. اطلب من صديقك دعوة جديدة.", en: "This invite has expired or was already used. Ask your friend for a new one.", eg: "الدعوة دي انتهت أو اتستخدمت قبل كده. اطلب من صاحبك دعوة جديدة." });

export async function GET(req: Request, { params }: P) {
  const db = readDB(), invite = findInvite(db.invites, (await params).id), uid = await getUserId(false);
  if (!invite) return gone(req);
  return NextResponse.json({ from: nameOf(db.profiles, invite.from, ctxOf(req).lang), mine: invite.from === uid, name: uid && uid !== DEMO_USER ? getProfile(uid).name ?? "" : "" });
}

export async function POST(req: Request, { params }: P) {
  const { id } = await params, ctx = ctxOf(req), body = await req.json().catch(() => ({})), name = cleanName(body.name);
  if (!findInvite(readDB().invites, id)) return gone(req);
  if (!name) return fail(ctx, 400, { ar: "اكتب اسمك حتى يعرفك صديقك", en: "Enter your name so your friend knows it's you", eg: "اكتب اسمك عشان صاحبك يعرفك" });
  let uid = (await getUserId())!;
  if (uid === DEMO_USER) { uid = newId("user"); await setUserId(uid); } // زي أسئلة البداية: ياخد حساب لوحده
  const chat = update((db) => {
    const invite = findInvite(db.invites, id);
    if (!invite || invite.from === uid) return null;
    const old = between(db.chats, invite.from, uid);
    if (!old && [invite.from, uid].some((u) => chatsOf(db.chats, u).length >= MAX_FRIENDS)) return null;
    db.invites = db.invites.filter((i) => i !== invite);
    if (old) return old.id;
    const c = createChat(invite.from, uid, body.open === true);
    db.chats.push(c);
    return c.id;
  });
  if (!chat) return fail(ctx, 409, { ar: "لا يمكن قبول هذه الدعوة. إذا كانت دعوتك أنت فأرسلها إلى صديقك.", en: "This invite can't be accepted. If it's your own, send it to your friend.", eg: "مينفعش تقبل الدعوة دي. لو دي دعوتك إنت، ابعتها لصاحبك." });
  updateProfile(uid, { name });
  return NextResponse.json({ chat });
}
