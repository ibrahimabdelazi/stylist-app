// رسومات القطع في public/samples: بنستخدمها للقطع اللي بتتضاف من غير تصوير، ولأمثلة صفحات الموقع
import type { Category, Gender } from "./types";

export interface Art { name: string; category: Category; color: string; formality: number; gender: Gender }
const a = (name: string, category: Category, color: string, formality: number, gender: Gender): Art => ({ name, category, color, formality, gender });

export const ART = {
  "tee-white": a("تيشيرت أبيض", "top", "أبيض", 1, "unisex"),
  "tee-black": a("تيشيرت أسود", "top", "أسود", 2, "unisex"),
  "shirt-white": a("قميص أبيض", "top", "أبيض", 4, "men"),
  "shirt-sky": a("قميص سماوي", "top", "سماوي", 4, "men"),
  "shirt-navy": a("قميص كحلي", "top", "كحلي", 3, "men"),
  "shirt-burg": a("قميص نبيتي", "top", "نبيتي", 3, "men"),
  "polo-olive": a("بولو زيتي", "top", "زيتي", 2, "men"),
  "sweat-gray": a("سويتشيرت رمادي", "top", "رمادي", 2, "unisex"),
  "blouse-ivory": a("بلوزة أوف وايت", "top", "أبيض", 4, "women"),
  "blouse-rose": a("بلوزة وردي", "top", "وردي", 4, "women"),
  "knit-clay": a("بلوفر طوبي", "top", "برتقالي", 3, "women"),
  "jeans-blue": a("جينز أزرق", "bottom", "أزرق", 2, "unisex"),
  "jeans-black": a("جينز أسود", "bottom", "أسود", 2, "unisex"),
  "trouser-black": a("بنطلون أسود قماش", "bottom", "أسود", 4, "unisex"),
  "trouser-navy": a("بنطلون كحلي قماش", "bottom", "كحلي", 4, "men"),
  "trouser-gray": a("بنطلون رمادي قماش", "bottom", "رمادي", 4, "men"),
  "chino-beige": a("تشينو بيج", "bottom", "بيج", 3, "men"),
  "chino-olive": a("تشينو زيتي", "bottom", "زيتي", 3, "men"),
  "pants-wide-cream": a("بنطلون واسع كريمي", "bottom", "بيج", 3, "women"),
  "skirt-beige": a("جيبة بيج", "bottom", "بيج", 4, "women"),
  "skirt-olive": a("جيبة زيتي", "bottom", "زيتي", 3, "women"),
  "dress-burg": a("فستان سهرة نبيتي", "dress", "نبيتي", 5, "women"),
  "dress-nile": a("فستان أخضر", "dress", "أخضر", 4, "women"),
  "abaya-black": a("عباية سودا", "dress", "أسود", 4, "women"),
  "denim-jacket": a("جاكت جينز", "outer", "أزرق", 2, "unisex"),
  "leather-jacket": a("جاكت جلد أسود", "outer", "أسود", 3, "unisex"),
  "blazer-navy": a("بليزر كحلي", "outer", "كحلي", 5, "men"),
  "blazer-gray": a("بليزر رمادي", "outer", "رمادي", 4, "men"),
  "trench-beige": a("ترنش بيج", "outer", "بيج", 4, "women"),
  "sneaker-white": a("كوتشي أبيض", "shoes", "أبيض", 2, "unisex"),
  "sneaker-black": a("كوتشي أسود", "shoes", "أسود", 2, "unisex"),
  "loafer-brown": a("لوفر بني", "shoes", "بني", 4, "men"),
  "oxford-black": a("جزمة كلاسيك سودا", "shoes", "أسود", 4, "men"),
  "oxford-brown": a("جزمة جلد بني", "shoes", "بني", 4, "men"),
  "sandal-brown": a("صندل بني", "shoes", "بني", 1, "men"),
  "heel-black": a("كعب أسود", "shoes", "أسود", 4, "women"),
  "heel-gold": a("كعب دهبي", "shoes", "ذهبي", 5, "women"),
  "bag-black": a("شنطة سودا", "accessory", "أسود", 3, "women"),
  "bag-beige": a("شنطة بيج", "accessory", "بيج", 4, "women"),
  "scarf-sand": a("طرحة رملي", "accessory", "بيج", 3, "women"),
  "scarf-nile": a("طرحة خضرا", "accessory", "أخضر", 3, "women"),
  "watch": a("ساعة فضي", "accessory", "فضي", 3, "unisex"),
  "belt-brown": a("حزام بني", "accessory", "بني", 3, "men"),
  "tie-burg": a("كرافتة نبيتي", "accessory", "نبيتي", 4, "men"),
} satisfies Record<string, Art>;

export type ArtId = keyof typeof ART;
export const isArt = (id: unknown): id is ArtId => typeof id === "string" && Object.hasOwn(ART, id);
export const artUrl = (id: ArtId) => `/samples/${id}.webp`;
/** اسم الصورة اللي بيتحفظ مع القطعة المضافة من غير تصوير. */
export const artImage = (id: ArtId) => `art-${id}.webp`;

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
  modest: ["blouse-ivory", "skirt-olive", "heel-black", "bag-beige"],
  navyTrousers: ["denim-jacket", "tee-white", "trouser-navy", "sneaker-white", "watch"],
  colors: ["blouse-rose", "skirt-beige", "heel-gold", "bag-beige"],
  beigeMen: ["shirt-navy", "chino-beige", "oxford-brown", "belt-brown"],
  oliveMen: ["denim-jacket", "tee-white", "chino-olive", "sneaker-white"],
  abaya: ["abaya-black", "scarf-sand", "heel-gold"],
  ketbKetab: ["blazer-navy", "shirt-white", "trouser-gray", "oxford-brown"],
  fatihaMen: ["shirt-sky", "trouser-gray", "oxford-brown", "watch"],
  noDress: ["blouse-ivory", "pants-wide-cream", "heel-gold", "bag-black"],
  eid: ["dress-nile", "heel-gold", "bag-beige"],
} satisfies Record<string, ArtId[]>;

export const BASICS: Record<Gender, ArtId[]> = {
  men: ["tee-white", "tee-black", "shirt-white", "shirt-sky", "polo-olive", "sweat-gray", "jeans-blue", "trouser-black", "chino-beige", "sneaker-white", "oxford-black", "denim-jacket"],
  women: ["tee-white", "blouse-ivory", "knit-clay", "jeans-blue", "trouser-black", "skirt-beige", "abaya-black", "sneaker-white", "heel-black", "trench-beige", "bag-black", "scarf-sand"],
  unisex: ["tee-white", "tee-black", "shirt-white", "blouse-ivory", "sweat-gray", "jeans-blue", "trouser-black", "chino-beige", "skirt-beige", "sneaker-white", "oxford-black", "heel-black"],
};
