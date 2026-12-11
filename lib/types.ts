// أنواع البيانات الأساسية في التطبيق
export type Category = "top" | "bottom" | "dress" | "outer" | "shoes" | "accessory";
export type Gender = "men" | "women" | "unisex";

export const CATEGORY_AR: Record<Category, string> = {
  top: "قطعة فوق (قميص/تيشيرت/بلوزة)",
  bottom: "قطعة تحت (بنطلون/جيبة)",
  dress: "فستان/عباية",
  outer: "جاكت/بليزر",
  shoes: "جزمة/كوتشي",
  accessory: "إكسسوار",
};

export interface ShopInfo {
  shopId: string;
  price: number; // بالجنيه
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
  freeUntil: string; // نهاية الاشتراك المجاني
  createdAt: string;
}

export interface Outfit {
  itemIds: string[]; // كل القطع، من الدولاب أو من المحل
  shopItemIds: string[]; // القطع اللي من المحل بس (تكملة لفراغ في الدولاب)
  score: number;
  reason: string; // سطر بالعربي ليه الطقم مناسب
}
