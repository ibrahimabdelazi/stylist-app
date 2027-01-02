// بيانات تجريبية: دولاب 20 قطعة ومحل فيه 10 منتجات.
// دي مش بيانات حقيقية. الاختبارات اللي بتعدي عليها نتيجتها Provisional لحد ما نجرّب على صور إبراهيم ومحل حقيقي.
import type { Item, Shop } from "./types";
import { ART, artName, artUrl, isDefaultName, type ArtId } from "./art";
import { samplePrice, currencyOf } from "./countries";
import { DEFAULT_CTX, tr, type Ctx, type Text } from "./i18n";

export const DEMO_USER = "user_demo";
// كل الزوار بيشوفوا نفس الدولاب التجريبي، فمحدش يضيف فيه حاجة من عنده
export const DEMO_SHOP_CLOSED: Text = { ar: "هذا محل تجريبي للمشاهدة فقط. سجّل محلك لتضيف منتجاتك.", en: "This sample shop is view only. Register your shop to add products.", eg: "ده محل تجريبي للمشاهدة بس. سجّل محلك عشان تضيف منتجاتك." };
export const DEMO_CLOSED: Text = { ar: "هذا دولاب تجريبي يراه كل الزوار، لذلك لا يمكنك الإضافة إليه. أنشئ دولابك من صفحة اليوم.", en: "This sample wardrobe is shared by all visitors, so you can't add to it. Create your own from the Today page.", eg: "ده دولاب تجريبي بيشوفه كل الناس، فمينفعش تضيف فيه. اعمل دولابك من صفحة النهارده." };
export const DEMO_SHOP = "shop_demo";

// صور القطع الجاهزة في public/samples، ومنها الاسم والنوع واللون والرسمية
const WARDROBE: ArtId[] = ["shirt-white", "shirt-sky", "shirt-navy", "tee-black", "tee-white", "polo-olive", "sweat-gray", "shirt-burg", "trouser-navy", "trouser-black", "jeans-blue", "jeans-black", "chino-beige", "sneaker-white", "sneaker-black", "sandal-brown", "denim-jacket", "leather-jacket", "watch", "belt-brown"];
const ONE_SIZE = "مقاس واحد";
const PRODUCTS: Array<[ArtId, number, string[], formality?: number]> = [ // السعر بالجنيه، وبيتحول تقريبي لعملة الزائر
  ["oxford-black", 1850, ["41", "42", "43", "44"], 5],
  ["oxford-brown", 1650, ["40", "41", "42", "43"]],
  ["blazer-navy", 3200, ["M", "L", "XL"]],
  ["blazer-gray", 2900, ["M", "L", "XL"]],
  ["shirt-white", 750, ["M", "L", "XL"]],
  ["tie-burg", 300, [ONE_SIZE]],
  ["trouser-gray", 950, ["32", "34", "36"]],
  ["dress-burg", 2400, ["S", "M", "L"]],
  ["bag-beige", 1100, [ONE_SIZE]],
  ["sneaker-white", 1400, ["40", "41", "42", "43", "44"], 3],
];

const NOW = "2026-12-11T00:00:00.000Z";
const LINK = "https://example.com/demo-shop";
type Where = Pick<Ctx, "lang" | "country">;

export function sampleShop(w: Where = DEFAULT_CTX): Shop {
  const t = tr(w.lang);
  return { id: DEMO_SHOP, name: t("محل تجريبي (بيانات غير حقيقية)", "Sample shop (not real)", "محل تجريبي (بيانات مش حقيقية)"), address: t("شارع تجريبي", "Sample street"), link: LINK, freeUntil: "2027-03-11", createdAt: NOW };
}

/** صورة القطعة التجريبية، أو null لو دي مش صورة تجريبية. */
export function sampleArtId(image: string): ArtId | null {
  const m = /^sample-([ws])(\d+)\.(?:svg|webp)$/.exec(image), i = Number(m?.[2]) - 1;
  return (m && (m[1] === "w" ? WARDROBE[i] : PRODUCTS[i]?.[0])) || null;
}
export function sampleArt(image: string): string | null {
  const art = sampleArtId(image);
  return art && artUrl(art);
}

/** البيانات زي ما بتتحفظ: السعر بالجنيه من غير عملة، عشان يتحول لعملة كل زائر وقت العرض. */
export function rawSampleItems(): Item[] {
  const base = (art: ArtId) => { const { en: _en, eg: _eg, ...a } = ART[art]; return { ...a, createdAt: NOW }; };
  const wardrobe = WARDROBE.map((art, i): Item => ({ ...base(art), id: `w${i + 1}`, owner: DEMO_USER, source: "wardrobe", image: `sample-w${i + 1}.webp` }));
  const products = PRODUCTS.map(([art, price, sizes, formality], i): Item => {
    const it = base(art);
    return { ...it, formality: formality ?? it.formality, id: `s${i + 1}`, owner: DEMO_SHOP, source: "shop", image: `sample-s${i + 1}.webp`, shop: { shopId: DEMO_SHOP, price, sizes, address: sampleShop().address, link: LINK } };
  });
  return [...wardrobe, ...products];
}
export const sampleItems = (w: Where = DEFAULT_CTX): Item[] => rawSampleItems().map((i) => localizeItem(i, w));

/** القطعة زي ما الزائر يشوفها: الاسم الجاهز بلغته، وسعر المنتج التجريبي بعملة بلده. اللي كتبه الناس مش بيتغير. */
export function localizeItem(item: Item, w: Where): Item {
  const drawn = /^art-(.+)\.webp$/.exec(item.image)?.[1], art = (drawn && drawn in ART ? (drawn as ArtId) : null) ?? sampleArtId(item.image);
  const out: Item = art && isDefaultName(item.name) ? { ...item, name: artName(art, w) } : item;
  if (!item.shop || item.shop.currency) return out;
  return { ...out, shop: { ...item.shop, ...samplePrice(item.shop.price, currencyOf(w.country)), address: sampleShop(w).address, sizes: item.shop.sizes.map((s) => (s === ONE_SIZE ? tr(w.lang)(ONE_SIZE, "One size") : s)) } };
}
