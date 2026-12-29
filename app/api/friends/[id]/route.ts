// محادثة مع صاحب: قراءة، وإرسال كلام أو أطقم أو ترشيح بالأيام، ورد، وإلغاء الصداقة
import { NextResponse } from "next/server";
import { readDB, update } from "@/lib/db";
import { dayOf, isDay } from "@/lib/days";
import { addMessage, inPlan, MAX_TEXT, PLAN_DAYS, respond, seatOf, toLook, viewChat, type Look, type Message, type Seat } from "@/lib/friends";
import { isOccasion } from "@/lib/occasions";
import { ctxOf, fail, friendCtx, outfitParts, viewDB } from "@/lib/server";
import { getProfile, getUserId } from "@/lib/session";
import { tr, type Ctx, type Text } from "@/lib/i18n";

type P = { params: Promise<{ id: string }> };
const GONE: Text = { ar: "هذه المحادثة غير موجودة.", en: "This chat isn't here.", eg: "المحادثة دي مش موجودة." };
const CHANGED: Text = { ar: "تغيّر أحد الأطقم. اختر الأطقم من جديد.", en: "One of the outfits has changed. Pick the outfits again.", eg: "فيه طقم اتغيّر. اختار الأطقم من جديد." };
const CLOSED: Text = { ar: "لم يسمح لك صديقك بالتنسيق من دولابه بعد.", en: "Your friend hasn't let you style from their wardrobe yet.", eg: "لسه صاحبك ماسمحش إنك تنسّق من دولابه." };

export async function GET(req: Request, { params }: P) {
  const ctx = ctxOf(req), uid = await getUserId(false), { id } = await params, db = readDB(), s = seatOf(db.chats, id, uid);
  if (!s) return fail(ctx, 404, GONE);
  if (s.mine.seen < s.chat.last) update((d) => { const x = seatOf(d.chats, id, uid); if (x) x.mine.seen = x.chat.last; });
  if (Number(new URL(req.url).searchParams.get("rev")) === s.chat.rev) return NextResponse.json({ same: true });
  return NextResponse.json(viewChat(s, db.profiles, ctx));
}

type Draft = Pick<Message, "kind" | "text" | "looks">;
function draft(body: Record<string, unknown>, uid: string, s: Seat, ctx: Ctx): Draft | Text {
  const text = typeof body.text === "string" ? body.text.trim() : "", looks = Array.isArray(body.looks) ? body.looks : [];
  if (text.length > MAX_TEXT) return { ar: `الرسالة أطول من ${MAX_TEXT} حرف`, en: `The message is longer than ${MAX_TEXT} characters` };
  if (body.kind === "text") return text ? { kind: "text", text } : { ar: "اكتب رسالة أولًا", en: "Write a message first", eg: "اكتب رسالة الأول" };
  if (body.kind === "ask") return s.friend.open ? { ar: "صديقك سمح لك بالفعل", en: "Your friend already allowed this", eg: "صاحبك سمحلك فعلًا" } : { kind: "ask" };
  if (body.kind === "outfits" && looks.length >= 1 && looks.length <= 3) {
    const db = viewDB(ctx), out = looks.map((ids) => outfitParts(db, uid, ids)), occasion = isOccasion(body.occasion) ? body.occasion : "";
    return out.every((p) => p !== null) ? { kind: "outfits", text: text || undefined, looks: out.map((p) => toLook(p, occasion)) } : CHANGED;
  }
  if (body.kind === "plan" && looks.length >= 1 && looks.length <= PLAN_DAYS) {
    if (!s.friend.open) return CLOSED;
    const db = viewDB(friendCtx(ctx, getProfile(s.friend.uid))), today = dayOf(new Date(), ctx.tz), out: Look[] = [];
    for (const l of looks as Array<Record<string, unknown> | null>) {
      const parts = outfitParts(db, s.friend.uid, l?.itemIds);
      if (!parts || !isOccasion(l!.occasion) || !isDay(l!.day) || !inPlan(l!.day, today) || out.some((x) => x.day === l!.day)) return CHANGED;
      out.push(toLook(parts, l!.occasion, l!.day));
    }
    return { kind: "plan", text: text || undefined, looks: out.sort((a, b) => a.day!.localeCompare(b.day!)) };
  }
  return { ar: "طلب غير معروف", en: "Unknown request", eg: "طلب مش معروف" };
}

export async function POST(req: Request, { params }: P) {
  const ctx = ctxOf(req), body = await req.json().catch(() => ({})), uid = await getUserId(false), { id } = await params;
  return update((db) => {
    const s = seatOf(db.chats, id, uid);
    if (!s) return fail(ctx, 404, GONE);
    if (body.action === "open") { s.mine.open = body.open === true; s.chat.rev++; }
    else if (body.action === "respond") {
      if (!respond(s, body.n, body.look, body.answer)) return fail(ctx, 400, { ar: "لا يمكن الرد على هذا الطقم", en: "You can't respond to this outfit", eg: "مينفعش ترد على الطقم ده" });
    } else {
      const d = draft(body, uid!, s, ctx);
      if ("ar" in d) return fail(ctx, d === CLOSED ? 403 : 400, d);
      addMessage(s, d);
    }
    return NextResponse.json(viewChat(s, db.profiles, ctx));
  });
}

/** إلغاء الصداقة بيمسح المحادثة من عند الاتنين. */
export async function DELETE(req: Request, { params }: P) {
  const ctx = ctxOf(req), uid = await getUserId(false), { id } = await params;
  const ok = update((db) => { const s = seatOf(db.chats, id, uid); if (s) db.chats = db.chats.filter((c) => c !== s.chat); return !!s; });
  return ok ? NextResponse.json({ ok }) : NextResponse.json({ error: tr(ctx.lang)(GONE) }, { status: 404 });
}
