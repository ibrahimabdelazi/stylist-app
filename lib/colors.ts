// عائلات الألوان وقواعد بسيطة للتنسيق. الاسم العربي هو المفتاح المحفوظ مع القطعة، والعرض بيمر على colorName.
import type { Lang } from "./i18n";

export const COLOR_FAMILIES = [
  "أبيض", "أسود", "رمادي", "كحلي", "بيج", "بني", "أزرق", "سماوي", "أخضر", "زيتي",
  "أحمر", "نبيتي", "وردي", "بنفسجي", "أصفر", "برتقالي", "ذهبي", "فضي", "متعدد",
] as const;

const EN: Record<string, string> = {
  "أبيض": "White", "أسود": "Black", "رمادي": "Gray", "كحلي": "Navy", "بيج": "Beige", "بني": "Brown", "أزرق": "Blue", "سماوي": "Light blue", "أخضر": "Green", "زيتي": "Olive",
  "أحمر": "Red", "نبيتي": "Burgundy", "وردي": "Pink", "بنفسجي": "Purple", "أصفر": "Yellow", "برتقالي": "Orange", "ذهبي": "Gold", "فضي": "Silver", "متعدد": "Multicolor",
};
// "نبيتي" و"متعدد" مش مفهومين في كل الدول
const AR: Record<string, string> = { "نبيتي": "عنابي", "متعدد": "متعدد الألوان" };
const EG: Record<string, string> = { "ذهبي": "دهبي", "متعدد": "متعدد الألوان" };
export const colorName = (c: string, lang: Lang) => ({ ar: AR, eg: EG, en: EN })[lang][c] ?? c;

export const COLOR_HEX: Record<string, string> = {
  "أبيض": "#f5f5f2", "أسود": "#1d1d1f", "رمادي": "#8a8d91", "كحلي": "#1f2a44", "بيج": "#d8c3a5",
  "بني": "#6b4423", "أزرق": "#2f5d9e", "سماوي": "#8fc1e3", "أخضر": "#3c7a46", "زيتي": "#5b5f2e",
  "أحمر": "#c0392b", "نبيتي": "#6d1a2b", "وردي": "#e8a1b5", "بنفسجي": "#6c4f9c", "أصفر": "#e6c229",
  "برتقالي": "#e07b39", "ذهبي": "#c9a227", "فضي": "#c0c0c8", "متعدد": "#9b9b9b",
};

const NEUTRALS = new Set(["أبيض", "أسود", "رمادي", "كحلي", "بيج", "بني", "فضي"]);
const DARK = new Set(["أسود", "كحلي", "رمادي", "بني", "نبيتي", "زيتي"]);

// أزواج معروف إنها مش بتمشي مع بعض في الغالب
const CLASH: Array<[string, string]> = [
  ["أحمر", "وردي"], ["أحمر", "برتقالي"], ["أخضر", "أحمر"], ["بنفسجي", "أصفر"],
  ["برتقالي", "وردي"], ["أزرق", "أخضر"], ["ذهبي", "فضي"],
];

export const isNeutral = (c: string) => NEUTRALS.has(c);
export const isDark = (c: string) => DARK.has(c);

// درجة توافق لونين: 2 ممتاز، 1 مقبول، -2 متضاربين
export function pairScore(a: string, b: string): number {
  if (CLASH.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return -2;
  if (isNeutral(a) || isNeutral(b)) return 2;
  if (a === b) return 0; // نفس اللون الملون من فوق لتحت ممل شوية
  return 1;
}

// درجة توافق مجموعة ألوان: متوسط كل الأزواج، وعقوبة لو فيه أكتر من لونين صريحين
export function paletteScore(colors: string[]): number {
  let total = 0, n = 0;
  for (let i = 0; i < colors.length; i++)
    for (let j = i + 1; j < colors.length; j++) { total += pairScore(colors[i], colors[j]); n++; }
  const loud = new Set(colors.filter((c) => !isNeutral(c))).size;
  return (n ? total / n : 0) - (loud > 2 ? 1.5 : 0);
}
