// تجهيز الصور على الموبايل قبل الرفع (أسرع وأرخص)
import { tr } from "./i18n";

export async function toCanvas(file: File, max: number): Promise<HTMLCanvasElement> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c;
}

/** حتة القطعة من الصورة زي ما هي، عشان شيل الخلفية. */
export function cropTight(src: HTMLCanvasElement, b: { x: number; y: number; w: number; h: number } | null): HTMLCanvasElement {
  if (!b) return src;
  const c = document.createElement("canvas");
  c.width = b.w; c.height = b.h;
  c.getContext("2d")!.drawImage(src, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
  return c;
}

/** القطعة في نص صورة مربعة، عشان الجزمة العريضة أو البنطلون الطويل ميتقصوش في عرض الدولاب. */
export function crop(src: HTMLCanvasElement, b: { x: number; y: number; w: number; h: number } | null): HTMLCanvasElement {
  if (!b) return src;
  const c = document.createElement("canvas"), side = Math.max(b.w, b.h), g = c.getContext("2d")!;
  c.width = c.height = side;
  g.fillStyle = "#EADFCF"; // لون --linen
  g.fillRect(0, 0, side, side);
  g.drawImage(src, b.x, b.y, b.w, b.h, (side - b.w) / 2, (side - b.h) / 2, b.w, b.h);
  return c;
}

export const toJpeg = (c: HTMLCanvasElement): Promise<Blob> =>
  new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error(tr(document.documentElement.lang === "en" ? "en" : "ar")("لم نتمكن من تجهيز الصورة", "We couldn't prepare the photo")))), "image/jpeg", 0.85));
