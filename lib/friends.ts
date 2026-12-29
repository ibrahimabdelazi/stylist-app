// الأصحاب والشات: محادثة لكل اتنين، فيها كلام وأطقم وترشيحات بالأيام.
// رقم المستخدم (uid) هو نفسه مفتاح حسابه، فعمره ما يطلع لصاحبه: كل حاجة بتتنده برقم المحادثة.
import crypto from "node:crypto";
import type { Profile } from "./db";
import type { Category, Item } from "./types";
import { DEFAULT_CTX, tr, type Ctx, type Lang } from "./i18n";
import { dayOf, daysBetween, whenText } from "./days";
import { getOccasion } from "./occasions";
import { localizeItem } from "./sample";

export const INVITE_DAYS = 7, MAX_FRIENDS = 100, MAX_INVITES = 20, MAX_TEXT = 1000, PLAN_DAYS = 7;
const MAX_MESSAGES = 300; // الأقدم بيتمسح

export interface Invite { id: string; from: string; expiresAt: string }
export interface Member { uid: string; open: boolean; seen: number } // open: سمح لصاحبه ينسقله من دولابه
export interface LookPart { id: string; name: string; image: string; category: Category; shop?: boolean } // نسخة وقت الإرسال
export interface Look { occasion: string; parts: LookPart[]; day?: string; answer?: "yes" | "no" }
export interface Message { n: number; by: 0 | 1; at: string; kind: "text" | "outfits" | "plan" | "ask"; text?: string; looks?: Look[]; pick?: number }
export interface Chat { id: string; members: [Member, Member]; messages: Message[]; last: number; rev: number } // last: رقم آخر رسالة، rev: بيزيد مع أي تغيير

export interface PieceView { id: string; category: Category; name: string; src: string; framed: boolean; price?: number; currency?: string; shop?: boolean }
export interface LookView { title: string; pieces: PieceView[]; day?: string; past?: boolean; answer?: "yes" | "no" }
export interface MessageView { n: number; mine: boolean; at: string; kind: Message["kind"]; text?: string; looks?: LookView[]; pick?: number }
export interface ChatView { id: string; name: string; rev: number; myOpen: boolean; theirOpen: boolean; messages: MessageView[] }

const secret = () => crypto.randomBytes(12).toString("hex");
export const cleanName = (x: unknown) => (typeof x === "string" ? x.replace(/\s+/g, " ").trim().slice(0, 30) : "");
export const nameOf = (profiles: Profile[], uid: string, lang: Lang) => profiles.find((p) => p.id === uid)?.name || tr(lang)("صديقك", "Your friend", "صاحبك");

export const createInvite = (from: string, now = Date.now()): Invite => ({ id: secret(), from, expiresAt: new Date(now + INVITE_DAYS * 864e5).toISOString() });
export const inviteLive = (i: Invite, now = Date.now()) => Date.parse(i.expiresAt) > now;
export const findInvite = (list: Invite[], id: string, now = Date.now()) => list.find((i) => i.id === id && inviteLive(i, now));

export const createChat = (a: string, b: string, bOpen: boolean): Chat => ({ id: secret(), members: [{ uid: a, open: false, seen: 0 }, { uid: b, open: bOpen, seen: 0 }], messages: [], last: 0, rev: 1 });
export const chatsOf = (chats: Chat[], uid: string) => chats.filter((c) => c.members.some((m) => m.uid === uid));
export const between = (chats: Chat[], a: string, b: string) => chatsOf(chats, a).find((c) => c.members.some((m) => m.uid === b));

export interface Seat { chat: Chat; me: 0 | 1; mine: Member; friend: Member }
/** المحادثة من ناحية المستخدم، أو null لو مش طرف فيها. */
export function seatOf(chats: Chat[], id: string, uid: string | null): Seat | null {
  const chat = chats.find((c) => c.id === id), at = chat ? chat.members.findIndex((m) => m.uid === uid) : -1;
  if (!chat || at < 0) return null;
  const me = at as 0 | 1;
  return { chat, me, mine: chat.members[me], friend: chat.members[1 - me] };
}

export function addMessage({ chat, me, mine }: Seat, m: Pick<Message, "kind" | "text" | "looks">, now = new Date()) {
  chat.last++; chat.rev++;
  chat.messages = [...chat.messages, { ...m, n: chat.last, by: me, at: now.toISOString() }].slice(-MAX_MESSAGES);
  mine.seen = chat.last;
}
export const unreadIn = ({ chat, me, mine }: Seat) => chat.messages.filter((m) => m.by !== me && m.n > mine.seen).length;
export const unreadOf = (chats: Chat[], uid: string) => chatsOf(chats, uid).reduce((n, c) => n + unreadIn(seatOf(chats, c.id, uid)!), 0);

