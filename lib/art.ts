// صور القطع الجاهزة (متولدة بالذكاء الاصطناعي) في public/samples: بنستخدمها للقطع اللي بتتضاف من غير تصوير، ولأمثلة صفحات الموقع
import type { Category, Gender } from "./types";
import { isArab, isGulf, wearsRobe } from "./countries";
import { DEFAULT_CTX, tr, type Ctx } from "./i18n";

export interface Art { name: string; en: string; eg?: string; category: Category; color: string; formality: number; gender: Gender }
const a = (name: string, en: string, category: Category, color: string, formality: number, gender: Gender, eg?: string): Art => ({ name, en, eg, category, color, formality, gender });

export const ART = {
  "tee-white": a("تيشيرت أبيض", "White T-shirt", "top", "أبيض", 2, "unisex"),
  "tee-black": a("تيشيرت أسود", "Black T-shirt", "top", "أسود", 2, "unisex"),
  "shirt-white": a("قميص أبيض", "White shirt", "top", "أبيض", 4, "men"),
  "shirt-sky": a("قميص سماوي", "Light blue shirt", "top", "سماوي", 4, "men"),
  "shirt-navy": a("قميص كحلي", "Navy shirt", "top", "كحلي", 3, "men"),
  "shirt-burg": a("قميص عنابي", "Burgundy shirt", "top", "نبيتي", 3, "men", "قميص نبيتي"),
  "polo-olive": a("بولو زيتي", "Olive polo", "top", "زيتي", 2, "men"),
  "sweat-gray": a("سويت شيرت رمادي", "Gray sweatshirt", "top", "رمادي", 2, "unisex"),
  "blouse-ivory": a("بلوزة أوف وايت", "Ivory blouse", "top", "أبيض", 4, "women"),
  "blouse-rose": a("بلوزة وردية", "Pink blouse", "top", "وردي", 4, "women"),
  "knit-clay": a("بلوفر طوبي", "Terracotta jumper", "top", "برتقالي", 3, "women"),
  "jeans-blue": a("جينز أزرق", "Blue jeans", "bottom", "أزرق", 2, "unisex"),
  "jeans-black": a("جينز أسود", "Black jeans", "bottom", "أسود", 2, "unisex"),
  "trouser-black": a("بنطلون قماش أسود", "Black trousers", "bottom", "أسود", 4, "unisex"),
  "trouser-navy": a("بنطلون قماش كحلي", "Navy trousers", "bottom", "كحلي", 4, "men"),
  "trouser-gray": a("بنطلون قماش رمادي", "Gray trousers", "bottom", "رمادي", 4, "men"),
  "chino-beige": a("بنطلون تشينو بيج", "Beige chinos", "bottom", "بيج", 3, "men"),
  "pants-wide-cream": a("بنطلون واسع كريمي", "Cream wide-leg trousers", "bottom", "بيج", 3, "women"),
  "skirt-beige": a("تنورة بيج", "Beige skirt", "bottom", "بيج", 4, "women", "جيبة بيج"),
  "skirt-olive": a("تنورة زيتية", "Olive skirt", "bottom", "زيتي", 3, "women", "جيبة زيتي"),
  "dress-burg": a("فستان سهرة عنابي", "Burgundy evening dress", "dress", "نبيتي", 5, "women", "فستان سهرة نبيتي"),
  "dress-nile": a("فستان أخضر", "Green dress", "dress", "أخضر", 4, "women"),
  "abaya-black": a("عباية سوداء", "Black abaya", "dress", "أسود", 4, "women", "عباية سودا"),
  "denim-jacket": a("جاكيت جينز", "Denim jacket", "outer", "أزرق", 2, "unisex"),
  "leather-jacket": a("جاكيت جلد أسود", "Black leather jacket", "outer", "أسود", 3, "unisex"),
  "blazer-navy": a("بليزر كحلي", "Navy blazer", "outer", "كحلي", 5, "men"),
  "blazer-gray": a("بليزر رمادي", "Gray blazer", "outer", "رمادي", 4, "men"),
  "trench-beige": a("معطف ترنش بيج", "Beige trench coat", "outer", "بيج", 4, "women", "ترنش بيج"),
  "sneaker-white": a("حذاء رياضي أبيض", "White sneakers", "shoes", "أبيض", 2, "unisex", "كوتشي أبيض"),
  "sneaker-black": a("حذاء رياضي أسود", "Black sneakers", "shoes", "أسود", 2, "unisex", "كوتشي أسود"),
  "loafer-brown": a("حذاء لوفر بني", "Brown loafers", "shoes", "بني", 4, "men", "جزمة لوفر بني"),
  "oxford-black": a("حذاء رسمي أسود", "Black dress shoes", "shoes", "أسود", 4, "men", "جزمة كلاسيك سودا"),
  "oxford-brown": a("حذاء جلد بني", "Brown leather shoes", "shoes", "بني", 4, "men", "جزمة جلد بني"),
  "sandal-brown": a("صندل بني", "Brown sandals", "shoes", "بني", 1, "men"),
  "heel-black": a("حذاء كعب أسود", "Black heels", "shoes", "أسود", 4, "women", "جزمة كعب سودا"),
  "heel-gold": a("حذاء كعب ذهبي", "Gold heels", "shoes", "ذهبي", 5, "women", "جزمة كعب دهبي"),
  "bag-black": a("شنطة سوداء", "Black bag", "accessory", "أسود", 3, "women", "شنطة سودا"),
  "bag-beige": a("شنطة بيج", "Beige bag", "accessory", "بيج", 4, "women"),
  "scarf-sand": a("حجاب بيج رملي", "Sand headscarf", "accessory", "بيج", 3, "women", "طرحة بيج رملي"),
  "scarf-nile": a("حجاب أخضر", "Green headscarf", "accessory", "أخضر", 3, "women", "طرحة خضرا"),
  "watch": a("ساعة فضية", "Silver watch", "accessory", "فضي", 3, "unisex", "ساعة فضي"),
  "belt-brown": a("حزام بني", "Brown belt", "accessory", "بني", 3, "men"),
  "tie-burg": a("ربطة عنق عنابية", "Burgundy tie", "accessory", "نبيتي", 4, "men", "كرافتة نبيتي"),
  "thobe-white": a("ثوب أبيض", "White thobe", "dress", "أبيض", 4, "men", "توب أبيض"),
  "shemagh-red": a("شماغ أحمر", "Red shemagh", "accessory", "أحمر", 4, "men"),
  "ghutra-white": a("غترة بيضاء", "White ghutra", "accessory", "أبيض", 4, "men", "غترة بيضا"),
  "sandal-leather": a("نعال جلد بني", "Brown leather sandals", "shoes", "بني", 4, "men", "صندل جلد بني"),
  "chino-olive": a("بنطلون تشينو زيتي", "Olive chinos", "bottom", "زيتي", 3, "men"),
  "trouser-brown": a("بنطلون قماش بني", "Brown trousers", "bottom", "بني", 4, "unisex"),
  "trouser-burg": a("بنطلون قماش عنابي", "Burgundy trousers", "bottom", "نبيتي", 3, "unisex", "بنطلون قماش نبيتي"),
  "trouser-white": a("بنطلون قماش أبيض", "White trousers", "bottom", "أبيض", 3, "unisex"),
  "chino-camel": a("بنطلون تشينو جملي", "Camel chinos", "bottom", "بني", 3, "unisex"),
  "blazer-black": a("بليزر أسود", "Black blazer", "outer", "أسود", 5, "unisex"),
  "blazer-beige": a("بليزر بيج", "Beige blazer", "outer", "بيج", 4, "unisex"),
  "shirt-black": a("قميص أسود", "Black shirt", "top", "أسود", 3, "men"),
  "knit-beige": a("بلوفر بيج", "Beige jumper", "top", "بيج", 3, "unisex"),
  "knit-burg": a("بلوفر عنابي", "Burgundy jumper", "top", "نبيتي", 3, "unisex", "بلوفر نبيتي"),
  "skirt-denim": a("تنورة جينز", "Denim skirt", "bottom", "أزرق", 2, "women", "جيبة جينز"),
  "skirt-black": a("تنورة سوداء", "Black skirt", "bottom", "أسود", 4, "women", "جيبة سودا"),
  "dress-black": a("فستان أسود", "Black dress", "dress", "أسود", 5, "women"),
  "dress-navy": a("فستان كحلي", "Navy dress", "dress", "كحلي", 5, "women"),
  "bag-burg": a("شنطة عنابية", "Burgundy bag", "accessory", "نبيتي", 4, "women", "شنطة نبيتي"),
  "bag-green": a("شنطة خضراء", "Green bag", "accessory", "أخضر", 4, "women", "شنطة خضرا"),
  "scarf-rose": a("حجاب وردي", "Pink headscarf", "accessory", "وردي", 3, "women", "طرحة بينك"),
  "coat-camel": a("معطف جملي", "Camel coat", "outer", "بني", 4, "unisex", "بالطو جملي"),
  "abaya-beige": a("عباية بيج", "Beige abaya", "dress", "بيج", 4, "women"),
  "abaya-burg": a("عباية عنابية", "Burgundy abaya", "dress", "نبيتي", 4, "women", "عباية نبيتي"),
  "abaya-green": a("عباية خضراء", "Green abaya", "dress", "أخضر", 4, "women", "عباية خضرا"),
} satisfies Record<string, Art>;

