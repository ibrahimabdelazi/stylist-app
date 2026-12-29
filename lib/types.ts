// أنواع البيانات الأساسية في التطبيق
import type { Text } from "./i18n";

export type Category = "top" | "bottom" | "dress" | "outer" | "shoes" | "accessory";
export type Gender = "men" | "women" | "unisex";

export const CATEGORY_NAME: Record<Category, Text> = {
  top: { ar: "قطعة علوية (قميص، تيشيرت، بلوزة)", en: "Top (shirt, T-shirt, blouse)" },
  bottom: { ar: "قطعة سفلية (بنطلون، تنورة)", en: "Bottom (trousers, skirt)" },
  dress: { ar: "قطعة واحدة (فستان، عباءة، ثوب)", en: "One piece (dress, abaya, thobe)" },
  outer: { ar: "طبقة خارجية (جاكيت، بليزر، بشت)", en: "Outer layer (jacket, blazer, coat)" },
  shoes: { ar: "حذاء", en: "Shoes" },
  accessory: { ar: "إكسسوار (حقيبة، ساعة، شماغ، حجاب)", en: "Accessory (bag, watch, headscarf)" },
};

export interface ShopInfo {
  shopId: string;
  price: number; // بعملة بلد المحل
  currency?: string; // بتتسجل مع كل منتج حقيقي. من غيرها يبقى منتج تجريبي سعره بيتحسب لبلد الزائر
  sizes: string[];
  link?: string; // لينك أونلاين
  address?: string; // عنوان المحل
}

export interface Item {
  id: string;
  owner: string; // id بتاع المستخدم أو المحل
  source: "wardrobe" | "shop";
  category: Category;
  name: string; // وصف قصير بالعربي، مثلا "قميص أبيض"
  color: string; // اسم عائلة اللون (من COLOR_FAMILIES)
  formality: number; // 1 كاجوال جدا ... 5 رسمي جدا
  gender: Gender;
  image: string; // اسم الملف في data/uploads
  shop?: ShopInfo;
  createdAt: string;
}

export interface Shop {
  id: string;
  name: string;
  phone?: string;
  link?: string;
  address?: string;
  country?: string; // المنتجات بتظهر لعملاء نفس البلد. المحل التجريبي من غير بلد، وبيظهر للكل
  freeUntil: string; // نهاية الاشتراك المجاني
  createdAt: string;
}

export interface Outfit {
  itemIds: string[]; // كل القطع، من الدولاب أو من المحل
  shopItemIds: string[]; // القطع اللي من المحل بس (تكملة لفراغ في الدولاب)
  score: number;
  reason: string; // سطر بالعربي ليه الطقم مناسب
}