export const toLook = (parts: Item[], occasion: string, day?: string): Look =>
  ({ occasion, day, parts: parts.map((i) => ({ id: i.id, name: i.name, image: i.image, category: i.category, ...(i.source === "shop" && { shop: true }) })) });

/** رد صاحب الطقم المرشح على يوم معين، أو اختيار طقم من كذا طقم. الراسل مبيردش على نفسه. */
export function respond({ chat, me }: Seat, n: unknown, look: unknown, answer: unknown): boolean {
  const m = chat.messages.find((x) => x.n === n), l = typeof look === "number" ? m?.looks?.[look] : undefined;
  if (!m || !l || m.by === me) return false;
  if (m.kind === "plan" && (answer === "yes" || answer === "no")) l.answer = answer;
  else if (m.kind === "outfits" && m.looks!.length > 1 && answer === "pick") m.pick = look as number;
  else return false;
  chat.rev++;
  return true;
}

const framed = (image: string) => /\.jpe?g$/i.test(image); // زي toPiece: الصور الأصلية بإطار
export const pieceView = (i: Item, src: string): PieceView =>
  ({ id: i.id, category: i.category, name: i.name, src, framed: framed(i.image), price: i.shop?.price, currency: i.shop?.currency, ...(i.source === "shop" && { shop: true }) });

export function viewChat({ chat, me, mine, friend }: Seat, profiles: Profile[], ctx: Ctx = DEFAULT_CTX, now = new Date()): ChatView {
  const today = dayOf(now, ctx.tz), t = tr(ctx.lang);
  const title = (l: Look) => {
    const occ = getOccasion(l.occasion, 0, ctx)?.name ?? t("طقم", "Outfit");
    if (!l.day) return occ;
    const when = l.day < today ? l.day : whenText(l.day, today, ctx);
    return `${when.charAt(0).toUpperCase()}${when.slice(1)}${t("، ", ", ")}${occ}`;
  };
  return {
    id: chat.id, name: nameOf(profiles, friend.uid, ctx.lang), rev: chat.rev, myOpen: mine.open, theirOpen: friend.open,
    messages: chat.messages.map((m) => ({
      n: m.n, mine: m.by === me, at: m.at, kind: m.kind, text: m.text, pick: m.pick,
      looks: m.looks?.map((l, o) => ({
        title: title(l), day: l.day, past: !!l.day && l.day < today, answer: l.answer,
        pieces: l.parts.map((p, i) => ({ id: p.id, category: p.category, name: localizeItem({ name: p.name, image: p.image } as Item, ctx).name, src: `/api/friends/${chat.id}/img?m=${m.n}&o=${o}&i=${i}`, framed: framed(p.image), shop: p.shop })),
      })),
    })),
  };
}

/** يوم من النهارده لحد آخر أسبوع. يوم زيادة من كل ناحية عشان فرق التوقيت بين البلاد. */
export const inPlan = (day: string, today: string) => { const n = daysBetween(today, day); return n >= -1 && n <= PLAN_DAYS; };

/** آخر ترشيح وصل للمستخدم على اليوم ده ومرفضوش. */
export function pickFor(chats: Chat[], uid: string, day: string): { chat: string; from: string; n: number; look: number; parts: LookPart[]; answer?: "yes" | "no" } | null {
  return chatsOf(chats, uid).flatMap((c) => {
    const s = seatOf(chats, c.id, uid)!;
    return c.messages.filter((m) => m.kind === "plan" && m.by !== s.me).flatMap((m) =>
      m.looks!.flatMap((l, look) => (l.day === day && l.answer !== "no" ? [{ at: m.at, chat: c.id, from: s.friend.uid, n: m.n, look, parts: l.parts, answer: l.answer }] : [])));
  }).sort((a, b) => b.at.localeCompare(a.at))[0] ?? null;
}

/** طقم مختلف لكل يوم قد ما ينفع: بنختار اللي قطعه الأساسية اتكررت أقل في الأيام اللي قبله. */
export function spread(days: Item[][][]): number[] {
  const used = new Map<string, number>();
  return days.map((options) => {
    const main = (o: Item[]) => o.filter((p) => p.category !== "shoes" && p.category !== "accessory");
    const cost = (o: Item[]) => main(o).reduce((s, p) => s + (used.get(p.id) ?? 0) * (p.category === "bottom" ? 1 : 2), 0); // تكرار البنطلون أهون من القميص
    let best = 0;
    options.forEach((o, i) => { if (cost(o) < cost(options[best])) best = i; });
    if (options[best]) for (const p of main(options[best])) used.set(p.id, (used.get(p.id) ?? 0) + 1);
    return best;
  });
}