export type ArtId = keyof typeof ART;
export const isArt = (id: unknown): id is ArtId => typeof id === "string" && Object.hasOwn(ART, id);
export const artUrl = (id: ArtId) => `/samples/${id}.webp`;
/** اسم الصورة اللي بيتحفظ مع القطعة المضافة من غير تصوير. */
export const artImage = (id: ArtId) => `art-${id}.webp`;

type Where = Pick<Ctx, "lang" | "country">;
// نفس اللبس ليه اسم مختلف في كل بلد
const ROBE: Record<string, [ar: string, en: string, eg?: string]> = {
  AE: ["كندورة بيضاء", "White kandura"], OM: ["دشداشة بيضاء", "White dishdasha"], KW: ["دشداشة بيضاء", "White dishdasha"], IQ: ["دشداشة بيضاء", "White dishdasha"],
  EG: ["جلابية بيضاء", "White galabeya"], SD: ["جلابية بيضاء", "White jalabiya"], MA: ["جلابة بيضاء", "White djellaba"], MR: ["دراعة بيضاء", "White daraa"],
};
/** اسم القطعة الجاهزة بلغة العميل وبلده. */
export function artName(id: ArtId, { lang, country }: Where = DEFAULT_CTX): string {
  const art: Art = ART[id], [name, en, eg] = (id === "thobe-white" && ROBE[country]) || [art.name, art.en, art.eg];
  return tr(lang)(name, en, eg);
}
const DEFAULT_NAMES = new Set<string | undefined>([...Object.values<Art>(ART).flatMap((x) => [x.name, x.en, x.eg]), ...Object.values(ROBE).flat()]);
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
  beigeMen: ["shirt-navy", "chino-beige", "oxford-brown", "belt-brown"],
  oliveMen: ["denim-jacket", "tee-white", "chino-olive", "sneaker-white"],
  abaya: ["abaya-black", "scarf-sand", "heel-gold"],
  ketbKetab: ["blazer-navy", "shirt-white", "trouser-gray", "oxford-brown"],
  fatihaMen: ["shirt-sky", "trouser-gray", "oxford-brown", "watch"],
  noDress: ["blouse-ivory", "pants-wide-cream", "heel-gold", "bag-black"],
  eid: ["dress-nile", "heel-gold", "bag-beige"],
  grayTrousers: ["shirt-sky", "blazer-navy", "trouser-gray", "loafer-brown"],
  brownTrousers: ["knit-beige", "trouser-brown", "oxford-brown", "watch"],
  blackTrousers: ["sweat-gray", "trouser-black", "sneaker-white", "watch"],
  whiteTrousers: ["shirt-navy", "trouser-white", "loafer-brown", "belt-brown"],
  camelTrousers: ["tee-black", "chino-camel", "sneaker-white", "watch"],
  jeans: ["blazer-navy", "tee-white", "jeans-blue", "loafer-brown"],
  skirt: ["blouse-ivory", "skirt-black", "heel-black", "bag-burg"],
  whiteShirt: ["shirt-white", "jeans-blue", "loafer-brown", "watch"],
  darkShirts: ["shirt-black", "chino-beige", "oxford-black", "watch"],
  blackDress: ["dress-black", "heel-gold", "scarf-sand"],
  blazer: ["blazer-beige", "shirt-sky", "trouser-navy", "loafer-brown"],
  underBlazer: ["blazer-black", "blouse-ivory", "pants-wide-cream", "heel-black"],
  suitShoes: ["blazer-navy", "shirt-white", "trouser-navy", "oxford-brown", "belt-brown"],
  suitShirt: ["blazer-gray", "shirt-white", "trouser-gray", "oxford-black", "tie-burg"],
  pullover: ["knit-burg", "trouser-gray", "oxford-brown", "watch"],
  dressShoes: ["dress-nile", "heel-gold", "bag-green"],
  bag: ["blouse-ivory", "skirt-beige", "heel-black", "bag-green"],
  foundingDay: ["thobe-white", "coat-camel", "shemagh-red", "sandal-leather"],
  ramadan: ["abaya-burg", "heel-gold", "bag-beige"],
  thobeCoat: ["thobe-white", "blazer-navy", "shemagh-red", "oxford-black"],
  thobeShemagh: ["thobe-white", "shemagh-red", "sandal-leather"],
  abayaTypes: ["abaya-beige", "heel-black", "bag-burg"],
  reception: ["abaya-green", "heel-gold", "scarf-sand"],
  weddingCasualMen: ["blazer-navy", "shirt-white", "chino-beige", "loafer-brown"],
  engagement: ["dress-navy", "heel-gold", "scarf-rose"],
  university: ["denim-jacket", "tee-white", "chino-beige", "sneaker-white"],
  graduation: ["shirt-white", "trouser-navy", "oxford-black", "tie-burg"],
  henna: ["abaya-green", "heel-gold", "bag-beige"],
  motherOfBride: ["dress-navy", "heel-gold", "bag-beige"],
  travel: ["trench-beige", "tee-white", "jeans-black", "sneaker-white"],
  dawam: ["blazer-black", "shirt-sky", "trouser-gray", "oxford-black"],
  umrah: ["abaya-beige", "sneaker-white", "scarf-sand"],
  birthday: ["blouse-rose", "trouser-black", "heel-gold", "bag-burg"],
  visit: ["shirt-navy", "trouser-white", "loafer-brown", "watch"],
  hijabDress: ["dress-burg", "heel-gold", "scarf-rose"],
  denimSkirt: ["blouse-ivory", "skirt-denim", "sneaker-white", "scarf-sand"],
  hijabWinter: ["coat-camel", "knit-beige", "trouser-brown", "scarf-rose", "sneaker-white"],
  hijabSummer: ["blouse-rose", "pants-wide-cream", "sneaker-white", "scarf-sand"],
  hijabSkin: ["blouse-ivory", "skirt-olive", "heel-black", "scarf-nile"],
  hijabShape: ["trench-beige", "tee-black", "skirt-black", "heel-black", "scarf-sand"],
  dressCodes: ["blazer-beige", "tee-white", "jeans-blue", "sneaker-white"],
  oldMoney: ["blazer-navy", "shirt-white", "trouser-white", "loafer-brown", "belt-brown"],
  bodyShape: ["blouse-rose", "trouser-black", "heel-black", "bag-beige"],
  skinTones: ["polo-olive", "chino-beige", "sneaker-white"],
  maternity: ["dress-nile", "sneaker-white", "bag-beige"],
  winterMen: ["coat-camel", "knit-burg", "jeans-blue", "oxford-brown"],
  beach: ["shirt-sky", "trouser-white", "sandal-brown", "watch"],
  egyptTrip: ["shirt-sky", "pants-wide-cream", "sneaker-white", "scarf-sand"],
  dubaiTrip: ["dress-nile", "heel-gold", "bag-beige"],
  moroccoTrip: ["blouse-ivory", "skirt-olive", "sandal-brown", "scarf-sand"],
  saudiTrip: ["abaya-beige", "sneaker-white", "scarf-sand"],
  jordanTrip: ["denim-jacket", "tee-white", "chino-beige", "loafer-brown"],
  qatarTrip: ["shirt-navy", "trouser-white", "loafer-brown", "bag-beige"],
  mosque: ["shirt-sky", "skirt-black", "sneaker-white", "scarf-nile"],
  nikah: ["dress-navy", "heel-gold", "scarf-sand"],
  moroccanWedding: ["abaya-green", "heel-gold", "bag-green"],
  egyptianWedding: ["dress-burg", "heel-gold", "bag-black"],
  modestWork: ["blazer-navy", "blouse-ivory", "pants-wide-cream", "heel-black", "scarf-sand"],
  modestWedding: ["dress-navy", "heel-gold", "scarf-rose"],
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
