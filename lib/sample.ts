// بيانات تجريبية: دولاب 20 قطعة ومحل فيه 10 منتجات.
// دي مش بيانات حقيقية. الاختبارات اللي بتعدي عليها نتيجتها Provisional لحد ما نجرّب على صور إبراهيم ومحل حقيقي.
import type { Item, Shop, Category, Gender } from "./types";

export const DEMO_USER = "user_demo";
// كل الزوار بيشوفوا نفس الدولاب التجريبي، فمحدش يضيف فيه حاجة من عنده
export const DEMO_CLOSED = "ده دولاب تجريبي بيشوفه كل الناس، فمينفعش تضيف فيه. اعمل دولابك من صفحة النهارده.";
export const DEMO_SHOP = "shop_demo";

type Row = [string, Category, string, number, Gender];

const WARDROBE: Row[] = [
  ["قميص أبيض كلاسيك", "top", "أبيض", 4, "men"],
  ["قميص سماوي", "top", "سماوي", 4, "men"],
  ["قميص كحلي", "top", "كحلي", 3, "men"],
  ["تيشيرت أسود", "top", "أسود", 2, "unisex"],
  ["تيشيرت أبيض", "top", "أبيض", 1, "unisex"],
  ["بولو زيتي", "top", "زيتي", 2, "men"],
  ["سويتشيرت رمادي", "top", "رمادي", 2, "unisex"],
  ["قميص نبيتي", "top", "نبيتي", 3, "men"],
  ["بنطلون كحلي قماش", "bottom", "كحلي", 4, "men"],
  ["بنطلون أسود قماش", "bottom", "أسود", 4, "men"],
  ["جينز أزرق", "bottom", "أزرق", 2, "unisex"],
  ["جينز أسود", "bottom", "أسود", 2, "unisex"],
  ["تشينو بيج", "bottom", "بيج", 3, "men"],
  ["كوتشي أبيض", "shoes", "أبيض", 2, "unisex"],
  ["كوتشي أسود", "shoes", "أسود", 2, "unisex"],
  ["صندل بني", "shoes", "بني", 1, "men"],
  ["جاكت جينز", "outer", "أزرق", 2, "unisex"],
  ["جاكت جلد أسود", "outer", "أسود", 3, "unisex"],
  ["ساعة فضي", "accessory", "فضي", 3, "unisex"],
  ["حزام بني", "accessory", "بني", 3, "men"],
];

type ShopRow = [...Row, number, string[]];
const PRODUCTS: ShopRow[] = [
  ["جزمة كلاسيك سودا", "shoes", "أسود", 5, "men", 1850, ["41", "42", "43", "44"]],
  ["جزمة جلد بني", "shoes", "بني", 4, "men", 1650, ["40", "41", "42", "43"]],
  ["بليزر كحلي", "outer", "كحلي", 5, "men", 3200, ["M", "L", "XL"]],
  ["بليزر رمادي", "outer", "رمادي", 4, "men", 2900, ["M", "L", "XL"]],
  ["قميص أبيض قطن", "top", "أبيض", 4, "men", 750, ["M", "L", "XL"]],
  ["كرافتة نبيتي", "accessory", "نبيتي", 4, "men", 300, ["مقاس واحد"]],
  ["بنطلون رمادي قماش", "bottom", "رمادي", 4, "men", 950, ["32", "34", "36"]],
  ["فستان سهرة نبيتي", "dress", "نبيتي", 5, "women", 2400, ["S", "M", "L"]],
  ["شنطة يد بيج", "accessory", "بيج", 4, "women", 1100, ["مقاس واحد"]],
  ["كوتشي جلد أبيض", "shoes", "أبيض", 3, "unisex", 1400, ["40", "41", "42", "43", "44"]],
];

const NOW = "2026-12-11T00:00:00.000Z";

export function sampleShop(): Shop {
  return { id: DEMO_SHOP, name: "محل تجريبي (بيانات مش حقيقية)", address: "شارع تجريبي، القاهرة", link: "https://example.com/demo-shop", freeUntil: "2027-03-11", createdAt: NOW };
}

// رسومات القطع التجريبية في public/samples، بنفس ترتيب القوايم اللي فوق
const WARDROBE_ART = ["shirt-white", "shirt-sky", "shirt-navy", "tee-black", "tee-white", "polo-olive", "sweat-gray", "shirt-burg", "trouser-navy", "trouser-black", "jeans-blue", "jeans-black", "chino-beige", "sneaker-white", "sneaker-black", "sandal-brown", "denim-jacket", "leather-jacket", "watch", "belt-brown"];
const PRODUCT_ART = ["oxford-black", "oxford-brown", "blazer-navy", "blazer-gray", "shirt-white", "tie-burg", "trouser-gray", "dress-burg", "bag-beige", "sneaker-white"];

/** مكان رسمة القطعة التجريبية، أو null لو دي مش صورة تجريبية. */
export function sampleArt(image: string): string | null {
  const m = /^sample-([ws])(\d+)\.(?:svg|webp)$/.exec(image);
  const art = m && (m[1] === "w" ? WARDROBE_ART : PRODUCT_ART)[Number(m[2]) - 1];
  return art ? `/samples/${art}.webp` : null;
}

export function sampleItems(): Item[] {
  const w: Item[] = WARDROBE.map(([name, category, color, formality, gender], i) => ({
    id: `w${i + 1}`, owner: DEMO_USER, source: "wardrobe", name, category, color, formality, gender, image: `sample-w${i + 1}.webp`, createdAt: NOW,
  }));
  const s: Item[] = PRODUCTS.map(([name, category, color, formality, gender, price, sizes], i) => ({
    id: `s${i + 1}`, owner: DEMO_SHOP, source: "shop", name, category, color, formality, gender, image: `sample-s${i + 1}.webp`, createdAt: NOW,
    shop: { shopId: DEMO_SHOP, price, sizes, address: "شارع تجريبي، القاهرة", link: "https://example.com/demo-shop" },
  }));
  return [...w, ...s];
}
