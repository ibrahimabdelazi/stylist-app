// حساب تكلفة طلبات الذكاء الاصطناعي (اختبار T8)
export const MODEL = process.env.STYLIST_MODEL || "claude-opus-5-5";

// أسعار الدولار لكل مليون توكن (من جدول أسعار Anthropic، ديسمبر 2026)
const PRICES: Record<string, { in: number; out: number }> = {
  "claude-opus-5-5": { in: 4, out: 20 },
  "claude-sonnet-5-5": { in: 2, out: 10 },
  "claude-haiku-5-5": { in: 0.1, out: 0.5 },
};

export const USD_TO_EGP = Number(process.env.USD_TO_EGP || 50); // [تخمين] يتظبط على السعر الفعلي
export const COST_TARGET_EGP = 1; // هدف الكارت: الاقتراح الواحد أقل من جنيه

export function costUsd(model: string, inputTokens: number, outputTokens: number): number {
  const p = PRICES[model] ?? PRICES["claude-opus-5-5"];
  return (inputTokens * p.in + outputTokens * p.out) / 1_000_000;
}

export const toEgp = (usd: number) => usd * USD_TO_EGP;
