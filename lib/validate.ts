// التحقق من بيانات القطعة اللي جاية من الفورم
import type { Category, Gender, Item } from "./types";
import { tr, type Lang } from "./i18n";
import { COLOR_FAMILIES } from "./colors";

const CATS: Category[] = ["top", "bottom", "dress", "outer", "shoes", "accessory"];
const GENDERS: Gender[] = ["men", "women", "unisex"];

export type ItemFields = Pick<Item, "category" | "name" | "color" | "formality" | "gender" | "image">;

export function parseItemFields(b: Record<string, unknown>, lang: Lang = "ar"): ItemFields | string {
  const t = tr(lang);
  const name = String(b.name ?? "").trim().slice(0, 60);
  const category = b.category as Category, color = String(b.color ?? ""), gender = (b.gender ?? "unisex") as Gender;
  const formality = Number(b.formality), image = String(b.image ?? "");
  if (!name) return t("اكتب اسم القطعة", "Enter a name for the piece");
  if (!CATS.includes(category)) return t("نوع القطعة غير صحيح", "The type isn't valid", "نوع القطعة مش صحيح");
  if (!(COLOR_FAMILIES as readonly string[]).includes(color)) return t("اللون غير صحيح", "The color isn't valid", "اللون مش صحيح");
  if (!GENDERS.includes(gender)) return t("حدد إن كانت القطعة رجالية أو نسائية", "Choose who it's for", "حدد القطعة رجالي ولا حريمي");
  if (!Number.isInteger(formality) || formality < 1 || formality > 5) return t("درجة الرسمية من 1 إلى 5", "Dressiness goes from 1 to 5", "درجة الرسمية من 1 لـ 5");
  if (!/^[a-z0-9_-]+\.(jpg|png|webp|gif|svg)$/i.test(image)) return t("الصورة ناقصة", "The photo is missing");
  return { name, category, color, formality, gender, image };
}
