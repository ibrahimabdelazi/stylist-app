// سجل الذكاء الاصطناعي والحد اليومي. الحد بالدولار، فلو النموذج أرخص العميل بياخد عدد أكبر لوحده.
import { newId, update, type AiKind, type DB, type UsageLog } from "./db";

const positive = (v: string | undefined, or: number) => (v && Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : or);
export const userDailyUsd = () => positive(process.env.STYLIST_AI_USER_DAILY_USD, 0.5);
export const siteDailyUsd = () => positive(process.env.STYLIST_AI_DAILY_USD, 5);

// بيتحجز قبل الطلب، وبعد الرد بيتبدّل بالتكلفة الفعلية. كده طلبات كتير في نفس اللحظة متعديش الحد
const RESERVE: Record<AiKind, number> = { classify: 0.02, outfits: 0.03, scan: 0.1 };
const KEEP_DAYS = 90;

export class AiLimitError extends Error {
  constructor(readonly scope: "user" | "site") { super(`AI daily limit: ${scope}`); }
}

const sum = (list: UsageLog[]) => list.reduce((s, u) => s + u.costUsd, 0);
/** تكلفة عميل واحد بالدولار، من تاريخ معين أو من أول السجل. */
export const costOfUser = (db: Pick<DB, "usage">, uid: string, since = "") => sum(db.usage.filter((u) => u.uid === uid && u.at >= since));

/** بيحجز مكان للطلب، أو بيرفضه لو الحد خلص. */
export function startUse(kind: AiKind, uid: string, model: string, now = new Date()): string {
  const id = newId("use"), at = now.toISOString(), day = at.slice(0, 10), cost = RESERVE[kind];
  const oldest = new Date(now.getTime() - KEEP_DAYS * 86_400_000).toISOString();
  const refused = update((db) => {
    db.usage = db.usage.filter((u) => u.at >= oldest);
    if (costOfUser(db, uid, day) + cost > userDailyUsd()) return "user";
    if (sum(db.usage.filter((u) => u.at >= day)) + cost > siteDailyUsd()) return "site";
    db.usage.push({ id, at, kind, uid, model, ok: false, error: "pending", costUsd: cost, inputTokens: 0, outputTokens: 0, ms: 0 });
    return null;
  });
  if (refused) throw new AiLimitError(refused);
  return id;
}

export function endUse(id: string, patch: Partial<UsageLog>) {
  update((db) => { const u = db.usage.find((x) => x.id === id); if (u) { delete u.error; Object.assign(u, patch); } });
}
