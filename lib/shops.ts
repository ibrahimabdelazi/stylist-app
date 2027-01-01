// مراجعة المحلات: محل جديد ومنتجاته وصورها مبيظهروش للعملاء غير بعد موافقة إدارة الموقع
import type { DB } from "./db";
import { DEMO_SHOP } from "./sample";
import type { Shop, ShopStatus } from "./types";

const FREE_DAYS = Number(process.env.SHOP_FREE_DAYS || 90); // [تخمين] مدة الفترة المجانية
export const freeUntil = (from: Date) => new Date(from.getTime() + FREE_DAYS * 864e5).toISOString().slice(0, 10);

/** محل من غير حالة اتسجل قبل المراجعة، فبيستنى زي الجديد. */
export const statusOf = (s: Shop): ShopStatus => (s.id === DEMO_SHOP ? "approved" : s.status ?? "pending");
export const shopLive = (s: Shop | undefined) => !!s && statusOf(s) === "approved";

/** أول موافقة بتبدأ الفترة المجانية، عشان وقت الانتظار ميتحسبش على المحل. */
export function review(s: Shop, status: "approved" | "rejected", note: string, now = new Date()) {
  if (status === "approved" && !s.approvedAt) { s.approvedAt = now.toISOString(); s.freeUntil = freeUntil(now); }
  s.status = status;
  if (status === "rejected" && note) s.note = note; else delete s.note;
}

const ORDER: ShopStatus[] = ["pending", "approved", "rejected"];
/** كل المحلات الحقيقية للمراجعة، واللي مستني الأول. */
export const reviewList = (db: DB) => db.shops.filter((s) => s.id !== DEMO_SHOP)
  .map((s) => ({ ...s, status: statusOf(s), products: db.items.filter((i) => i.source === "shop" && i.owner === s.id) }))
  .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || b.createdAt.localeCompare(a.createdAt));
