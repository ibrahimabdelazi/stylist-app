// مراجعة المحلات، لإدارة الموقع بس
import { NextResponse } from "next/server";
import { adminReady, isAdmin, signIn } from "@/lib/admin";
import { readDB, update } from "@/lib/db";
import { DEMO_SHOP } from "@/lib/sample";
import { ctxOf, fail } from "@/lib/server";
import { review, reviewList } from "@/lib/shops";

const view = () => NextResponse.json({ ready: true, ok: true, shops: reviewList(readDB()) }, { headers: { "cache-control": "no-store" } });

export async function GET() {
  return (await isAdmin()) ? view() : NextResponse.json({ ready: adminReady(), ok: false }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  const ctx = ctxOf(req), body = await req.json().catch(() => ({}));
  if (body.key !== undefined) return (await signIn(body.key)) ? view() : fail(ctx, 401, { ar: "كلمة السر غير صحيحة.", en: "That password isn't right.", eg: "كلمة السر مش صح." });
  if (!(await isAdmin())) return fail(ctx, 401, { ar: "سجّل الدخول أولًا.", en: "Sign in first.", eg: "سجّل دخول الأول." });
  const { shopId, status } = body, note = String(body.note ?? "").trim().slice(0, 200);
  if (status !== "approved" && status !== "rejected") return fail(ctx, 400, { ar: "اختر الموافقة أو الرفض.", en: "Choose approve or reject.", eg: "اختار موافقة أو رفض." });
  const found = update((db) => { const s = db.shops.find((x) => x.id === shopId && x.id !== DEMO_SHOP); if (s) review(s, status, note); return !!s; });
  return found ? view() : fail(ctx, 404, { ar: "هذا المحل غير موجود.", en: "That shop doesn't exist.", eg: "المحل ده مش موجود." });
}
