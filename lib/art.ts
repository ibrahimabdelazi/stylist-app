// رسومات القطع في public/samples: بنستخدمها للقطع اللي بتتضاف من غير تصوير، ولأمثلة صفحات الموقع
import type { Category, Gender } from "./types";
import { isArab, isGulf, wearsRobe } from "./countries";
import { DEFAULT_CTX, type Ctx } from "./i18n";

export interface Art { name: string; en: string; category: Category; color: string; formality: number; gender: Gender }
const a = (name: string, en: string, category: Category, color: string, formality: number, gender: Gender): Art => ({ name, en, category, color, formality, gender });

export const ART = {
  "tee-white": a("تيشيرت أبيض", "White T-shirt", "top", "أبيض", 1, "unisex"),
  "tee-black": a("تيشيرت أسود", "Black T-shirt", "top", "أسود", 2, "unisex"),
  "shirt-white": a("قميص أبيض", "White shirt", "top", "أبيض", 4, "men"),
  "shirt-sky": a("قميص سماوي", "Light blue shirt", "top", "سماوي", 4, "men"),
  "shirt-navy": a("قميص كحلي", "Navy shirt", "top", "كحلي", 3, "men"),
  "shirt-burg": a("قميص عنابي", "Burgundy shirt", "top", "نبيتي", 3, "men"),
  "polo-olive": a("بولو زيتي", "Olive polo", "top", "زيتي", 2, "men"),
  "sweat-gray": a("سويت شيرت رمادي", "Gray sweatshirt", "top", "رمادي", 2, "unisex"),
  "blouse-ivory": a("بلوزة عاجية", "Ivory blouse", "top", "أبيض", 4, "women"),
  "blouse-rose": a("بلوزة وردية", "Pink blouse", "top", "وردي", 4, "women"),
  "knit-clay": a("بلوفر طوبي", "Terracotta jumper", "top", "برتقالي", 3, "women"),
  "jeans-blue": a("جينز أزرق", "Blue jeans", "bottom", "أزرق", 2, "unisex"),
  "jeans-black": a("جينز أسود", "Black jeans", "bottom", "أسود", 2, "unisex"),
  "trouser-black": a("بنطلون قماش أسود", "Black trousers", "bottom", "أسود", 4, "unisex"),
  "trouser-navy": a("بنطلون قماش كحلي", "Navy trousers", "bottom", "كحلي", 4, "men"),
  "trouser-gray": a("بنطلون قماش رمادي", "Gray trousers", "bottom", "رمادي", 4, "men"),
  "chino-beige": a("بنطلون تشينو بيج", "Beige chinos", "bottom", "بيج", 3, "men"),
  "pants-wide-cream": a("بنطلون واسع كريمي", "Cream wide-leg trousers", "bottom", "بيج", 3, "women"),
  "skirt-beige": a("تنورة بيج", "Beige skirt", "bottom", "بيج", 4, "women"),
  "skirt-olive": a("تنورة زيتية", "Olive skirt", "bottom", "زيتي", 3, "women"),
  "dress-burg": a("فستان سهرة عنابي", "Burgundy evening dress", "dress", "نبيتي", 5, "women"),
  "dress-nile": a("فستان أخضر", "Green dress", "dress", "أخضر", 4, "women"),
  "abaya-black": a("عباءة سوداء", "Black abaya", "dress", "أسود", 4, "women"),
  "denim-jacket": a("جاكيت جينز", "Denim jacket", "outer", "أزرق", 2, "unisex"),
  "leather-jacket": a("جاكيت جلد أسود", "Black leather jacket", "outer", "أسود", 3, "unisex"),
  "blazer-navy": a("بليزر كحلي", "Navy blazer", "outer", "كحلي", 5, "men"),
  "blazer-gray": a("بليزر رمادي", "Gray blazer", "outer", "رمادي", 4, "men"),
  "trench-beige": a("معطف ترنش بيج", "Beige trench coat", "outer", "بيج", 4, "women"),
  "sneaker-white": a("حذاء رياضي أبيض", "White sneakers", "shoes", "أبيض", 2, "unisex"),
  "sneaker-black": a("حذاء رياضي أسود", "Black sneakers", "shoes", "أسود", 2, "unisex"),
  "loafer-brown": a("حذاء لوفر بني", "Brown loafers", "shoes", "بني", 4, "men"),
  "oxford-black": a("حذاء كلاسيكي أسود", "Black dress shoes", "shoes", "أسود", 4, "men"),
  "oxford-brown": a("حذاء جلد بني", "Brown leather shoes", "shoes", "بني", 4, "men"),
  "sandal-brown": a("صندل بني", "Brown sandals", "shoes", "بني", 1, "men"),
  "heel-black": a("حذاء أسود بكعب", "Black heels", "shoes", "أسود", 4, "women"),
  "heel-gold": a("حذاء ذهبي بكعب", "Gold heels", "shoes", "ذهبي", 5, "women"),
  "bag-black": a("حقيبة سوداء", "Black bag", "accessory", "أسود", 3, "women"),
  "bag-beige": a("حقيبة بيج", "Beige bag", "accessory", "بيج", 4, "women"),
  "scarf-sand": a("حجاب بلون الرمل", "Sand headscarf", "accessory", "بيج", 3, "women"),
  "scarf-nile": a("حجاب أخضر", "Green headscarf", "accessory", "أخضر", 3, "women"),
  "watch": a("ساعة فضية", "Silver watch", "accessory", "فضي", 3, "unisex"),
  "belt-brown": a("حزام بني", "Brown belt", "accessory", "بني", 3, "men"),
  "tie-burg": a("ربطة عنق عنابية", "Burgundy tie", "accessory", "نبيتي", 4, "men"),
  "thobe-white": a("ثوب أبيض", "White thobe", "dress", "أبيض", 4, "men"),
  "shemagh-red": a("شماغ أحمر", "Red shemagh", "accessory", "أحمر", 4, "men"),
  "ghutra-white": a("غترة بيضاء", "White ghutra", "accessory", "أبيض", 4, "men"),
  "sandal-leather": a("نعال جلد بني", "Brown leather sandals", "shoes", "بني", 4, "men"),
} satisfies Record<string, Art>;

