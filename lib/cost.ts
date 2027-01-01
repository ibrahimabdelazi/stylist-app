// حساب تكلفة طلبات الذكاء الاصطناعي (اختبار T8)
import type { AiKind } from "./db";

/** كل عملية ينفع يبقى ليها نموذج لوحدها: STYLIST_MODEL_CLASSIFY وSTYLIST_MODEL_SCAN وSTYLIST_MODEL_OUTFITS. */
export const modelFor = (kind: AiKind): string => process.env[`STYLIST_MODEL_${kind.toUpperCase()}`] || process.env.STYLIST_MODEL || "claude-opus-5-5";

// أسعار الدولار لكل مليون توكن (من جدول أسعار Anthropic، ديسمبر 2026)
const OPUS = { in: 4, out: 20 }, SONNET = { in: 2, out: 10 };
const PRICES: Record<string, { in: number; out: number }> = {
  "claude-opus-5-6": OPUS, "claude-opus-5-5": OPUS, "claude-opus-5": { in: 5, out: 25 }, "claude-opus-4-8": { in: 5, out: 25 },
  "claude-sonnet-5-6": SONNET, "claude-sonnet-5-5": SONNET, "claude-sonnet-5": SONNET,
  "claude-haiku-5-5": { in: 0.1, out: 0.5 },
};
const UNKNOWN = { in: 10, out: 50 }; // نموذج مش في الجدول: بنحسبه بأغلى سعر عشان الحد اليومي ميتخطاش

export const USD_TO_EGP = Number(process.env.USD_TO_EGP || 50); // [تخمين] يتظبط على السعر الفعلي
export const COST_TARGET_EGP = 1; // هدف الكارت: الاقتراح الواحد أقل من جنيه

export function costUsd(model: string, inputTokens: number, outputTokens: number): number {
  const p = PRICES[model] ?? UNKNOWN;
  return (inputTokens * p.in + outputTokens * p.out) / 1_000_000;
}

export const toEgp = (usd: number) => usd * USD_TO_EGP;
