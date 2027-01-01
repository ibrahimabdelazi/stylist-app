// تخزين بسيط في ملف JSON. كفاية للنسخة الأولى على سيرفر واحد وعملية واحدة، ويتغير لقاعدة بيانات حقيقية بعدين.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { Item, Shop, Gender } from "./types";
import type { Share } from "./share";
import type { ShopEvent } from "./stats";
import type { Chat, Invite } from "./friends";
import type { Daily, Plan } from "./daily";
import type { Photo } from "./photos";
import type { Vote } from "./taste";
import { rawSampleItems, sampleShop, DEMO_USER } from "./sample";

export type StyleId = "classic" | "casual" | "modest" | "evening";
export interface Profile {
  id: string; gender: Gender; createdAt: string;
  name?: string; // اللي بيظهر لأصحابه في الشات
  country?: string; // للي ناقص العملاء في كل بلد. من غيره يبقى مصر
  styles?: StyleId[]; // من أسئلة البداية
  avoid?: string[]; // ألوان مش بيحبها
  noShorts?: boolean;
  sizes?: { clothes?: string; shoes?: string };
}
export interface SavedOutfit { id: string; owner: string; occasion: string; itemIds: string[]; at: string }
export interface Wish { owner: string; itemId: string; at: string }
export interface Wear { owner: string; itemIds: string[]; date: string } // YYYY-MM-DD بتوقيت العميل
export type AiKind = "classify" | "outfits" | "scan";
/** كل طلب ذكاء اصطناعي. uid وmodel وok مش موجودين في السجلات القديمة. ok بـ false لحد ما الرد يوصل سليم. */
export interface UsageLog { id?: string; at: string; kind: AiKind; uid?: string; model?: string; ok?: boolean; error?: string; costUsd: number; inputTokens: number; outputTokens: number; ms: number }
export interface ShownOutfit { owner: string; itemIds: string[] } // آخر أطقم اتعرضت، عشان الدولاب الكبير كله ياخد دوره
export interface ShopKey { key: string; shopId: string } // منفصل عن بيانات المحل، عشان ميطلعش معاها في أي رد
export interface DB { items: Item[]; shops: Shop[]; profiles: Profile[]; usage: UsageLog[]; shown: ShownOutfit[]; votes: Vote[]; daily: Daily[]; plans: Plan[]; photos: Photo[]; shares: Share[]; saved: SavedOutfit[]; wishes: Wish[]; wears: Wear[]; events: ShopEvent[]; chats: Chat[]; invites: Invite[]; shopKeys: ShopKey[] }

// على Vercel الملفات الوحيدة اللي ينفع نكتب فيها في /tmp، وبتتمسح مع كل تشغيل جديد (مناسب للمعاينة بس)
export const DATA_DIR = process.env.DATA_DIR || (process.env.VERCEL ? "/tmp/stylist-data" : path.join(process.cwd(), "data"));
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const DB_FILE = () => path.join(DATA_DIR, "db.json");

const empty = (): DB => ({ items: [], shops: [], profiles: [], usage: [], shown: [], votes: [], daily: [], plans: [], photos: [], shares: [], saved: [], wishes: [], wears: [], events: [], chats: [], invites: [], shopKeys: [] });

// أول مرة: نبدأ بالدولاب والمحل التجريبيين عشان المعاينة تبقى فيها حاجة تتشاف
export const initial = (): DB => ({ items: rawSampleItems(), shops: [sampleShop()], profiles: [{ id: DEMO_USER, gender: "men", createdAt: new Date().toISOString() }], usage: [], shown: [], votes: [], daily: [], plans: [], photos: [], shares: [], saved: [], wishes: [], wears: [], events: [], chats: [], invites: [], shopKeys: [] });

export function readDB(): DB {
  if (!fs.existsSync(DB_FILE())) return process.env.STYLIST_NO_SAMPLE ? empty() : initial();
  // لو الملف بايظ بنقف بخطأ. لو رجّعنا قاعدة فاضية، أول حفظ بعدها هيمسح بيانات كل الناس
  return { ...empty(), ...JSON.parse(fs.readFileSync(DB_FILE(), "utf8")) };
}

let peeked: { key: string; db: DB } | null = null;
/** للقراءة بس، من غير أي تعديل على اللي بيرجع. بيقرا الملف تاني لما يتغير بس، عشان الصور بتتطلب كتير مع بعض. */
export function peekDB(): DB {
  const f = fs.statSync(DB_FILE(), { throwIfNoEntry: false });
  if (!f) return readDB();
  const key = `${f.ino}:${f.mtimeMs}:${f.size}`;
  if (peeked?.key !== key) peeked = { key, db: readDB() };
  return peeked.db;
}

export function writeDB(db: DB) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_FILE() + "." + process.pid + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), { flush: true }); // على الديسك فعلًا قبل ما ياخد مكان القديم
  fs.renameSync(tmp, DB_FILE());
}

export function update<T>(fn: (db: DB) => T): T {
  const db = readDB();
  const r = fn(db);
  writeDB(db);
  return r;
}

export const newId = (prefix: string) => `${prefix}_${crypto.randomBytes(6).toString("hex")}`;

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/svg+xml": "svg" };

export function saveImage(buf: Buffer, mime: string): string {
  const ext = EXT[mime];
  if (!ext) throw new Error("نوع الصورة مش مدعوم");
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const name = `${crypto.randomBytes(8).toString("hex")}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  return name;
}

export function imagePath(name: string): string | null {
  if (!/^[a-z0-9_-]+\.(jpg|png|webp|gif|svg)$/i.test(name)) return null;
  const p = path.join(UPLOAD_DIR, name);
  return fs.existsSync(p) ? p : null;
}
