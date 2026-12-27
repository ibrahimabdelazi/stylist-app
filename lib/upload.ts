// قراءة صورة مرفوعة والتأكد من حجمها ونوعها
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
export type ImageType = (typeof IMAGE_TYPES)[number];
const MAX = 5 * 1024 * 1024;

export async function readImage(file: FormDataEntryValue | null): Promise<{ buf: Buffer; mime: ImageType } | string> {
  if (!(file instanceof File)) return "مفيش صورة";
  if (file.size > MAX) return "الصورة أكبر من 5 ميجا";
  const mime = file.type as ImageType;
  if (!IMAGE_TYPES.includes(mime)) return "نوع الصورة مش مدعوم";
  return { buf: Buffer.from(await file.arrayBuffer()), mime };
}
