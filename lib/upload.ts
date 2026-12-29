// قراءة صورة مرفوعة والتأكد من حجمها ونوعها
import { tr, type Lang } from "./i18n";

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
export type ImageType = (typeof IMAGE_TYPES)[number];
const MAX = 5 * 1024 * 1024;

export async function readImage(file: FormDataEntryValue | null, lang: Lang = "ar"): Promise<{ buf: Buffer; mime: ImageType } | string> {
  const t = tr(lang);
  if (!(file instanceof File)) return t("لا توجد صورة", "There's no photo");
  if (file.size > MAX) return t("الصورة أكبر من 5 ميجابايت", "The photo is larger than 5 MB");
  const mime = file.type as ImageType;
  if (!IMAGE_TYPES.includes(mime)) return t("نوع الصورة غير مدعوم", "This photo format isn't supported");
  return { buf: Buffer.from(await file.arrayBuffer()), mime };
}
