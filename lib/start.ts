// أول مرة: دولاب من القطع الأساسية من غير تصوير
import { ART, artImage, artName, isArt } from "./art";
import type { Item } from "./types";
import { DEFAULT_CTX, type Ctx } from "./i18n";

export function basicItems(picked: unknown, owner: string, id: () => string, w: Pick<Ctx, "lang" | "country"> = DEFAULT_CTX, now = new Date().toISOString()): Item[] {
  const ids = [...new Set(Array.isArray(picked) ? picked : [])].filter(isArt);
  return ids.map((art) => { const { en: _en, eg: _eg, ...a } = ART[art]; return { ...a, name: artName(art, w), id: id(), owner, source: "wardrobe", image: artImage(art), createdAt: now }; });
}
