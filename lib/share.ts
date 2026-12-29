// رأي الصحاب: لينك فيه الأطقم بس، من غير الدولاب ولا صاحبه، وبينتهي لوحده
import crypto from "node:crypto";
import type { Category, Item } from "./types";
import { DEFAULT_CTX, tr, type Ctx, type Lang } from "./i18n";
import { getOccasion } from "./occasions";
import { localizeItem } from "./sample";

export const SHARE_HOURS = 48;
const MAX_VOTERS = 500;

export interface Share {
  id: string;
  owner: string; // رقم جهاز صاحب التصويت
  occasion: string; // رقم المناسبة، واسمها بيظهر بكلام كل زائر
  outfits: Array<Array<{ name: string; image: string; category: Category }>>; // نسخة وقت المشاركة
  votes: Record<string, number>; // رقم الجهاز -> رقم الطقم
  expiresAt: string;
}

export interface ShareView { occasion: string; outfits: Array<Array<{ name: string; category: Category }>>; mine: boolean; myVote: number | null; counts: number[] | null; expiresAt: string }

export function createShare(owner: string, occasion: string, outfits: Item[][], now = Date.now()): Share {
  return {
    id: crypto.randomBytes(12).toString("hex"), owner, occasion, votes: {},
    outfits: outfits.map((o) => o.map((i) => ({ name: i.name, image: i.image, category: i.category }))),
    expiresAt: new Date(now + SHARE_HOURS * 36e5).toISOString(),
  };
}

export const isLive = (s: Share, now = Date.now()) => Date.parse(s.expiresAt) > now;
export const findShare = (shares: Share[], id: string, now = Date.now()) => shares.find((s) => s.id === id && isLive(s, now));

/** صوت واحد لكل جهاز، وينفع يغيره. */
export function vote(s: Share, device: string, choice: unknown, lang: Lang = "ar"): string | null {
  const t = tr(lang);
  if (s.owner === device) return t("هذا التصويت لك. أرسل الرابط إلى أصدقائك.", "This is your own poll. Send the link to your friends.", "التصويت ده بتاعك. ابعت الرابط لأصحابك.");
  if (typeof choice !== "number" || !Number.isInteger(choice) || choice < 0 || choice >= s.outfits.length) return t("اختر طقمًا من الموجودين", "Pick one of the outfits", "اختار طقم من الموجودين");
  if (!(device in s.votes) && Object.keys(s.votes).length >= MAX_VOTERS) return t("وصل هذا التصويت إلى أقصى عدد", "This poll has reached its limit", "التصويت ده وصل لأقصى عدد");
  s.votes[device] = choice;
  return null;
}

export const occasionName = (id: string, ctx: Ctx) => getOccasion(id, 0, ctx)?.name ?? id;

/** اللي بيوصل للمتصفح: أسامي القطع وأنواعها بس. النتيجة تظهر لصاحب التصويت، أو بعد ما الواحد يصوّت عشان ميتأثرش بغيره. */
export function viewShare(s: Share, device: string, ctx: Ctx = DEFAULT_CTX): ShareView {
  const mine = s.owner === device, myVote = s.votes[device] ?? null;
  const counts = s.outfits.map((_, i) => Object.values(s.votes).filter((v) => v === i).length);
  return { occasion: occasionName(s.occasion, ctx), outfits: s.outfits.map((o) => o.map(({ name, image, category }) => ({ name: localizeItem({ name, image } as Item, ctx).name, category }))), mine, myVote, counts: mine || myVote !== null ? counts : null, expiresAt: s.expiresAt };
}
