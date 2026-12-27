// أول مرة: دولاب من القطع الأساسية من غير تصوير
import { ART, artImage, isArt } from "./art";
import type { Item } from "./types";

export function basicItems(picked: unknown, owner: string, id: () => string, now = new Date().toISOString()): Item[] {
  const ids = [...new Set(Array.isArray(picked) ? picked : [])].filter(isArt);
  return ids.map((art) => ({ ...ART[art], id: id(), owner, source: "wardrobe", image: artImage(art), createdAt: now }));
}
