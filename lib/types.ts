// أنواع البيانات الأساسية في التطبيق
import type { Text } from "./i18n";

export type Category = "top" | "bottom" | "dress" | "outer" | "shoes" | "accessory";
export type Gender = "men" | "women" | "unisex";

export const CATEGORY_NAME: Record<Category, Text> = {
  top: { ar: "قطعة علوية (قميص، تيشيرت، بلوزة)", en: "Top (shirt, T-shirt, blouse)", eg: "قطعة فوق (قميص، تيشيرت، بلوزة)" },
  bottom: { ar: "قطعة سفلية (بنطلون، تنورة)", en: "Bottom (trousers, skirt)", eg: "قطعة تحت (بنطلون، جيبة)" },
  dress: { ar: "قطعة واحدة (فستان، عباية، ثوب)", en: "One piece (dress, abaya, thobe)", eg: "قطعة واحدة (فستان، عباية، جلابية)" },
  outer: { ar: "فوق الطقم (جاكيت، بليزر، بشت)", en: "Outer layer (jacket, blazer, coat)", eg: "لبس فوق الطقم (جاكيت، بليزر، بالطو)" },
  shoes: { ar: "حذاء", en: "Shoes", eg: "جزمة" },
  accessory: { ar: "إكسسوار (شنطة، ساعة، شماغ، حجاب)", en: "Accessory (bag, watch, headscarf)", eg: "إكسسوار (شنطة، ساعة، حزام، طرحة)" },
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

export type ShopStatus = "pending" | "approved" | "rejected";

export interface Shop {
  id: string;
  name: string;
  phone?: string;
  link?: string;
  address?: string;
  country?: string; // المنتجات بتظهر لعملاء نفس البلد. المحل التجريبي من غير بلد، وبيظهر للكل
  status?: ShopStatus; // من غيرها يبقى مستني (lib/shops.ts)
  note?: string; // سبب الرفض، بيظهر لصاحب المحل
  approvedAt?: string;
  freeUntil: string; // نهاية الاشتراك المجاني
  createdAt: string;
}

export interface Outfit {
  itemIds: string[]; // كل القطع، من الدولاب أو من المحل
  shopItemIds: string[]; // القطع اللي من المحل بس (تكملة لفراغ في الدولاب)
  score: number; // من 100 (lib/rating.ts)
  rating?: Record<"colors" | "pieces" | "occasion" | "formality" | "taste" | "variety", number>; // تفصيل الدرجة
  reason: string; // سطر بالعربي ليه الطقم مناسب
}
