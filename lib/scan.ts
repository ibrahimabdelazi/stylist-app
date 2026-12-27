// كذا قطعة من صورة واحدة: تنضيف رد النموذج قبل ما يوصل للمستخدم
import type { ItemFields } from "./validate";
import { parseItemFields } from "./validate";

export const MAX_PIECES = 12;
export const SCAN_EDGE = 1536; // أكبر ضلع بنبعته. أقل من حد النموذج، فالإحداثيات بترجع على نفس الصورة من غير تحويل
const MIN_BOX = 24;

export interface Box { x: number; y: number; w: number; h: number }
export type Piece = Omit<ItemFields, "image"> & { box: Box | null };
export interface RawPiece { category: string; name: string; color: string; formality: number; gender: string; x1: number; y1: number; x2: number; y2: number }

/** مستطيل القطعة جوه حدود الصورة، بهامش بسيط. null لو المستطيل مش منطقي، وساعتها بنستخدم الصورة كلها. */
export function toBox(p: Pick<RawPiece, "x1" | "y1" | "x2" | "y2">, width: number, height: number): Box | null {
  if (![p.x1, p.y1, p.x2, p.y2].every(Number.isFinite)) return null;
  const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max);
  const x1 = clamp(p.x1, width), x2 = clamp(p.x2, width), y1 = clamp(p.y1, height), y2 = clamp(p.y2, height);
  if (x2 - x1 < MIN_BOX || y2 - y1 < MIN_BOX) return null;
  const mx = (x2 - x1) * 0.04, my = (y2 - y1) * 0.04;
  const x = Math.floor(clamp(x1 - mx, width)), y = Math.floor(clamp(y1 - my, height));
  return { x, y, w: Math.ceil(clamp(x2 + mx, width)) - x, h: Math.ceil(clamp(y2 + my, height)) - y };
}

export function cleanPieces(raw: RawPiece[], width: number, height: number): Piece[] {
  const out: Piece[] = [];
  for (const r of raw) {
    if (out.length === MAX_PIECES) break;
    const f = parseItemFields({ ...r, image: "pending.jpg" });
    if (typeof f === "string") continue;
    const { image: _image, ...fields } = f;
    out.push({ ...fields, box: toBox(r, width, height) });
  }
  return out;
}
