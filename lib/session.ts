// تعريف المستخدم والمحل بكوكي بسيطة. مفيش تسجيل دخول في النسخة الأولى.
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { isAdmin } from "./admin";
import { DEMO_SHOP, DEMO_USER } from "./sample";
import { newId, peekDB, readDB, update } from "./db";
import type { Profile } from "./db";
import type { Who } from "./daily";
import type { Viewer } from "./photos";
import { dayOf } from "./days";
import type { Ctx } from "./i18n";
import type { Gender } from "./types";

const YEAR = 60 * 60 * 24 * 365;

export async function getUserId(create = true): Promise<string | null> {
  const jar = await cookies();
  let uid = jar.get("uid")?.value ?? null;
  if (!uid && create) {
    uid = newId("user");
    jar.set("uid", uid, { httpOnly: true, sameSite: "lax", maxAge: YEAR, path: "/" });
  }
  return uid;
}

export async function setUserId(uid: string) {
  (await cookies()).set("uid", uid, { httpOnly: true, sameSite: "lax", maxAge: YEAR, path: "/" });
}

export function getGender(uid: string): Gender {
  return readDB().profiles.find((p) => p.id === uid)?.gender ?? "unisex";
}

export const getProfile = (uid: string): Profile => readDB().profiles.find((p) => p.id === uid) ?? { id: uid, gender: "unisex", createdAt: "" };

export function updateProfile(uid: string, patch: Partial<Omit<Profile, "id" | "createdAt">>) {
  update((db) => {
    const p = db.profiles.find((x) => x.id === uid);
    if (p) Object.assign(p, patch);
    else db.profiles.push({ gender: "unisex", ...patch, id: uid, createdAt: new Date().toISOString() });
  });
}

export async function getShopId(): Promise<string | null> {
  const sid = (await cookies()).get("sid")?.value ?? null;
  const db = peekDB(), id = sid === DEMO_SHOP ? sid : db.shopKeys.find((k) => k.key === sid)?.shopId; // التجريبي مفتوح للكل
  return id && db.shops.some((s) => s.id === id) ? id : null;
}

/** رقم المحل بيظهر للعملاء مع كل منتج، فالكوكي بتشيل مفتاح سري بداله. */
export async function setShopId(shopId: string) {
  const key = shopId === DEMO_SHOP ? shopId : newId("key") + crypto.randomBytes(10).toString("hex");
  if (key !== shopId) update((db) => db.shopKeys.push({ key, shopId }));
  (await cookies()).set("sid", key, { httpOnly: true, sameSite: "lax", maxAge: YEAR, path: "/" });
}

/** صاحب الحد والذوق والمناسبات. الدولاب التجريبي مشترك بين كل الزوار، فكل جهاز فيه ليه حاجته لوحده. */
export async function memoryUser(uid?: string): Promise<string> {
  const id = uid ?? (await getUserId())!;
  return id === DEMO_USER ? getDeviceId() : id;
}

/** مين اللي بيطلب صورة. من غير ما نعمل كوكي جديدة. */
export async function viewer(): Promise<Viewer> {
  const uid = await getUserId(false);
  return { uid, who: uid === DEMO_USER ? (await cookies()).get("vid")?.value ?? null : uid, shop: await getShopId(), admin: await isAdmin() };
}

/** بعد مسح البيانات: المتصفح يبدأ من جديد. */
export async function forgetUser() {
  const jar = await cookies();
  jar.delete("uid"); jar.delete("vid");
}

export async function whoIs(ctx: Ctx): Promise<Who> {
  const uid = (await getUserId())!;
  return { uid, who: await memoryUser(uid), ctx, profile: getProfile(uid), today: dayOf(new Date(), ctx.tz) };
}

/** رقم عشوائي للجهاز، للتصويت بس. منفصل عن uid لأن كل اللي بيجربوا الدولاب التجريبي ليهم نفس الـ uid. */
export async function getDeviceId(): Promise<string> {
  const jar = await cookies();
  let vid = jar.get("vid")?.value;
  if (!vid) {
    vid = newId("dev");
    jar.set("vid", vid, { httpOnly: true, sameSite: "lax", maxAge: YEAR, path: "/" });
  }
  return vid;
}
