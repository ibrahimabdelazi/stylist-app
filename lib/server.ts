// حاجات مشتركة بين الـ API: دولاب المستخدم، واسم المحل مع المنتج، وفحص الطقم
import type { DB } from "./db";
import { validateOutfit } from "./outfits";
import type { Item } from "./types";

export type ShownItem = Item & { shopName?: string };

export const wardrobeOf = (db: DB, uid: string) => db.items.filter((i) => i.source === "wardrobe" && i.owner === uid);
export const productsOf = (db: DB) => db.items.filter((i) => i.source === "shop");
export const withShop = (db: DB, item: Item): ShownItem => ({ ...item, shopName: item.shop && db.shops.find((s) => s.id === item.shop!.shopId)?.name });

/** قطع الطقم لو سليم ومن دولاب المستخدم أو المحلات، وإلا null. */
export function outfitParts(db: DB, uid: string, ids: unknown): Item[] | null {
  if (!Array.isArray(ids) || ids.length > 6 || !ids.every((x) => typeof x === "string")) return null;
  const byId = new Map(db.items.map((i) => [i.id, i])), shopItemIds = ids.filter((id) => byId.get(id)?.source === "shop");
  return validateOutfit({ itemIds: ids, shopItemIds, score: 0, reason: "" }, byId, uid).length ? null : ids.map((id) => byId.get(id)!);
}
