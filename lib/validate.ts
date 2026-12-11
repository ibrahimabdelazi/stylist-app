// التحقق من بيانات القطعة اللي جاية من الفورم
import type { Category, Gender, Item } from "./types";
import { COLOR_FAMILIES } from "./colors";

const CATS: Category[] = ["top", "bottom", "dress", "outer", "shoes", "accessory"];
const GENDERS: Gender[] = ["men", "women", "unisex"];

export type ItemFields = Pick<Item, "category" | "name" | "color" | "formality" | "gender" | "image">;

export function parseItemFields(b: Record<string, unknown>): ItemFields | string {
  const name = String(b.name ?? "").trim().slice(0, 60);
  const category = b.category as Category, color = String(b.color ?? ""), gender = (b.gender ?? "unisex") as Gender;
  const formality = Number(b.formality), image = String(b.image ?? "");
  if (!name) return "اكتب اسم القطعة";
  if (!CATS.includes(category)) return "نوع القطعة مش صح";
  if (!(COLOR_FAMILIES as readonly string[]).includes(color)) return "اللون مش صح";
  if (!GENDERS.includes(gender)) return "النوع (رجالي/حريمي) مش صح";
  if (!Number.isInteger(formality) || formality < 1 || formality > 5) return "درجة الرسمية من 1 لـ 5";
  if (!/^[a-z0-9_-]+\.(jpg|png|webp|gif|svg)$/i.test(image)) return "الصورة ناقصة";
  return { name, category, color, formality, gender, image };
}