export type ArtId = keyof typeof ART;
export const isArt = (id: unknown): id is ArtId => typeof id === "string" && Object.hasOwn(ART, id);
export const artUrl = (id: ArtId) => `/samples/${id}.webp`;
/** اسم الصورة اللي بيتحفظ مع القطعة المضافة من غير تصوير. */
export const artImage = (id: ArtId) => `art-${id}.webp`;

type Where = Pick<Ctx, "lang" | "country">;
// نفس اللبس ليه اسم مختلف في كل بلد
const ROBE: Record<string, [string, string]> = {
  AE: ["كندورة بيضاء", "White kandura"], OM: ["دشداشة بيضاء", "White dishdasha"], KW: ["دشداشة بيضاء", "White dishdasha"], IQ: ["دشداشة بيضاء", "White dishdasha"],
  EG: ["جلابية بيضاء", "White galabeya"], SD: ["جلابية بيضاء", "White jalabiya"], MA: ["جلابة بيضاء", "White djellaba"], MR: ["دراعة بيضاء", "White daraa"],
};
/** اسم الرسمة بلغة العميل وبلده. */
export function artName(id: ArtId, { lang, country }: Where = DEFAULT_CTX): string {
  const [name, en] = (id === "thobe-white" && ROBE[country]) || [ART[id].name, ART[id].en];
  return lang === "en" ? en : name;
}
const DEFAULT_NAMES = new Set([...Object.values(ART).flatMap((x) => [x.name, x.en]), ...Object.values(ROBE).flat()]);
/** الاسم الجاهز بيتترجم، والاسم اللي العميل كتبه بنفسه بيفضل زي ما هو. */
export const isDefaultName = (name: string) => DEFAULT_NAMES.has(name);

/** أمثلة أطقم لصفحات الموقع. */
export const LOOKS = {
  weddingMen: ["blazer-navy", "shirt-white", "trouser-navy", "oxford-black", "tie-burg"],
  weddingWomen: ["dress-burg", "heel-gold", "bag-beige"],
  workMen: ["blazer-gray", "shirt-sky", "trouser-navy", "oxford-brown", "belt-brown"],
  workWomen: ["blouse-ivory", "pants-wide-cream", "heel-black", "bag-black"],
  outingMen: ["denim-jacket", "tee-white", "jeans-black", "sneaker-white", "watch"],
  outingWomen: ["knit-clay", "jeans-blue", "sneaker-white", "bag-black"],
  condolenceMen: ["shirt-navy", "trouser-black", "oxford-black"],
  condolenceWomen: ["abaya-black", "heel-black", "bag-black"],
  funeralWomen: ["blouse-ivory", "trouser-black", "heel-black", "bag-black"],
  robeRed: ["thobe-white", "shemagh-red", "sandal-leather"],
  robeWhite: ["thobe-white", "ghutra-white", "sandal-leather"],
  modest: ["blouse-ivory", "skirt-olive", "heel-black", "bag-beige"],
  navyTrousers: ["denim-jacket", "tee-white", "trouser-navy", "sneaker-white", "watch"],
  colors: ["blouse-rose", "skirt-beige", "heel-gold", "bag-beige"],
} satisfies Record<string, ArtId[]>;

export const BASICS: Record<Gender, ArtId[]> = {
  men: ["tee-white", "tee-black", "shirt-white", "shirt-sky", "polo-olive", "sweat-gray", "jeans-blue", "trouser-black", "chino-beige", "sneaker-white", "oxford-black", "denim-jacket"],
  women: ["tee-white", "blouse-ivory", "knit-clay", "jeans-blue", "trouser-black", "skirt-beige", "abaya-black", "sneaker-white", "heel-black", "trench-beige", "bag-black", "scarf-sand"],
  unisex: ["tee-white", "tee-black", "shirt-white", "blouse-ivory", "sweat-gray", "jeans-blue", "trouser-black", "chino-beige", "skirt-beige", "sneaker-white", "oxford-black", "heel-black"],
};

const headwear = (country: string): ArtId[] => (country === "SA" ? ["shemagh-red"] : ["AE", "KW", "QA", "BH"].includes(country) ? ["ghutra-white"] : []);
/** القطع الأساسية على حسب البلد: الثوب في البلاد اللي بتلبسه، ومن غير عباءة وحجاب كاقتراح افتراضي برة الدول العربية. */
export function basicsFor(gender: Gender, country: string): ArtId[] {
  const list = BASICS[gender];
  if (gender === "women" && !isArab(country)) return list.map((id): ArtId => (id === "abaya-black" ? "dress-nile" : id === "scarf-sand" ? "leather-jacket" : id));
  if (gender === "women" || !wearsRobe(country)) return list;
  return ["thobe-white", ...headwear(country), ...(isGulf(country) ? ["sandal-leather" as const] : []), ...list];
}
/** طقم الرجالة في مثال الزفاف: بالثوب في الخليج. */
export const weddingMenFor = (country: string): ArtId[] => (headwear(country).length ? [...(country === "SA" ? LOOKS.robeRed : LOOKS.robeWhite)] : [...LOOKS.weddingMen]);
