// صور العملاء: مين يقدر يفتحها، وإمتى بتتمسح. صورة الدولاب لصاحبها بس، وصورة منتج المحل للكل.
import fs from "node:fs";
import path from "node:path";
import { imagePath, newId, saveImage, update, UPLOAD_DIR, type DB } from "./db";
import { DEMO_USER } from "./sample";
import { shopLive } from "./shops";

/** صورة اترفعت ولسه ممكن متتحفظش كقطعة. owner هو memoryUser، عشان الدولاب التجريبي مشترك. */
export interface Photo { name: string; owner: string }
/** uid: صاحب الدولاب. who: نفسه، أو رقم الجهاز لو في الدولاب التجريبي. */
export interface Viewer { uid: string | null; who: string | null; shop?: string | null; admin?: boolean }

const DAY = 864e5, HOUR = 36e5;
let swept = 0;

/** صورة مرفوعة، مش من الصور الجاهزة. ده شكل الاسم اللي saveImage بتعمله. */
export const isPhoto = (name: string) => /^[0-9a-f]{16}\.(jpg|png|webp|gif|svg)$/.test(name);

/** بيحفظ صورة ويسجل صاحبها. وكل ساعة بالكتير بيمسح الصور اللي اترفعت ومحدش استخدمها. */
export function keepPhoto(buf: Buffer, mime: string, owner: string, now = Date.now()): string {
  const name = saveImage(buf, mime);
  const old = update((db) => {
    db.photos.push({ name, owner });
    if (now - swept < HOUR) return [];
    swept = now;
    return dropUnused(db, now);
  });
  erase(old);
  return name;
}

const inUse = (db: DB) => new Set([
  ...db.items.map((i) => i.image),
  ...db.shares.flatMap((s) => s.outfits.flat().map((p) => p.image)),
  ...db.chats.flatMap((c) => c.messages.flatMap((m) => (m.looks ?? []).flatMap((l) => l.parts.map((p) => p.image)))),
]);

/** الصور اللي عدى عليها يوم ومش في أي قطعة ولا تصويت ولا محادثة. */
export function dropUnused(db: DB, now = Date.now()): string[] {
  if (!fs.existsSync(UPLOAD_DIR)) return [];
  const used = inUse(db), all = fs.readdirSync(UPLOAD_DIR).filter(isPhoto);
  const old = all.filter((n) => !used.has(n) && now - (fs.statSync(path.join(UPLOAD_DIR, n), { throwIfNoEntry: false })?.mtimeMs ?? now) > DAY);
  const left = new Set(all.filter((n) => !old.includes(n)));
  db.photos = db.photos.filter((p) => left.has(p.name));
  return old;
}

/** بيتنده بعد حفظ البيانات، عشان لو الحفظ فشل الصورة متضيعش. */
export function erase(names: string[]) {
  for (const n of names) { const p = isPhoto(n) ? imagePath(n) : null; if (p) fs.rmSync(p, { force: true }); }
}

/** منتج المحل الظاهر للكل، وغير كده لصاحب القطعة أو اللي رفع الصورة. */
export function photoAccess(db: DB, name: string, { uid, who, shop, admin }: Viewer): "public" | "private" | null {
  const items = db.items.filter((i) => i.image === name);
  const products = items.filter((i) => i.source === "shop");
  if (products.some((i) => shopLive(db.shops.find((s) => s.id === i.owner)))) return "public";
  if (products.length && (admin || products.some((i) => i.owner === shop))) return "private"; // محل لسه متوافقش عليه
  return (uid && items.some((i) => i.owner === uid)) || (who && db.photos.some((p) => p.name === name && p.owner === who)) ? "private" : null;
}

/** قطعة جديدة بصورة مرفوعة: لازم اللي بيضيفها يكون هو اللي رفعها. */
export const canUsePhoto = (db: DB, name: string, who: string) => !isPhoto(name) || db.photos.some((p) => p.name === name && p.owner === who);

/** بيشيل صور اتمسحت قطعها من كل مكان، وبيرجّع الملفات اللي تتمسح. اللي لسه في قطعة تانية بيفضل. */
export function forgetPhotos(db: DB, names: string[]): string[] {
  const items = new Set(db.items.map((i) => i.image)), gone = new Set(names.filter((n) => isPhoto(n) && !items.has(n)));
  if (!gone.size) return [];
  db.photos = db.photos.filter((p) => !gone.has(p.name));
  for (const s of db.shares) s.outfits = s.outfits.map((o) => o.filter((p) => !gone.has(p.image)));
  for (const c of db.chats) {
    let changed = false;
    for (const m of c.messages) for (const l of m.looks ?? []) {
      const parts = l.parts.filter((p) => !gone.has(p.image));
      if (parts.length < l.parts.length) { l.parts = parts; changed = true; }
    }
    if (changed) c.rev++;
  }
  return [...gone];
}

/**
 * مسح كل بيانات عميل. المحل مش منها لأن ليه حساب لوحده.
 * أعداد الذكاء الاصطناعي والمحلات والتصويت بتفضل من غير رقم العميل، عشان الحد اليومي والنتايج ميتغيروش.
 */
export function deletePerson(uid: string, device: string | null) {
  const shared = uid === DEMO_USER; // الدولاب التجريبي بتاع كل الزوار، فبنمسح حاجات الجهاز بس
  const mine = new Set([device, shared ? null : uid].filter((x): x is string => !!x)), nobody = newId("gone");
  const others = <T extends { owner: string }>(list: T[]) => list.filter((x) => !mine.has(x.owner));
  erase(update((db) => {
    const photos = [...db.photos.filter((p) => mine.has(p.owner)).map((p) => p.name), ...db.items.filter((i) => i.source === "wardrobe" && mine.has(i.owner)).map((i) => i.image)];
    db.items = db.items.filter((i) => i.source !== "wardrobe" || !mine.has(i.owner));
    db.profiles = db.profiles.filter((p) => !mine.has(p.id));
    db.shown = others(db.shown); db.votes = others(db.votes); db.daily = others(db.daily); db.plans = others(db.plans);
    db.saved = others(db.saved); db.wishes = others(db.wishes); db.wears = others(db.wears); db.shares = others(db.shares);
    db.chats = db.chats.filter((c) => !c.members.some((m) => mine.has(m.uid)));
    db.invites = db.invites.filter((i) => !mine.has(i.from));
    for (const u of db.usage) if (u.uid && mine.has(u.uid)) u.uid = nobody;
    for (const e of db.events) if (mine.has(e.who)) e.who = nobody;
    for (const s of db.shares) for (const id of mine) if (id in s.votes) { s.votes[nobody] = s.votes[id]; delete s.votes[id]; }
    const files = forgetPhotos(db, photos);
    db.photos = others(db.photos);
    return files;
  }));
}
