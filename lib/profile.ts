// التحقق من بيانات العميل اللي جاية من أسئلة البداية أو من صفحة ستايلي
import type { Profile, StyleId } from "./db";
import type { Gender } from "./types";
import { COLOR_FAMILIES } from "./colors";
import { isDay } from "./days";
import { isCountry } from "./countries";
import type { Text } from "./i18n";
import { isOccasion } from "./occasions";

export const STYLES: Record<StyleId, Text> = {
  classic: { ar: "كلاسيكي", en: "Classic", eg: "كلاسيك" }, casual: { ar: "كاجوال", en: "Casual" }, modest: { ar: "محتشم ومريح", en: "Modest and relaxed" }, evening: { ar: "سهرة", en: "Dressy", eg: "سواريه" },
};
export const CLOTHES_SIZES = ["S", "M", "L", "XL", "XXL"];
export const SHOE_SIZES = ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"];

/** بيرجّع الخانات الصح بس، وأي حاجة غلط بتتساب. */
export function parseProfile(b: Record<string, unknown>): Partial<Profile> {
  const p: Partial<Profile> = {}, list = (v: unknown) => (Array.isArray(v) ? v : []);
  if (["men", "women", "unisex"].includes(b.gender as string)) p.gender = b.gender as Gender;
  if (isCountry(b.country)) p.country = b.country;
  if (b.styles) p.styles = list(b.styles).filter((s): s is StyleId => typeof s === "string" && Object.hasOwn(STYLES, s)).slice(0, 2);
  if (b.avoid) p.avoid = COLOR_FAMILIES.filter((c) => list(b.avoid).includes(c));
  if (typeof b.noShorts === "boolean") p.noShorts = b.noShorts;
  if (b.sizes && typeof b.sizes === "object") {
    const { clothes, shoes } = b.sizes as Record<string, string>;
    p.sizes = { ...(CLOTHES_SIZES.includes(clothes) && { clothes }), ...(SHOE_SIZES.includes(shoes) && { shoes }) };
  }
  if (b.plan === null) p.plan = null;
  else if (b.plan) {
    const { occasion, date } = b.plan as Record<string, unknown>;
    if (isOccasion(occasion) && isDay(date)) p.plan = { occasion, date };
  }
  return p;
}
