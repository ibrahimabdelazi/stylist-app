// حاجات مشتركة بين الـ API: لغة وبلد الطلب، والبيانات زي ما الزائر يشوفها، وفحص الطقم
import { NextResponse } from "next/server";
import { readDB, type DB, type Profile } from "./db";
import { currencyOf, isCountry, samplePrice } from "./countries";
import { isZone } from "./days";
import { DEFAULT_CTX, isLang, tr, type Ctx, type Text } from "./i18n";
import { validateOutfit } from "./outfits";
import { DEMO_SHOP, localizeItem, sampleShop } from "./sample";
import { shopLive } from "./shops";
import type { Item, Shop } from "./types";

export type ShownItem = Item & { shopName?: string };

/** اللغة والبلد والتوقيت من المتصفح (lib/client.ts). أي قيمة غلط بترجع للافتراضي. */
export function ctxOf(req: Request): Ctx {
  const country = req.headers.get("x-country"), tz = req.headers.get("x-tz");
  const lang = req.headers.get("x-lang");
  return { lang: isLang(lang) ? lang : DEFAULT_CTX.lang, country: isCountry(country) ? country : DEFAULT_CTX.country, tz: isZone(tz) ? tz : DEFAULT_CTX.tz };
}
export const fail = (ctx: Ctx, status: number, error: string | Text) => NextResponse.json({ error: typeof error === "string" ? error : tr(ctx.lang)(error) }, { status });

/**
 * البيانات بلغة الزائر وعملة بلده. للقراءة بس: الحفظ دايمًا من خلال update على البيانات الأصلية.
 * منتجات المحلات اللي لسه متوافقش عليها مش موجودة هنا خالص، غير لصاحب المحل نفسه (ownShop).
 */
export function viewDB(ctx: Ctx, db: DB = readDB(), ownShop?: string): DB {
  const live = new Set(db.shops.filter(shopLive).map((s) => s.id));
  return { ...db, items: db.items.filter((i) => i.source !== "shop" || i.owner === ownShop || live.has(i.shop?.shopId ?? "")).map((i) => localizeItem(i, ctx)), shops: db.shops.map((s) => (s.id === DEMO_SHOP ? sampleShop(ctx) : s)) };
}

export const wardrobeOf = (db: DB, uid: string) => db.items.filter((i) => i.source === "wardrobe" && i.owner === uid);
export const shopCountry = (s: Shop | undefined) => s?.country ?? (s?.id === DEMO_SHOP ? undefined : DEFAULT_CTX.country);

/** عملة أسعار المحل. المحل التجريبي بعملة الزائر، أو بالدولار لو عملته ملهاش سعر تقريبي عندنا. */
export const shopCurrency = (s: Shop, ctx: Ctx) => { const c = shopCountry(s); return c ? currencyOf(c) : samplePrice(1, currencyOf(ctx.country)).currency; };

/** منتجات محلات بلد العميل، والمحل التجريبي في كل البلاد. */
export function productsOf(db: DB, ctx: Ctx): Item[] {
  const shops = new Map(db.shops.map((s) => [s.id, s]));
  return db.items.filter((i) => {
    const shop = i.shop && shops.get(i.shop.shopId);
    if (!shop) return false;
    const country = shopCountry(shop);
    return country ? country === ctx.country : i.shop!.currency === shopCurrency(shop, ctx); // منتج اتضاف في المحل التجريبي بعملة تانية مبيظهرش
  });
}
export const withShop = (db: DB, item: Item): ShownItem => ({ ...item, shopName: item.shop && db.shops.find((s) => s.id === item.shop!.shopId)?.name });

/** قطع الطقم لو سليم ومن دولاب المستخدم أو المحلات، وإلا null. */
export function outfitParts(db: DB, uid: string, ids: unknown): Item[] | null {
  if (!Array.isArray(ids) || ids.length > 6 || !ids.every((x) => typeof x === "string")) return null;
  const byId = new Map(db.items.map((i) => [i.id, i])), shopItemIds = ids.filter((id) => byId.get(id)?.source === "shop");
  return validateOutfit({ itemIds: ids, shopItemIds, score: 0, reason: "" }, byId, uid).length ? null : ids.map((id) => byId.get(id)!);
}

/** لما حد ينسق لصاحبه: بلد صاحبه (محلاته وعملته ومناسباته) ولغة اللي بينسق. */
export const friendCtx = (ctx: Ctx, friend: Profile): Ctx => ({ ...ctx, country: friend.country ?? ctx.country });
