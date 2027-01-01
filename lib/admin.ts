// دخول إدارة الموقع بكلمة سر من إعدادات السيرفر (STYLISTI_ADMIN_KEY). من غيرها الصفحة مقفولة.
import crypto from "node:crypto";
import { cookies } from "next/headers";

const MIN = 16, COOKIE = "admin", DAYS = 30;
const hash = (s: string) => crypto.createHash("sha256").update(`stylisti-admin:${s}`).digest("hex");
const same = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** كلمة قصيرة بتتعامل كأنها مش موجودة، لأن أي حد يقدر يجرب كلمات على الصفحة. */
function token(): string | null {
  const key = process.env.STYLISTI_ADMIN_KEY?.trim() ?? "";
  return key.length >= MIN ? hash(key) : null;
}
export const adminReady = () => token() !== null;

export async function isAdmin(): Promise<boolean> {
  const t = token(), c = (await cookies()).get(COOKIE)?.value;
  return !!t && !!c && same(c, hash(t));
}

export async function signIn(key: unknown): Promise<boolean> {
  const t = token();
  if (!t || typeof key !== "string" || !same(hash(key.trim()), t)) return false;
  // الكوكي بتشيل بصمة البصمة، مش الكلمة نفسها. تغيير الكلمة بيقفل كل الأجهزة
  (await cookies()).set(COOKIE, hash(t), { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: DAYS * 86400, path: "/" });
  return true;
}
